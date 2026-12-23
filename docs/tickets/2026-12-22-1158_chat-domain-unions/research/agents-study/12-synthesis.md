# The second study's synthesis

An agent's report, as returned (workflow `own-agents-vs-builtin-study`, six agents `opus`,
989,983 tokens in all, read-only).

**Basis.** Quotes and dates come from the four reports; I reopened no web page. I did reread the project lines cited here. "Inference" marks my own conclusion.

## 1. The answer

1. Current guidance moved towards letting Claude divide the work: "Avoid mandatory delegation. Let Claude divide work by the context each part needs. Avoid fixed sub-agent roles" (Anthropic, 2026-12-08).
2. The same body of guidance keeps the independent reviewer: "ideally you don't want the agent that wrote the code to review or approve its own work" (Anthropic, 2026-12-16).
3. It also keeps written procedure for what a model cannot know: "how *your* team does a release… goes in a skill", but "only write down what Claude can't find on its own" (Claude Code docs, undated).
4. So the sources mostly separate cases, and this project is the mixed one: about 75% of the lab skill is project decision (a hand sort, ±5 points), which the guidance supports writing down.
5. The real contradiction covers the rest: the fixed chain of shaper, then implementer, then a set list of reviewers, close to the planner, implementer, tester, reviewer setup where "the subagents spent more tokens on coordination than on actual work" (Anthropic, 2026-01-23, one experiment, no figure given).
6. Keep the machinery, prune the fixed fan-out, and measure before replacing a role, because no source or run here shows that the built-ins do better on this code.

## 2. The pieces

| Piece | Verdict | Evidence |
|---|---|---|
| Lab: rails, rounds, branches, `Later`, owner's decisions | Keep | Pure project convention. In 29 of 68 past overrides, a written line already held the owner's answer (`docs/knowledge/lab.md`) |
| Lab: generic method (47 lines, 12%) | Shorten | "only write down what Claude can't find on its own" |
| Lab: fixed fan-out (55 lines, 14%) | Shorten to a goal and a budget | "most traditional coding tasks do not need a panel of 5 reviewers" (2026-06-02) |
| Lab: file layout | Split | After compaction only a skill's "first 5,000 tokens" return. By estimate the cut falls inside `## Moves`, before `## Review` (line 296) |
| `implementer` | Keep; make its use a choice for small steps | Its hook refuses a report while `make check` is red. But the docs keep phases that "share significant context" in one conversation |
| `shaper` | Keep, on trial | Plan is the nearest built-in, but starts "without your CLAUDE.md files". The project calls its own Shape "a trial, still running" |
| `reviewer`: Intent, Rules | Keep | `/code-review` does not know the Shape or the rule tiers |
| `reviewer`: Hunt | Keep until measured | It named a known bug in 3 of 3 replays. The built-in returned no report in the experiment |
| `reviewer`: Design | Keep | It checks neighbours and vendored sources; `/simplify` edits code instead |
| `researcher` | Keep; use Explore for plain code lookups | Explore is also read-only, but lacks the always-loaded rules and the evidence format |
| `rules-check`, `review-brief` | Keep | No built-in counterpart found |
| Model and effort rule (`agents.md`) | Keep | The owner's say on `fable` and `opus xhigh` protects cost. The docs neither advise nor oppose such a table |
| Workflow scripts per task | Keep, only at scale | Best aligned with current guidance: for "more agents than one conversation can coordinate" |
| Second agent checking every reviewer | Drop as a default | The skill never asks for it in reviews; the session added it. It refuted 1 of 17 findings |

## 3. The experiment

**Setup.** One range of seven commits was reviewed twice. Arm A was the project's review: five passes, each checked by a second reviewer, ten agents, 1,500,072 tokens. Arm B was one agent told to work as it saw fit.

| | Count |
|---|---|
| Found by both | 4 |
| A alone | 10, mostly wording, docs and leftovers |
| B alone | 1 confirmed, 2 plausible |
| False positives | 1 each |

**What it showed**
- One agent found the two most useful items: no unit test checked whose chat the ask and retry read, and a startup error blamed the correct setting.
- It also found a wrong roadmap line that A's passes had accepted.
- The review cost about six times the build it reviewed (237,328 tokens).

**What it cannot show**
- **Whether Claude choosing its own agents works better.** B had no tool to spawn agents, and its one built-in, `code-review`, ended without a report.
- **Which review catches serious defects.** A reported no bug in this range.
- **Stability or relative cost.** Each arm ran once, the judge knew which report was which, a later commit's subject hinted at one of B's findings, and B's tokens were not recorded.

## 4. Changes worth making

