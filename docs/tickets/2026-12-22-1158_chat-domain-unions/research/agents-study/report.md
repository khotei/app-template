# The project's own agents and lab skill against current guidance

For the owner, on parts 229, 232 and 234 of `request.md`: is the hand-written procedure (the lab
skill, four agents, a workflow script per task) an outdated approach that holds the current
models back? Two read-only studies and one check of their quotes stand behind it: files 1 to 13
of this folder, thirteen agents on `opus`, 1,928,176 tokens in all (790,329 + 989,983 +
147,864).

## The answer

Partly. What the guidance now discourages is a fixed chain of roles, delegation that is
mandatory, and steps prescribed where the goal would do; about a quarter of the lab skill is of
that kind. What it keeps is what the other three quarters hold: the team's own decisions, a
reviewer that did not write the code, a gate a hook enforces, and the owner's checkpoints.
Nothing found measures a hand-written coding procedure against the model's own delegation on a
real repository, so the case for a change rests on advice, one toy benchmark and the numbers
of this session.

## What Anthropic says (each quote reopened on its page, `13-quotes-check.md`)

- It does remove its own scaffolding with new models: "Claude Code removed over 80% of its
  system prompt, including many fixed rules, with no measurable loss on coding evaluations"
  (2026-12-08; first said 2026-07-24). No figures are published.
- "Avoid mandatory delegation. Let Claude divide work by the context each part needs. Avoid
  fixed sub-agent roles" and "Avoid prescribing steps unless their order or completeness
  matters" (2026-12-08).
- "In one experiment with agents specialized by software development role (planner,
  implementer, tester, reviewer), the subagents spent more tokens on coordination than on
  actual work" (2026-01-23; no figures).
- Kept: "ideally you don't want the agent that wrote the code to review or approve its own
  work" (2026-12-16); for Opus 5.6, "Use subagents for review", scaled to the stakes, with a
  cap such as "two rounds max" (2026-12-21).
- Against stacking: "Adding a second, more expensive, reviewer on top of the primary one is
  often a worse approach than tuning the primary" (2026-11-16).
- For a team's files: "only write down what Claude can't find on its own"; step-by-step
  instructions are on the list of what to remove, yet "A real procedure, like a release, fits
  better in a skill" (2026-12-16). Hard limits belong in a hook, a deny rule or CI.
- How to change: audit and test, one component at a time. The advice to delete everything
  every six months comes from a talk and has no measurement behind it; the author of the
  2026-03-24 harness post tried a radical cut, could not match the original, and went back to
  removing one component at a time.
- Measured, on a support-desk benchmark its authors call a toy: a mandatory specialist costs
  about 55% more; a reviewer on every tool call about 89% more with no gain in accuracy.

## What this project's numbers say

- The lab skill, sorted by hand (±5 points): 75% project decision, 14% fixed orchestration
  (who and how many to spawn), 12% generic method (`8-ours-vs-builtin.md`).
- The review of L3's code pass: ten agents, 1,500,072 tokens, for a build of 237,328; 14
  distinct findings, no bug. One agent left to review as it judged best found 4 of the 14,
  the two most useful among them, and one true item the ten had passed as right; the ten
  alone found 10 small ones, 7 of which were then fixed (`11-experiment-judge.md`). The range
  held no defect, so this says nothing of which review catches one.
- A second agent that checks a report: over the session, 199 verdicts, 21 refuted and 43
  made smaller (`4-measure.md`); in that code review, 1 of 17 refuted. It pays on research
  and on a Shape, little on a review of small findings. The skill asks for it only in
  research; the main session added it to reviews.
- A workflow's result reaches the main session cut to about 8,150 characters (33 of 34); in
  22 of 29 the checker's first verdict lay past the cut.
- After a compaction Claude Code re-attaches the first 5,000 tokens of an invoked skill. The
  lab skill is about 9,000, and here it is read as a file, so nothing of it returns: after
  this session's compactions the main session worked from its summary.
- The skill's limit of 400 words a review: found in 1 of 94 review briefs. The main session
  did not pass it on.
- No emphatic capitals in the skill or the four definitions (`grep`: 0).

## The pieces

| Piece | Verdict |
|---|---|
| Lab: rails, rounds, branches, `Later`, the owner's decisions as lines | keep |
| Lab: the fixed list and count of reviewers, the generic lines | shorten to a goal and a ceiling |
| Lab: one file of 450 lines | a short core and files read by move |
| `implementer` with its `make check` hook | keep; a small settled step may be built by the main session |
| `shaper` | keep, still a trial |
| `reviewer`: Intent, Rules | keep |
| `reviewer`: Hunt, Design, Outside | by the range's risk; Hunt against the built-in `code-review` is unmeasured |
| `researcher` | keep for facts that settle a design; a plain lookup needs no agent |
| The model and effort rule, the limits on destroying and exposing | keep |
| A workflow script per task | keep where the task needs more agents than one conversation holds |
| A checker behind every reviewer | drop as the default in reviews, keep for research and a Shape |

## Proposed, in order of value

1. Reviews sized to the range: Intent and Rules always; Hunt, Design and Outside by its risk;
   a checker only for a finding about behaviour; the full set kept for security and stored
   data.
2. The lab skill as a short core (rails, the list of moves, pointers) with Review, Branches
   and `init` in files read when their move runs, and the resume note naming the file to
   reread.
3. A workflow returns the answer as it stands after its checkers, then each correction, then
   the questions, within the cut; the reviewer's last line is `Not judged:`
   (`6-handoff-check.md`, the corrected text).
4. `/doctor prompt-audit` over `.claude/`, which proposes edits and changes nothing until
   asked, before any line is cut by hand.
5. L4's first module built by the shortened procedure, its tokens, findings and the owner's
   corrections set beside L3's: no extra agents, and no controlled comparison either.

Not proposed: dropping the lab or the four agents whole; replacing Hunt by `code-review`
before a run with seeded faults (about 14 agents; about 40 faults are needed to tell 80%
recall from 50%).

## Unknown

- Whether the model's own delegation beats this procedure on this repository.
- Why the built-in `code-review` returned no report in the experiment, and whether it reads
  the files under `.claude/rules`.
- Whether shorter returns change the main session's decisions: the study measured volume.
