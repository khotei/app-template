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
| L4 | The agent decides by class of decision; a Decision pass checks each choice, by subject, against the rules, each `CLAUDE.md`, the skill's rails and the lab's Intent and Knowledge; the report opens with what no line decides · visible: a step's report, and the owner's overrides counted | minimal | build | in progress |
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

Reference: how the skill starts a review today (`.claude/skills/lab/SKILL.md:87`, `:127-132`, `:189-190`, `:203`, `:231-232`) and the draft's Rules pass (`.claude/agents/reviewer.md:33-39`), as they stand. Also the Subject index command, run unchanged on this tree (*Finding lines by subject*, below). · Budget: reference + 50 lines (measured: 47)

Examples. The seams are three: the `reviewer`'s report on a plan, on a step's range or on a batch of `[D:ai]`; the Shape's `Decisions:` in `lab.md`; and the step's rounds as `git log` lists them, with the `Reviewed to` line in its Notes. The Examples are replayed only on the owner's word.

- **Two records, both settled by rules.**
  - Given: a draft with two records, each settled by a rule. For example, "one repository method per question, or one method with options?", which `repository-question-is-a-where` settles.
  - When: the plan's Rules pass runs.
  - Then: it tags both `decided` and names each rule id. The draft is shown as What, How, Why, and its Why reads `decided: 2`. The owner's go starts the code.
- **A new column.**
  - Given: a row that adds a column to an existing table.
  - When: the `shaper` drafts the plan.
  - Then: the row goes into `Decisions:` as the owner's call. It is never an `Assumed:` record, and the plan gets its review.
- **No line settles it.**
  - Given: the record "a spend limit as one value, or a value and its own toggle?", which no rule's Subject and no `CLAUDE.md` line settles.
  - When: the pass runs.
  - Then: it tags the record `open` and names what it needs (product). The record goes into `Decisions:` with its pick.
- **The Intent pulls against a rule.**
  - Given: a pick that stores an order's total, as `implied-value-is-stored` asks, while Knowledge holds the `[D]` "totals are computed on read in this pass", which names no rule.
  - When: the pass runs.
  - Then: it tags the record `against intent` and quotes both lines. Had the `[D]` named the rule it bends, the record would be `decided` by `two-rules-pull-apart` step 1.
- **A plan with nothing to decide.**
  - Given: a `[DO]` "rename X to Y" that opens its step. Its plan has no new unit, no record and no line that `Decisions:` lists.
  - When: it is planned.
  - Then: no review runs on the plan. The `implementer` meets a choice the brief left open, which is none of the owner's kinds. It takes the choice by the line that settles it and reports it under *Deviations*. The round's review then tags it: its first Rules reviewer does that. In a micro's plan, the same choice is a `BLOCKED:`.
- **Five choices outside a plan.**
  - Given: during a `run`, the main session writes five `[D:ai]` into the step's Notes.
  - When: the move reports.
  - Then: you count five, which is more than three, so one `reviewer` tags them in the Rules pass. It reads the files their options touch. The three tagged `decided` are applied and shown as a count. The two tagged `open` are asked, each with its options. With two `[D:ai]`, both are asked then, and no reviewer runs. At `close`, each of the five is a `[D]`, an applied `[N:ai]` or struck.
- **Small changes that together change behaviour.**
  - Given: after the review of L2's bodies, the step's Notes hold `[N:ai] Reviewed to L2.3`, and the fixes land as `L2.4 (REVIEW)`. The owner then inlines a helper inside one body (`L2.5 (OWNER)`, `:recycle: refactor`). Then he asks in chat for a retry count of 5 instead of 3, set in a config file (`L2.6 (OWNER)`, `:wrench: chore`). No Shape row changes.
  - When: each change lands.
  - Then: no review runs. At L2's close, L2.6 is typed neither `refactor` nor `docs`, so one review reads from L2.3 to L2.6. If both rounds were `refactor` or `docs`, no review would run, and `review all` at the lab's close would read them.
- **A review's fix that turns out big.**
  - Given: a Rules finding on L2's bodies whose fix splits a method in two, which is a new signature.
  - When: the findings are decided.
  - Then: that fix becomes a `[D:ai]` (step 4). The other fixes land as the `REVIEW` round, checked by `make check` alone. On the owner's yes, the split runs as a big change after the review. Before its code, its row is redrawn and given Rules and Design. Then its round gets its own review.
- **The owner edits code while a review runs.**
  - Given: the review of L2's bodies reads the range up to L2.3, and meanwhile the owner edits a handler.
  - When: the fixes land.
  - Then: rail 1 commits his edit first, as `L2.4 (OWNER)`, then the `REVIEW` round lands. The `Reviewed to` line names L2.3, so the edit counts as a change after the review.
    - If it is small, it waits for the close. The close reads it if it is typed other than `refactor` or `docs`.
    - If it is big, rail 1 redraws its rows. Then L2.4 gets one review, Design included.
- **A small change of a kind never deferred.**
  - Given: after the step's review, the owner asks in chat to log a request's headers. It is one line and changes no row.
  - When: the change is sized.
  - Then: a header can carry the user secret, so the change is of a kind never deferred, which makes it big. Its plan lists the case in `Decisions:`, so the plan gets Rules and Design. It has no row to redraw. Its round gets Intent, Hunt, Rules and Design right away, not at the close.

### Shape

**Already there:**

- **As the draft found:**
  - the owner's kinds (`SKILL.md:72-73`, `:120-122`, `:169`);
  - the `[N:ai] Assumed:` line (`:167-169`);
  - the draft's Rules and Design passes (`:127-132`);
  - the reviewer naming each rule with its findings (`reviewer.md:33-39`);
  - an override ending in a rule or the code (`:264-266`, `:176`, `:223-225`).
- **The parts of "big" already have a definition:**
  - rail 1 defines "what a Shape row states" (`:25-26`);
  - rail 4 defines a new unit (`:41`);
  - **Passes and `Later`** names the kinds never deferred (`:72-73`).
- **Missing: one place that says when a review runs.** Today five passages each start one in their own words:
  - step 5 (`:127-132`);
  - the micro (`:87`);
  - `implement` (`:189-190`);
  - `run` (`:203`);
  - the head of Review (`:231-232`).

  Review step 4 (`:270`) uses its own list for a fix that changes the shape. Rail 3 sends two failed fixes to "the intent" (`:35`). Nothing says what happens to a change after a step's review, or to the `[D:ai]` the main session writes. Nothing records which round a review read. `close` checks only `Later` lines (`:212`, `:226`).