**1. Stop checking every reviewer with a second agent.**
- *What:* state in the lab skill that a finding is settled by running it or reading the cited lines. A second agent is only for a claim neither can settle.
- *Why:* five of the ten agents were checkers, and they refuted one finding. "Adding a second, more expensive, reviewer… is often a worse approach than tuning the primary" (2026-11-16).
- *Cost:* one line.
- *Could lose:* an occasional false finding gets through.
- *One run:* on the next review, compare tokens with 1,500,072 and count the findings the main session refutes itself.

**2. Split the lab skill into a short core and supporting files.**
- *What:* put the rails, the move list and pointers in the first 5,000 tokens. Move Review, Branches and the `init` stages to files read when needed.
- *Why:* the compaction limit above. The skill also sets `disable-model-invocation: true`, so by my reading only the owner can invoke it again.
- *Cost:* one small change plus a `rules-check` pass.
- *Could lose:* a step, if the session does not open the file.
- *One run:* compact mid-lab, ask for a review, and see whether the right passes run.

**3. Replace fixed reviewer counts with a goal and a budget.**
- *What:* keep Intent and Rules fixed. Let the session choose Hunt, Design, Outside and any split by the range's size and risk. Keep the full set for the kinds never deferred, such as security or loss of stored data.
- *Why:* the 2026-12-08 quote, and arm A's yield of mostly small items.
- *Cost:* rewriting about 20 lines.
- *Could lose:* predictable coverage and predictable cost.
- *One run:* the session names its choice and reason; one skipped pass is then run anyway to see what it would have added.

**4. Let the main session build a small step itself.**
- *What:* make the `implementer` a choice when the step is small and its Shape is settled.
- *Why:* the shared-context advice. A fresh subagent "can end up *slower* than doing the task where you are."
- *Cost:* a few lines; the session must run `make check` itself.
- *Could lose:* the hook's hard gate, and a main session free to talk with the owner during a build.
- *One run:* experiment B below.

**5. Cut the generic lines.**
- *What:* run `/doctor prompt-audit` on the skill, which changes nothing until asked, then remove what it and the 47-line list agree on.
- *Why:* "every line is a recurring token cost."
- *Cost:* one small change.
- *Could lose:* a line that looks generic but records a past mistake.
- *One run:* replay one recorded case from `docs/knowledge/lab.md` before and after.

**What should not change**
- **Owner's approval before code, and `Assumed:` lines.** They carry decisions no model can infer.
- **A reviewer that did not write the code.** Every current source supports it.
- **The green gate on `implementer`.** The docs prefer deterministic gates for what must always hold.
- **Limits on destroying work or exposing secrets.** The harm is irreversible.
- **Hunt, for now.** It has a replay behind it; its replacement has none.

## 5. Experiments worth running next

Agent counts are my estimates; `code-review` may start more agents of its own.

**A. Hunt against the built-in `code-review`**
- *Task:* review three ranges: the recorded replay R2, whose bug is known, and two copies seeded with about five faults each that pass types, lint and tests (a lost guard, a wrong owner, a swallowed error).
- *Arms:* the project's Hunt pass; a general-purpose agent invoking `code-review high`.
- *Compared:* faults found, false findings, tokens and failed runs, scored by a judge on unlabelled reports.
- *Cost:* about 14 agents: 12 reviews (each range twice per arm), one to seed, one to judge.
- *Limit:* about ten faults reveal only a very large gap. Telling 80% recall from 50% needs about 40.

**B. Separate roles against one agent**
- *Task:* one real, medium-sized build step, done twice in separate worktrees from the same intent.
- *Arms:* `shaper` then `implementer`; one agent that drafts the Shape, waits for the owner, then builds.
- *Compared:* tokens, time, the owner's corrections, and findings from the same blind Intent, Hunt and Rules review.
- *Cost:* about 9 agents: 3 to build, 6 to review.
- *Limit:* one pair shows cost and obvious failures, not a quality difference.

## 6. What stays unknown

- Whether Claude's own delegation beats this procedure on a real repository. No published measurement was found.
- Why `code-review` returned nothing, and whether it applies the files under `.claude/rules`. The docs name only `CLAUDE.md` and `REVIEW.md`.
- Whether the lab's Outside pass has ever truly run the built-in. The last review's text reads like a custom brief.
- How far Anthropic's figures carry over. Its cost numbers (+55% for a mandatory specialist, +89% for a reviewer on every tool call) come from a support-desk benchmark it calls a "toy".
- Whether separate context windows still help on the current model. The advice differs between the Opus 5, Fable 5 and Opus 5.6 guides.