**Decisions:** shown in chat as What (the goal and the Examples), How (the rows) and Why (this list).

- **The owner's kinds.** The step departs from no rule. It has no `first of its kind` row and no data-model row, and it touches no kind never deferred. It changes one recorded line:
  - **Knowledge `[D]` (2026-12-16):** "Every finished task is reviewed before the owner reads it; no review waits for a group of steps."
  - What changes: with the table, a small change after a step's review waits for the step's close. The owner's answer of 2026-12-17 settles this.
  - At L4's close, you propose that line rewritten as the table's row.
- **Records no line settles.** Untagged: this revision did not get the tag pass, which lands with this step.
- **Changes to the skill and the agents:**
  - **D1. One Rules reviewer on a plan or a batch of `[D:ai]`.** It keeps the path list, over the plan's files or the files the `[D:ai]` options touch, and adds a lookup by subject (rows 11, 12, 15).
    - Today: up to three reviewers, rules by path only.
    - Reviewers per plan: up to 4 → 2.
    - Cost: that one reviewer holds every rule the rows' files load. For one service file, that is 2,338 lines. On top come the Subject index (684 lines), the `CLAUDE.md` files (410 lines) and the rails.
  - **D2. The `implementer` stops only for the owner's kinds,** and for any open choice in a micro's plan (row 17). Other choices it takes by the line that settles them, a form clause as `tier-sets-how-a-rule-is-read` reads it.
    - Cost: the owner sees such a choice after the code, tagged by the round's review.
  - **D3. `Decisions:` becomes the owner's batch.** Its order is: the owner's kinds, then the records tagged `pull`, `open` or `against intent`, then the `decided` count. In chat, the plan is shown as What, How, Why (rows 4, 6).
    - Cost: the owner's first read grows by one line for each record that no line settles.
  - **D4. Records tagged `open` or `against intent` are `Assumed:` records.** A `pull` record is a `[Q:ai]` with its pick struck, outside the cap of three (rows 4, 6).
    - Cost: a plan with many such records hands the owner a long batch.
  - **D5. The first Rules reviewer of a round's review also tags the records.** These are the `implementer`'s *Deviations*, and, in a `[D:ai]` batch, yours (rows 8, 12).
    - Cost: that reviewer also reads the Subject index, the `CLAUDE.md` files and the rails.
  - **D6. "When it runs": one table at the head of Review, which every move points to** (rows 1, 3, 4, 6–11, 13, 14).
    - "Big" is defined once, by rail 1, rail 4 (a test file is not a unit here) and the kinds never deferred. Each part is checked by reading the Shape or `git diff`.
    - Where two rows fit, the lower one holds. So a `[DO]` after the step's review is a small or a big change, and a case of a kind never deferred gets all four passes.
    - Changes after a step's review are found by the line `[N:ai] Reviewed to L<n>.<r>`, which Review step 5 writes in the step's Notes (a micro's goes in its report).
    - A big change already in code, the owner's own edit, gets rail 1's redraw and one review of its round, Design included. No separate review of the redraw.
    - A micro's small changes after its review are read before its PR.
    - Cost: a plan with no record is not reviewed, so a rule it breaks is found in its code's review, as one `REVIEW` fix.
    - Cost: a small round typed `refactor` or `docs` that does change behaviour waits for `review all`.
    - Cost: the close's range runs through the `REVIEW` round and any big change between, which `git diff` cannot skip. Their decided findings go to the reviewers as settled (step 3).
  - **D7. The `[D:ai]` you write outside a review are gathered in the step's Notes until the move's report** (a micro's, in its report). There you count them (rows 5, 9, 10):
    - three or fewer are asked, each with its options;
    - more go first to one Rules reviewer, which tags them, and only those not tagged `decided` are asked;
    - at `close`, each is made `[D]`, applied as an `[N:ai]`, or struck.
    - Cost: a `[D:ai]` waits until the move's end.
  - **D8. Rail 3 sends two failed fixes back to the Shape, instead of "the intent", as the table's row says.** A micro's plan is redrawn the same way, and the owner settles it or makes the micro macro (rows 2, 4).

The step lands as one commit, with no skeleton (it has no new unit). Its body reads in this order: `SKILL.md`, `reviewer.md`, `shaper.md`, `implementer.md`, the template, `sdd.md`, and it names the command behind each number (`wc -l`). On a scratch copy outside the tree, with every row applied by a script, these were measured:
- The skill goes from 301 to 326 lines. Line counts change by +25 in the skill, +13 in `reviewer.md`, +6 in `implementer.md`, +1 in the template and +2 in `sdd.md` (`git diff --numstat`).
- No new prose line is over 100 characters (`awk 'length>100'`). Tables are exempt from doc-lint's width (`MD013`, `tables: false`).

**Rows.** Each row replaces whole lines of the file as it stands now.

1. **`SKILL.md:27-28`** (rail 1). Without it, an owner's round does not say which review follows.
   Now:
   ```text
      the code now stands, ending in that `OWNER` round's id; a row the owner wrote is struck, the
      new one under it.
   ```
   Becomes:
   ```text
      the code now stands, ending in that `OWNER` round's id; a row the owner wrote is struck, the
      new one under it. Which review follows, **Review** › When it runs says.
   ```
2. **`SKILL.md:34-39`** (rail 3). Without it, two failed fixes go back to "the intent" while the table sends them to the Shape.
   Now:
   ```text
      on something not asked for, the same thing fixed twice, or a test weakened; after two failed
      fixes, go back to the intent; before a build step's 13th round that changes a file outside the
      ticket's folder, counted after its last redraw (the search of **Rounds** with
      `-- . ':!docs/tickets'`, an `OWNER` one counted like any other, the close never), go back to
      its Shape (Every move step 5). Each stop is a line `[N:ai] Stop (<signal>): <what went>` in
      the step's Notes.
   ```
   Becomes:
   ```text
      on something not asked for, the same thing fixed twice, or a test weakened. After two failed
      fixes, and before a build step's 13th round that changes a file outside the ticket's folder,
      counted after its last redraw (the search of **Rounds** with `-- . ':!docs/tickets'`, an
      `OWNER` one counted like any other, the close never), go back to the Shape (Every move step 5);
      a micro's plan is redrawn so, and the owner settles it or makes the micro macro. Each stop is a
      line `[N:ai] Stop (<signal>): <what went>` in the step's Notes.
   ```
3. **`SKILL.md:87-89`** (Micro). Without it, the micro restates its review in its own words.
   Now:
   ```text
     that commit's body. Then `review all`, and show the diff's stat and the review;
     its `Later` lines, `[D:ai]` blocks and stops go into that report, and the PR carries the open
     `Later` lines. A subject, past the first pass, opens with its
   ```
   Becomes:
   ```text
     that commit's body. Then its review (**Review** › When it runs), and show the diff's stat and
     the review; its `Later` lines, `[D:ai]` blocks and stops go into that report, and the PR
     carries the open `Later` lines. A subject, past the first pass, opens with its
   ```
4. **`SKILL.md:113-136`** (Every move, step 5). Without it, these are missing:
   - a choice has no options or units on record;
   - the batch has no order;
   - the plan has no three-part showing;
   - step 5 starts its own review.

   Now:
   ```text
   5. **Before a Shape or a design** this move drafts, settles or builds on (a `[DO]`, `step`,
      `implement`, a micro's plan), a `shaper` drafts it, given the goal, the Intent, Knowledge, the
      step's `Later` lines and the paths it concerns. It reads the rules
      of `make review-rules PATHS="<the files its rows name>"`, each `CLAUDE.md` above those files
      and the code it changes, and writes into the Shape: each row a unit and its neighbour,
      the `path:line` of an existing unit of the same kind, else
      `first of its kind, searched: <pattern>`. Two lines head it: `Already there:` what the request
      takes as missing and the tree holds, else `none, searched: <pattern>`; `Decisions:` each rule
      the step departs from or changes, named to the owner with what the change costs
      (`difference-ends-in-rule-or-code`), before the code is shown. A rule the draft breaks it fixes
      in the draft and notes as an `[N:ai]`; it becomes a `[Q:ai]` only when the fix changes a deployed
      contract or `two-rules-pull-apart` leaves the pick to the owner. Which source wins is set by
      the rules, not here: a library's names and behaviour by `library-facts-from-the-pinned-version`,
      a rule against the code by `tier-sets-how-a-rule-is-read`, two rules by `two-rules-pull-apart`.
      Before the owner sees it, the draft gets the
      Rules and Design passes of **Review**, on the draft and its rows' files instead of a range, the
      rules those of
      `make review-rules PATHS="<the files its rows name>"`; each finding is decided as **Review**
      step 4 says, fixed in the draft by the same `shaper` or put to the owner, as its author misses
      what it assumed; you write the result into `lab.md`. **Back to the Shape**, at a build step's
      round cap (rail 3), on a skeleton the owner rejects whole (its rounds first undone by a
      `revert` round, as **Rounds** says) and on a build step with no `### Shape` (step 3): its
      `shaper` redraws the Shape from the code that stands, and the owner closes the step there, its
      rest a new step, or settles the redraw, and the round cap counts the rounds after its round.
   ```
   Becomes:
   ```text
   5. **Before a Shape or a design** this move drafts, settles or builds on (a `[DO]`, `step`,
      `implement`, a micro's plan), a `shaper` drafts it, given the goal, the Intent, Knowledge, the
      step's `Later` lines and the paths it concerns. It reads the rules of
      `make review-rules PATHS="<the files its rows name>"`, each `CLAUDE.md` above those files and
      the code it changes, and writes into the Shape: each row a unit and its neighbour, the
      `path:line` of an existing unit of the same kind, else `first of its kind, searched: <pattern>`.
      Each choice it made for the owner, but a `first of its kind` or data-model row, is a record, an
      `[N:ai] Assumed:` line: the question, each option with the units it touches, the pick, and the
      rule the pick departs from, if any. Two lines head it: `Already there:` what the request takes
      as missing and the tree holds, else `none, searched: <pattern>`; `Decisions:` what the owner
      reads first, in this order: each rule the step departs from or changes, with its cost
      (`difference-ends-in-rule-or-code`); each `first of its kind` row and data-model row (a table,
      a column, a model's fields); each case of a kind never deferred (**Passes and `Later`**); each
      record its review tags `pull` (a `[Q:ai]`, its pick struck), `open` or `against intent`; then
      the count it tags `decided`. A rule the draft breaks it fixes in the draft and notes as an
      `[N:ai]`; it becomes a `[Q:ai]` only when the fix changes a deployed contract or
      `two-rules-pull-apart` leaves the pick to the owner. Which source wins is set by the rules, not
      here: a library's names and behaviour by `library-facts-from-the-pinned-version`, a rule
      against the code by `tier-sets-how-a-rule-is-read`, two rules by `two-rules-pull-apart`. Its
      review runs as **Review** › When it runs says, each finding decided as its step 4 says, fixed
      in the draft by the same `shaper` or put to the owner. You write the result into `lab.md`,
      each record under its tag, and show it in three parts: What, the goal and its `Examples:`;
      How, the rows, their place and signatures; Why, `Decisions:`. **Back to the Shape**, at rail
      3, on a skeleton the owner rejects whole (its rounds first undone by a `revert` round, as
      **Rounds** says) and on a build step with no `### Shape` (step 3): its `shaper` redraws the
      Shape from the code that stands, and the owner closes the step there, its rest a new step, or
      settles the redraw, and the round cap counts the rounds after its round.
   ```
5. **`SKILL.md:146`** (The file, markers). Without it, a `[D:ai]` you write carries no options or units, and nothing says when it is asked. A review's `[D:ai]` keeps the block of Review step 5.
   Now:
   ```text
   `[Q:ai]`, `[A:ai]`, `[D:ai]` (a proposal until the owner makes it `[D]`), `[N:ai]` (a note).
   ```
   Becomes:
   ```text
   `[Q:ai]`, `[A:ai]`, `[D:ai]` (a proposal until the owner makes it `[D]`; one you write outside
   a review is a record of Every move step 5, asked as **Review** › When it runs says), `[N:ai]` (a
   note).
   ```
6. **`SKILL.md:165-172`** (Moves › `step`). Without it, a data-model row is assumed and the cap names the kinds never deferred in its own words.
   Now:
   ```text
     A build step opens with the `Examples:` its `shaper` writes, one to three a rule,
     Given/When/Then in the words the `CLAUDE.md` files define, each naming the seam that tests it,
     and an
     `[N:ai] Assumed:` line for each choice it made for the owner, who strikes one to change it; a
     `first of its kind` row is put to the owner, never assumed. Before its code at most three
     questions besides those rows reach the owner, `[Q:ai]` lines and chat together, each with your
     recommendation; past three, only a security hole, a loss of stored data or a change of a
     deployed contract.
   ```
   Becomes:
   ```text
     A build step opens with the `Examples:` its `shaper` writes, one to three a rule,
     Given/When/Then in the words the `CLAUDE.md` files define, each naming the seam that tests it.
     Its `Decisions:` (Every move step 5) reach the owner once, before its code, who strikes a record
     to change it. In that batch at most three questions besides the lines `Decisions:` lists,
     `[Q:ai]` lines and chat together, each with your recommendation; past three, only a case of a
     kind never deferred.
   ```
7. **`SKILL.md:185-190`** (Moves › `implement`). Without it, `implement` restates the review.
   Now:
   ```text
     kind` row the owner writes, or writes with the `shaper`. A learn step's
     draft, by an `implementer`, lives in its own worktree
     (`git worktree add -b wt/<name> .claude/worktrees/<name> HEAD`, then `make worktree NAME=<name>`
     inside it) and never reaches the ticket branch; only its
     answer and proof come back, a command or a snippet of at most 20 lines. A build step runs as
     `run` says, its review whole before the owner reads it.
   ```
   Becomes:
   ```text
     kind` row the owner writes, or writes with the `shaper`. A learn step's draft, by an
     `implementer`, lives in its own worktree
     (`git worktree add -b wt/<name> .claude/worktrees/<name> HEAD`, then `make worktree NAME=<name>`
     inside it) and never reaches the ticket branch; only its answer and proof come back, a command
     or a snippet of at most 20 lines. A build step runs as `run` says.
   ```
8. **`SKILL.md:203-210`** (Moves › `run`). Without it, a choice the `implementer` took reaches the owner untagged.
   Now:
   ```text
     Then `review`, its fixes handed to the same `implementer` as one fix pass, one commit. A
     skeleton then goes to the owner as its diff; rejected whole, it goes back to the Shape (Every
     move step 5), else its bodies go on the owner's word to the same `implementer` by
     `SendMessage`, drawn from the code and the Shape as they then stand. After the bodies, or the
     step whole, propose the Output and present the step, its commits, findings and duration, with
     the diff of each `first of its kind` row, which the owner reads whole. Several settled steps run
     unattended only on the owner's word, as a workflow that gives each step whole, with no
     skeleton, to an `implementer` this way.
   ```
   Becomes:
   ```text
     Then its review (**Review** › When it runs), its fixes handed to the same `implementer` as one
     fix pass, one commit. A skeleton then goes to the owner as its diff; rejected whole, it goes
     back to the Shape (Every move step 5), else its bodies go on the owner's word to the same
     `implementer` by `SendMessage`, drawn from the code and the Shape as they then stand. After the
     bodies, or the step whole, propose the Output and present the step, its commits, findings and
     duration, with the diff of each `first of its kind` row, which the owner reads whole, and the
     records of the report's *Deviations* in the order of `Decisions:` (Every move step 5), the
     `decided` ones as a count. Several settled steps run unattended only on the owner's word, as a
     workflow that gives each step whole, with no skeleton, to an `implementer` this way.
   ```
9. **`SKILL.md:212`** (Moves › `close`). Without it, a step closes before its small changes are reviewed, and its gathered `[D:ai]` disappear when the step collapses to its Output.
   Now:
   ```text
   - **`close [L<n>]`:** a build step closes once its visible check ran and its review is settled.
   ```
   Becomes:
   ```text
   - **`close [L<n>]`:** a build step closes once its visible check ran, the reviews **Review** ›
     When it runs gives it are settled and each of its `[D:ai]` is made `[D]`, applied as an
     `[N:ai]`, or struck.
   ```
10. **`SKILL.md:229-232`** (head of Review). Without it, there is no one place that says when a review runs, and no definition of big and small. The blank line 233 stays.
    Now:
    ```text
    ## Review

    One round per step or branch, a skeleton and its bodies each a round of its own, in fresh
    contexts; no pass runs again unless the owner asks.
    ```
    Becomes:
    ```text
    ## Review

    **When it runs.** A change is **big** when it changes what a Shape row states (rail 1), adds a
    unit (rail 4; a test file is none) or is of a kind never deferred (**Passes and `Later`**); else
    small. A review runs only as this table says, each pass once, in a fresh context; where two rows
    fit, the lower one holds:

    | What happened | What runs |
    |---|---|
    | A plan (a Shape, a micro's plan) with a new unit, a record or a line `Decisions:` lists; a redraw of **Back to the Shape** | Rules and Design, before the owner reads it |
    | Any other plan; a learn step's draft | none; a plan's code is reviewed after it |
    | A round built: a skeleton, its bodies, a step whole, a `[DO]`, a micro | its review, before the owner reads it |
    | A review's fixes | `make check` alone; a big fix is first a `[D:ai]` (step 4) |
    | After the review of a step's last round built: the owner's small edit, a small fix asked in chat, a small `[DO]` | none then; at the step's close (a micro's, before its PR), if any of them is typed other than `refactor` or `docs`, one review of them all |
    | A big change after that review | before its code: its rows redrawn and given Rules and Design, then its round's review; the owner's own edit: rail 1's redraw, then its round's review, Design included |
    | The `[D:ai]` you write outside a review, gathered in the step's Notes (a micro's, in its report) until the move's report | you count them: three or fewer are asked then, each with its options; more go first to the Rules pass, you apply those it tags `decided` and ask the rest |
    | A case of a kind never deferred | Intent, Hunt, Rules and Design |
    | The lab's close; the owner's "review" | `review all` once, what the steps' reviews decided passed as settled; the review asked |
    ```
11. **`SKILL.md:235-239`** (Review step 2). Without it, none of these has a range:
    - a big change;
    - the small changes after a review;
    - a plan, which keeps today's "draft and its rows' files";
    - a batch of `[D:ai]`.

    Now:
    ```text
    2. **The range** is `git diff <base> <end>`: for `L<n>`, from the parent of the step's oldest
       round to its newest, both found by the subject search of **Rounds**; for a skeleton, that one
       round; for its bodies, from its last `REVIEW` round, else the skeleton, to the bodies, so the
       owner's rounds between are seen; for `all` and a micro change, from the Base `lab.md` names,
       else `git merge-base main HEAD`, to `HEAD`.
    ```
    Becomes:
    ```text
    2. **The range** is `git diff <base> <end>`: for `L<n>`, from the parent of the step's oldest
       round to its newest, both found by the subject search of **Rounds**; for a skeleton, that one
       round; for its bodies, from its last `REVIEW` round, else the skeleton, to the bodies, so the
       owner's rounds between are seen; for a big change, its round; for the small changes after a
       review, from the round its `Reviewed to` line names (step 5) to the newest; for `all` and a
       micro change, from the Base `lab.md` names, else `git merge-base main HEAD`, to `HEAD`; for a
       plan, the draft and the files its rows name; for a batch of `[D:ai]`, the files their options
       touch.
    ```
12. **`SKILL.md:251-253`** (Review step 3, Rules). Without it, no fresh reviewer tags a plan's records, the `implementer`'s or yours.
    Now:
    ```text
       - **Rules**, up to three reviewers, the range's files split between them, the files of one
         top folder never in two groups: each gets its files, the rules
         `make review-rules PATHS="<its files>"` lists and each `CLAUDE.md` above its files;
    ```
    Becomes:
    ```text
       - **Rules**, up to three reviewers (one on a plan or `[D:ai]`), the range's files split between
         them, the files of one top folder never in two groups: each gets its files, the rules
         `make review-rules PATHS="<its files>"` lists and each `CLAUDE.md` above its files; the first
         also gets the records (a plan's, the `implementer`'s, yours) and the Intent and Knowledge
         quoted, and tags them;
    ```
13. **`SKILL.md:270-276`** (Review step 4). Without it, a "big" fix is defined a second time by its own list. Dropping the list instead would lose the `[D:ai]` for a changed signature or type that no row names.
    Now:
    ```text
       - its fix changes the shape (a signature, a module, a type, what a test asserts), and every
         `Strong` Design candidate: a `[D:ai]` in Notes with its `path:line`, its scenario, `shown` or
         `claimed` as the report marks it, and what the system loses without it; a cost the code or
         a rule already records is no reason to drop it; a `Worth exploring` or `Speculative` one: a
         `Later` line; a candidate that breaks a rule quotes that rule's Requirement and Purpose, and
         the code stays by the rule until the owner's yes, which lands the code and the rule's edit in
         one commit;
    ```
    Becomes:
    ```text
       - its fix is big (**When it runs**) or changes a signature, a type or what a test asserts, and
         every `Strong` Design candidate: a `[D:ai]` in Notes with its `path:line`, its scenario,
         `shown` or `claimed` as the report marks it, and what the system loses without it; a cost
         the code or a rule already records is no reason to drop it; a `Worth exploring` or
         `Speculative` one: a `Later` line; a candidate that breaks a rule quotes that rule's
         Requirement and Purpose, and the code stays by the rule until the owner's yes, which lands
         the code and the rule's edit in one commit;
    ```
14. **`SKILL.md:283-285`** (Review step 5). Without it, nothing records which round a step's review read. That round cannot be found again after a compaction, as a big change's round is `(OWNER)` and the **Rounds** search does not tell it apart.
    Now:
    ```text
    5. **Report:** the `REVIEW` commit; each `[D:ai]` as one block (what is wrong, what it leads to,
       the options with their cost, your recommendation, the question); each declined finding with
       its end.
    ```
    Becomes:
    ```text
    5. **Report:** the `REVIEW` commit; after the review of a step's round built, the line
       `[N:ai] Reviewed to L<n>.<r>` in its Notes (a micro's, in its report), the newest round its
       range held; each `[D:ai]` as one block (what is wrong, what it leads to, the options with their
       cost, your recommendation, the question); each declined finding with its end.
    ```
15. **`.claude/agents/reviewer.md:39`** (the **Rules** item). Without it, nothing looks up a record's lines by subject or tags the record.
    Now:
    ```text
      `two-rules-pull-apart` says.
    ```
    Becomes:
    ```text
      `two-rules-pull-apart` says. Given records (a draft's `Assumed:` lines, a report's
      *Deviations*, the main session's `[D:ai]`), also find for each the rules whose Subject names
      what it decides: list them by `git grep -n -B1 -A2 -e '^- \*\*Subject:\*\*' -- .claude/rules`
      and read each whole; read each `CLAUDE.md` (`git ls-files '*CLAUDE.md' ':!repos'`), the rails
      of `.claude/skills/lab/SKILL.md` and the Intent and Knowledge the brief quotes, never `docs/`,
      which binds no agent. Tag each record, each line you cite quoted at its `path:line` or named by
      its rule id, and list the records by tag, the `decided` ones last:
      - `decided`: a line settles it, `two-rules-pull-apart` too where its order picks a side, or for
        a form clause at least two agreeing neighbours (`tier-sets-how-a-rule-is-read`); a pick
        against what settles it is also a finding;
      - `pull`: two lines pull apart and `two-rules-pull-apart` leaves the pick to the owner;
      - `open`: no line settles it; name what it needs (product, cost, taste);
      - `against intent`: the pick follows a line, and a line of the Intent or Knowledge pulls the
        other way without naming the line it bends.
    ```
16. **`.claude/agents/shaper.md:21`.** Without it, the shaper writes the old one-line form.
    Now:
    ```text
      construct cited at `repos/`; `Examples:`; an `[N:ai] Assumed:` line per choice you made for the
    ```
    Becomes:
    ```text
      construct cited at `repos/`; `Examples:`; an `[N:ai] Assumed:` record per choice you made for the
    ```
17. **`.claude/agents/implementer.md:27-29` and `:72`.** Without it, the step stops midway on any choice, and a choice it takes has no record. The `implementer` and the `reviewer` also read "settles" by the same tier rule.
    Now (`:27-29`):
    ```text
      edge case or an optimisation the step leaves goes under *Later* in your report. When the Shape
      cannot be built as written, or needs a decision it does not make, start your report with
      `BLOCKED:`, then the gap and the options.
    ```
    Becomes:
    ```text
      edge case or an optimisation the step leaves goes under *Later* in your report. When the Shape
      cannot be built as written, needs a decision of a kind the Shape's `Decisions:` holds
      (`.claude/skills/lab/SKILL.md` › Every move step 5), or, in a micro's plan, any decision it
      does not make, start your report with `BLOCKED:`, then the gap and the options. Another
      decision it leaves you take by the line that settles it, a form clause as
      `tier-sets-how-a-rule-is-read` reads it, else as `minimal-inside-each-unit` asks, and report it
      under *Deviations*.
    ```
    Now (`:72`):
    ```text
    - **Deviations:** each departure from the Shape, with its reason.
    ```
    Becomes:
    ```text
    - **Deviations:** each departure from the Shape, with its reason, and each decision the Shape
      left, as a record: the question, the options with the units each touches, your pick, and the
      line that settled it, with the neighbours a form clause cites, else `minimal-inside-each-unit`.
    ```
18. **`docs/tickets/_template/lab.md:29-30`.** Without it, a new lab's `Decisions:` slot keeps its old meaning.
    Now:
    ```text
    <Settled by the owner, and redrawn after each `OWNER` round that changes what a row states:
    `Already there:`, `Decisions:`, then a row per unit (a function, a service, where the rule lives,
    ```
    Becomes:
    ```text
    <Settled by the owner, and redrawn after each `OWNER` round that changes what a row states:
    `Already there:`, `Decisions:` (what the owner reads first, as the lab skill's step 5 lists it),
    then a row per unit (a function, a service, where the rule lives,
    ```
19. **`docs/knowledge/sdd.md:60`, `:67`, `:69`.** `one-change-per-commit` asks for a commit's docs to land with it ("its tests and docs with it", `.claude/rules/workflow/commit-scope.md:5`).
    - Insert after line 60:
      ```text
      | Each choice the agent made for you a record; a fresh reviewer tags it against the rules its rows' files load and those whose Subject names the choice, each `CLAUDE.md`, the skill's rails and the lab's Intent and Knowledge; you see a plan as what (the goal, its examples), how (the units, their place and signatures) and why, which opens with your own kinds (a `first of its kind` or data-model row, a rule departed from, a kind never deferred) and what no line settles, two lines leave to you or the Intent pulls against, the settled ones as a count | a choice a written line settles put to you, or made against a line no one checked it with | of 68 past choices where you did not take the agent's pick, a written line already gave your answer in 29: 9 in a rule, 6 in the lab skill, a `CLAUDE.md` or a lab's brief, 14 in `docs/knowledge/`, which binds no agent; in 5 the agent followed a rule and you overrode it; of 15 data-model overrides a rule existed for 1 (the lab-team-harness lab's research); not shown: that an agent applies a line once it is handed one |
      ```
    - In line 67's first cell, after "or ended in the rule's text", add: "; on a draft Shape or a batch of the agent's `[D:ai]`, one reviewer, which also looks up by Subject the rules each record touches".
    - Insert after line 69 (the row "One review round; …"):
      ```text
      | A review only where it pays: a plan with a new unit, a record or a line you decide; each round built; a big change (a Shape row changed, a new unit, a kind never deferred); the lab's close. A plan with none waits for its code's review, small changes after a step's review for its close, and more than three of the agent's own `[D:ai]` meet the rules before they reach you | a review spent where a later one reads the same lines; a batch of questions a written line already answers | your words of 2026-12-17: "because audit/review takes time we should use it smart!", "I most straggle when you blow up with a lot of question"; not shown: that a later review catches what a skipped one would have |
      ```

**Finding lines by subject.** These commands were run on this tree on 2026-12-17.

```text
$ git grep -n -B1 -A2 -e '^- \*\*Subject:\*\*' -- .claude/rules | grep -c -e '-### '
137
$ git grep -n -B1 -A2 -e '^- \*\*Subject:\*\*' -- .claude/rules | wc -lc
     684   58954
$ git ls-files '*CLAUDE.md' ':!repos' | xargs wc -l | tail -1
     410 total
$ make review-rules PATHS="application/core/chat/chat.service.ts" | grep '^\.claude' | xargs wc -l | tail -1
    2338 total
$ git log --all --format='%s' | grep -cE '\(OWNER\)'
147
```

How those 147 `OWNER` subjects are typed: 93 `docs`, 22 `refactor`, 13 `feat`, 6 `fix`, 3 `fix` (`:lock:`), 1 `test`, 1 `ci`, 8 `chore`. Read by "typed other than `refactor` or `docs`", 32 of them would count as a change of behaviour.

**Visible check:**

```text
make check && git grep -q -e 'against intent' -- .claude/agents/reviewer.md && git grep -q -e 'When it runs' -- .claude/skills/lab/SKILL.md
```

On this tree today, each `git grep` exits 1. On the scratch copy with every row applied, each exits 0. So the check can fail.

The Map's own check comes with the next Shape drafted under these lines: a step's report with tags, and the owner's overrides counted. Once the commit lands, the replays are offered with their cost, as `toolkit-replays-on-the-owners-word` asks.

### Notes

- [N:ai] Assumed: where the tagging lives.
  - Options:
    - (a) a fifth pass, which touches `reviewer.md` and Review step 3;
    - (b) the Rules pass, which touches `reviewer.md` and Review step 3;
    - (c) the `shaper` looks lines up itself, which touches `shaper.md`.
  - Pick: (b).
  - Departs from: none.
- [N:ai] Assumed: the plan's reviewer keeps the path list and adds the lookup by subject, because `rule-loads-where-it-can-be-broken` (strict) has a plan's reviewer load rules through the files the plan changes. A batch of `[D:ai]` does the same through the files its options touch.
- [N:ai] Assumed: the record is the existing `[N:ai] Assumed:` line with more fields. The four tags are defined once, in `reviewer.md`.
- [N:ai] Assumed: these readings of the tags.
  - `pull` covers only what `two-rules-pull-apart` step 2 leaves to the owner, so it is a `[Q:ai]` with its pick struck.
  - `against intent` applies only where the Intent or Knowledge line names no line it bends.
  - A form clause that two agreeing neighbours outvote is `decided`, and the rule it departs from still goes into `Decisions:`.
- [N:ai] Assumed: the `CLAUDE.md` files are read whole (7 files, 410 lines), and `docs/` is not read, per Knowledge `[D]` 2026-12-17.
- [N:ai] Assumed: a data-model row is any row that adds or changes a table, a column or a model's fields. Basis: of 15 such overrides, 1 had a rule at the time.
- [N:ai] Assumed: "big" is defined by pointers to rail 1, rail 4 and **Passes and `Later`**, not restated, so each part keeps one home. A test file counts as no unit there.
- [N:ai] Assumed: "changed behaviour" is read from the round's type: anything other than `refactor` or `docs`. So `feat`, `fix`, `test`, `ci` and `chore` count, including a config change, which is `:wrench: chore` (`.claude/CLAUDE.md:111-114`).
  - Options:
    - `feat` or `fix` alone, which misses a config change;
    - all but `refactor` and `docs`, which touches the table only;
    - a reviewer's judgement, which adds a spawn.
  - Pick: all but `refactor` and `docs`.
- [N:ai] Assumed: where two rows of the table fit, the lower one holds. Two effects:
  - a `[DO]` after the step's review falls under the small-change or big-change row, not "a round built";
  - a case of a kind never deferred gets the four passes, whatever its size.
- [N:ai] Assumed: what a step's review read is the line `[N:ai] Reviewed to L<n>.<r>`. Only the review of a round built writes it; a big change's review does not. So a small change made before a big one stays in the close's range.
- [N:ai] Assumed: a micro has no close, so its small changes after its review are read before its PR. Its `Reviewed to` line goes in its report.
- [N:ai] Assumed: a micro sent back by rail 3 gets its plan redrawn, and the owner settles it or makes the micro macro (`SKILL.md:92`).
- [N:ai] Assumed: when a big change is the owner's own edit, its code already exists. It gets rail 1's redraw and one review of its round, Design included, which reads the redrawn rows. No separate Rules and Design pass runs on the redraw.
- [N:ai] Assumed: these are not changes after a step's review:
  - between a skeleton and its bodies, the owner's rounds, which the bodies' review reads (step 2, unchanged);
  - a redraw of `lab.md` alone, which no `git diff` outside the ticket shows.
- [N:ai] Assumed: a big review fix, once the owner says yes, runs as a big change after the review (row 10, Example "A review's fix that turns out big").
- [N:ai] Assumed: only the `[D:ai]` you write outside a review are gathered and counted, in the record's form (row 5). A review's own `[D:ai]` come from a finding that cites its line, and keep Review step 5's block. They are counted at the move's report, not as each arises.
- [N:ai] Assumed: "its whole review" for a kind never deferred is the four passes: Intent, Hunt, Rules and Design.
- [N:ai] Assumed: What/How/Why is how a plan is shown in chat. `lab.md` keeps the template's order, and the template gets no new slot (`_template/lab.md:38` already holds the markers).
- [N:ai] Assumed: the review's word limit of 400 stays.
- [N:ai] Assumed: two `Later` lines tagged L4 belong to L5 (PRs), and L4 does not touch them: "The squash recipe's check … as a script" and "The 65,536-character limit of a PR body".
- [N:ai] Assumed: the step's own list of when it asks (row 6) is dropped rather than completed. Its contradiction with row 8 and Review step 5 is fixed that way, and the Design pass's *Worth exploring* candidate proposed the same text.
- Later: "record" also means a stored row in this project (`stored-record-declared-once`). Naming it an `Assumed:` line would avoid one word with two senses. This touches rows 4–6, 12, 15 and 16 (from the Design pass, *Worth exploring*). Item: `.claude/skills/lab/SKILL.md` step 5, open.
- Later: the main session types each round, and that type decides whether the close's review runs. The close's Intent reviewer could check the type of each round in its range (from the Design pass, (b)). Item: `.claude/skills/lab/SKILL.md` › Review › When it runs, open.

Declined:
- **Rules, row 18's basis, its fix "cite `.claude/CLAUDE.md:116`".** The finding is taken (row 19 now cites `one-change-per-commit`, `.claude/rules/workflow/commit-scope.md:5`). The fix is not taken, because `.claude/CLAUDE.md:116` says only that `docs/knowledge/` "explains the system to people". It does not say that it changes in the same commit.
- **Design (b), "A doc line that states a contract is typed `docs`, so it is never read at the close."** A contract that cannot change is a kind never deferred (`SKILL.md:72-73`). So such a change is big whatever its type, and it gets its review at once (row 10, the definition of big). The round's type is never consulted.
- **Design (a), "the close re-reads fixes that the table gives `make check` alone" (in part).** Taken for the start of the range: it is now the `Reviewed to` round, not "the `implementer`'s last". Not taken as far as skipping the `REVIEW` round: a `git diff` range cannot leave out a round in its middle, and the bodies' range already runs through rounds between (`SKILL.md:237-238`). That round does not trigger the close's review, because only the owner's small edit, a fix asked in chat or a `[DO]` does. Its decided findings go to the reviewers as settled (`SKILL.md:241-242`).
- **Design, from the previous round, "Row 4 … none of the four points asks for that."** Goal point 2 makes each `[D:ai]` the main session writes outside a Shape a record with its units, and the owner's answer (b) has them gathered and checked. The record is kept on the marker's definition (row 5), now scoped to a `[D:ai]` written outside a review. A review's `[D:ai]` keeps Review step 5's block, so one marker no longer has two forms.
- **Intent on L4.5, "`[D:ai]` gathered until the move's report, while the owner's table says
  asked at once".** "At once" in that row means in one message, not as each arises: the owner's
  answer to Q1 is "Accumulate things", and the row's other half ("more: one reviewer checks them
  first") needs the count, which exists only at the move's end. The skill's row stays.
- **Rules on L4.5, the commit message's "2,338 lines" names no command.** The commit stands; the
  `REVIEW` round's message names the command, as `claim-only-what-was-seen` asks for a text
  already written.

- [N:ai] Reviewed to L4.5 (Intent and Rules; their fixes are round L4.6).

Open for the owner: none.

Unverified:
- No run shows the following:
  - that a reviewer given the path list and the Subject index picks the line that settles a record;
  - that an agent applies a line once it is handed one;
  - that a later review catches what a skipped plan review would have.

  Nothing was replayed.
- The table with "the lower one holds" was walked by hand, only through the cases of the Examples and the Design pass's findings. The `Reviewed to` line was not tried through a compaction. A micro's line lives in its chat report, which a compaction can lose.
- That a round's type marks a change of behaviour rests on how commits have been typed so far (the counts above). A round typed `refactor` or `docs` that changes behaviour waits for `review all`.
- Of the 9 rule lines among the 29, how many the path list would have held at their time is not known. I did not check whether the 14 `docs/knowledge/` lines became rules in rules-cleanup (L0.6). I did not recheck the 68/29/15 numbers in row 19 against `research/decisions-coverage.md`.
- The 2,338-line rule load is for one service path. Other rows load other sets. "Reviewers per plan: up to 4 → 2" is read from the skill's text, not counted from runs.
- What was measured on a scratch copy outside the tree, `/private/tmp/claude-501/-Users-v-lab-app-template/c75a9482-751d-46b7-8f41-d0d1f1ab4327/scratchpad/l4`: the `git archive HEAD` of `.claude`, `docs`, `.misc` and the root `.md` files, with every row applied by the script `/private/tmp/claude-501/-Users-v-lab-app-template/c75a9482-751d-46b7-8f41-d0d1f1ab4327/scratchpad/tools/apply.py`.
  - The skill has 326 lines.
  - `awk 'length>100'` outside tables found only lines that were already there: the skill's front matter (`:3-4`), `reviewer.md`'s fenced template line (`:79` after the change) and the template's `Examples:` line (`:25`).
  - `markdownlint-cli2 --config .misc/lint/markdownlint-cli2.mjs` reported no error in the six files, both before and after the change. That copy lacks `application/`, `apps/` and the other code folders, so the path check ran against a partial tree, though every path the new text names is in it. `docs/tickets/_template/lab.md` is outside doc-lint. `make doc-lint` itself was not run.

### The owner's answers to the draft (2026-12-17)

- [D] "Вы читаете только то, что правила не решили - YES, but after you should preset
  shape&design and goals&requirements. What & How & Why."
- [D] Q1, a `[D:ai]` written outside a review: "B. Accumulate things and review/audit them with
  rules. Like don't audit each, if there small ask me, if there a lot first audit and try to
  solve, and after present to me. I most straggle when you blow up with a lot of question with
  dump, which i try to understand and then this is not important, or solved by simple
  audit/review."
- [D] Q2, a small plan with no record: "Yes, like if I need I'll ask to review/audit, but when
  small change, don't run it. It will by catched I belive on review of the end of step or
  ticket. I assume we review/audit plan, then implement, do small/big fixes, if big then
  aduti/review plan, then new plan of next step, aduit/review it... Because audit/review takes
  time we should use it smart! Could we think this workflows edge cases and propose."
- [D] Q3, the tags: "ok", four.
- [D] (the owner, 2026-12-17: "ok", the threshold of three with it) **When a review runs**, proposed on the owner's ask; "big" is a change of what a Shape
  row states (a unit's folder, name or signature, a model's fields, a table), a new unit, or a
  case of a kind never deferred; anything else is small.

  | What happened | What runs |
  |---|---|
  | A plan with a record, a new unit or one of the owner's kinds | the plan's review, Rules and Design, before the owner reads it |
  | A plan of a small change with no record (a rename, a move, a doc line, a `[DO]`) | nothing; its code is reviewed after |
  | A step is built | its review once, sized by its range, before the owner reads the code |
  | A review's fixes land | nothing but `make check`; a fix that is big goes to the owner as a `[D:ai]` first |
  | A small change after the step's review (the owner's edit, a fix asked in chat) | nothing then; one review of all such changes at the step's close, only if they changed behaviour |
  | A big change after the step's review | the Shape's changed rows redrawn and reviewed, then the change, then its own review |
  | Two failed fixes, the round cap, a rejected skeleton | back to the Shape, whose redraw is reviewed |
  | Choices the main session made outside a plan | three or fewer: asked at once, each with its options; more: one reviewer checks them by the rules first, and only what no rule settles is asked |
  | A security hole, a loss of stored data, a contract that cannot change | always its whole review, whatever its size |
  | The lab's close | `review all` once, with what the steps' reviews decided named as settled |
  | The owner says "review" | it runs |

  Not reviewed at all: a learn step's draft, which never reaches the branch.
- [D] (the owner, 2026-12-17: "ok") **How a plan is shown to the owner**: three parts in this order. What: the goal and its
  Examples. How: the units, their place and signatures. Why: the choices that led there, the
  owner's kinds and the records no rule settles first, the settled ones as a count.

### Output

<Proposed at the step's close.>

## Knowledge

- [D] (the owner, 2026-12-16) A step PR lands in the lab branch by a merge commit, the lab
  branch on `main` by one squash; shown to work on GitHub in L2.
- [D] (the owner, 2026-12-17) No ruleset is run or set: the merge method is named in each
  `gh pr merge` command, and nothing refuses the wrong one.
- [D] (the owner, 2026-12-17) "Each step could be done with multiple commits, but commits should
  be comperhansive and sinle unit of change and meaning."
- [D] (the owner, 2026-12-16) Every finished task is reviewed before the owner reads it; no
  review waits for a group of steps.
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

## Later

- Fold `implement` into `run`, two moves that now build a step the same way — .claude/skills/lab/SKILL.md, Moves — open
- Mark a skeleton in its subject (`(FORM)`) — .claude/skills/lab/SKILL.md, Rounds — open
- The squash recipe's check (`git diff L...S` unchanged by the sync) as a script — L4 — open
- Whether GitHub's "changes since your last review" reads well over forward merges — L2 — open
- The 65,536-character limit of a PR body, undocumented by GitHub — L4 — open
- `sdd.md`'s three unreproduced numbers — docs/knowledge/sdd.md:55,66, decisions.md:3160 — open
- alchemy-move's `lab.md` merged with a stale Map and Knowledge — research/harness-present.md — open
