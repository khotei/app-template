# The check of that proposal

An agent's report, as returned (workflow `agents-handoff-study`, six agents `opus`, 790,329
tokens in all, read-only).

**Verdict:** the proposal's figures are almost all right, but its changes are weaker than its evidence suggests.

| Change | Verdict | Reason |
|---|---|---|
| 1. Workflow returns verdicts first | keep-changed | The harm is measured, but the list leaves out the answer itself, and the diff as printed does not apply. |
| 2. Form for checking a report | drop | Change 1 already makes checkers answer by `schema`. A second form in the definition duplicates that and competes with it. |
| 3. No account of what holds | drop, keep one line | The prose was requested by the scripts' schemas, not by `reviewer.md`. The new wording also contradicts four instructions in that file. |
| 4. Shape first, whatever the brief asks | drop | The order came from the briefs, and the proposal itself says no loss was measured. |

Order of value: 1, then the `Not judged:` line from 3. I ran scripts over the session's journals, and `git apply` in a scratch copy of HEAD `9c3a772866`. I ran no agent with any new text, and did not run `make doc-lint`.

## 1. Figures and quotes

These reproduced:
- 275,915 characters arrived and 1,700,770 were cut, in 33 of 34 workflows.
- In 22 of 29 workflows with a checker, the first verdict lay past the cut.
- 199 verdicts, split 127 / 43 / 21 / 7 / 1.
- 54 checkers: 49 typed `reviewer`, 19 returning free text.
- `refute` median 10,177, `fix` 222, `evidence` 253, `clean` 28,729 in total.
- First verdict of `wf_fbaa7d51` at 16,686, and the D9 correction with TS2558.
- 3,904–51,307 characters after compactions; repeats of 21%, 1% and at most 10%.
- The sum of about 4.1 million.

Mismatches:
- **"The four words are the outcomes this session's verdicts already used"** is false. The values were `confirmed`, `confirmed-smaller`, `refuted`, `duplicate`, `already-decided`, `already-known` and `not-verified` (`verd.py`).
- **"Nine reviewer reports carried a prose field"** counts only the field named `clean`. Eight more reviewer reports had `read` and five had `checkedClean`, so 22 in all.
- **`lab.md` is 143,449 characters at HEAD:** it is 146,017 (`wc -m`, and Python's `len`).
- **"4,787 characters"** is the length with escaped non-ASCII. The text is 4,772. Trivial.
- **"First verdict lay past the cut (measure §2)"**: that figure is in measure's Answer, not §2.
- **"Mostly usable"**, of direct reports, is not in any report. Measure says it measured volume, not quality.
- **"Schemas for finders. Fields are already short"** is selective. Measure §1 gives schema results a median of 12,490 characters against 12,039 for text, so schemas did not shorten the returns.
- **"Not what happens here"**, of simultaneous returns, holds for this one session. Mechanics §6 quotes the docs that several notifications "can" be answered in one turn, and the proposal omits it.

## 2. The changes

### Change 1: keep-changed
- **The diff is corrupt as printed.** `git apply --check` says `corrupt patch at line 14`: the header counts four context lines and the body has three. With a trailing blank context line it applies.
- **It omits the answer.** Most of these workflows were research or design, and the list never asks for the conclusion as it stands after the check.
- **Corrections alone can exceed the cut.** In 4 of the 10 workflows whose checkers returned structured verdicts, the full verdict objects that were not plain confirmations pass 8,000 characters (14,176–25,889). Each correction therefore has to be one line.
- **The gain is smaller than implied.**
  - Delivered workflow text was about 7% of the 4.1 million and second reads about 11%.
  - Second reads will not vanish, because `SKILL.md:366` says "Decide on each finding as its report states it".
  - The firmer gain is that a refutation is seen first.
- **It hides nothing from the checkers.** They read full reports inside the script.
- **The home is right.** How the main session writes a script is a step, and a skill has no line limit (`instruction-file-within-its-limit`, Applicability). The notice already names the result file, so the text can point there.

### Change 2: drop
- Checkers without this form produced every correction the proposal counts, so no failure is shown.
- The only problem named is that a script cannot pick from free text. The `schema` sentence in change 1 solves that.
- It also gives `reviewer` a second job beside "one pass over a committed range" (`reviewer.md:12`).

### Change 3: drop, but for `Not judged:`
- **The evidence points elsewhere.** In `wf_b457e633` and `wf_c6d2d8dc`, the source of all nine reports, the script's schema has a required field: `clean: 'what was checked and found right, in a few lines'`. The fix is to stop asking for it, or to ask for names only.
- **"No account of what holds" contradicts the same file:**
  - Intent names each deleted guard "with where it now lives" (`:24-25`).
  - Hunt names, for each construct, "the failure it hides and who learns of it" (`:30-31`).
  - Rules lists the `decided` tags (`:45`).
  - Design puts "the command and its output in the report" (`:58`).
- **"Worst first" also conflicts** with Design's fixed order (`:53-60`) and Rules' order by tag (`:45`).
- **It removes the only visible trace of an empty pass.** The proposal admits this cost and offers no gain in quality for it.
- **`Not judged:` fills a real gap.** `SKILL.md:331` requires it and `reviewer.md` never says so. The proposal would leave the requirement in both files, against `one-home-per-requirement`, so the skill's sentence must change too.

### Change 4: drop
- The four late Shapes come from three briefs. Each brief numbered its asks with facts first, then forms or sources, and the recommendation last. The shapers did as told.
- One of them, "Review chat for domain services", was an assessment rather than a step's Shape.
- A definition that overrides "whatever the brief asks" makes the main session's own brief unreliable. The remedy is to write the brief in the wanted order.
- `Facts:` would add text to the report.

## 3. What it missed

1. **The owner's premise is not answered.** The Anthropic report's bottom line is that multi-agent setups often do worse than a single agent.
   - Source B names splitting by planner, implementer, tester and reviewer as costly, which is close to this project's split.
   - Source A reports that a single agent with skills "frequently outperformed" subagents, though in enterprise deployments and without figures.
   - The proposal reduces this to "volume and lossy handoffs" and cites no source for its quote.
2. **The evidence on checkers conflicts.** Source O, for Opus 5, suggests "do not use subagents to verify or double-check your own work". The proposal lists a separate checker as working and does not mention this. The 21 refuted and 43 reduced findings are a good local answer, and it should say so.
3. **An existing limit is not followed.** `SKILL.md:329` puts a 400-word limit in each reviewer's brief. My pattern search found a word limit in 1 of 94 `reviewer` briefs, checkers included, and their results have a median of 9,128 characters. Measure §7 had already found a word limit in only 2 of 197 briefs. This matters more than any new line: either the limit reaches workflow briefs, or the owner drops it.
4. **Two instructions pull apart.** `SKILL.md:328-331` lists a reviewer's brief "and nothing else", while `destroy-or-expose-only-on-the-owners-word` requires its limits in every brief. The definitions report says so. Under `difference-ends-in-rule-or-code` it is an open item for the owner.

**On the experiment:** the design is sound and says what it cannot show. It is one handoff run twice a side, so it can expose a missed correction but not measure a rate.

## 4. Corrected text

Both edits applied in the scratch copy, and every added line is within 100 characters. `reviewer.md` goes from 92 to 93 lines and `SKILL.md` from 450 to 457.

**Change 1**, in `/Users/v/lab/app-template/.claude/skills/lab/SKILL.md`, after "for one step." and before `## The rails`:

```text
A workflow's result reaches you cut after its first ~8,000 characters, the whole in the file its
notice names. So its script returns, in this order: the answer as it stands after its checkers; a
line per claim they refuted or corrected, with what is true instead; the questions for the owner;
what stays unverified and which agent returned nothing; a line per other finding (its id,
`path:line`, claim); the count of what it left out. A checker answers by a `schema`, so the script
can pick these. Before you decide on a finding or settle a draft, read it whole in that file.
```

**The rest of change 3**, in two files:

```diff
--- a/.claude/agents/reviewer.md
+++ b/.claude/agents/reviewer.md
@@ -91,2 +91,3 @@
 asks. In code, a removal is proposed as `minimal-inside-each-unit` says. Write the report in
-English, for the main session, without the status block the owner's style asks for.
+English, for the main session, without the status block the owner's style asks for. Its last line
+is `Not judged:`, each file of the range you did not judge and why, or `none`.
--- a/.claude/skills/lab/SKILL.md
+++ b/.claude/skills/lab/SKILL.md
@@ -330,4 +330,4 @@
    range (for bodies, on their skeleton too), in a worktree the order to read everything from
-   that tree, and nothing else. Each names the files of its range it did not judge; a pass that
-   names one, or stops at its word limit, runs again on that part before step 4. A skeleton gets
+   that tree, and nothing else. A pass whose `Not judged:` line names a file, or that stops at its
+   word limit, runs again on that part before step 4. A skeleton gets
    Rules and Design,
```

**Habits, no file:** a review script's schema asks for the names of what was checked, not prose. A shaper's brief puts the Shape first when that is what the main session will paste.

**Unverified:** whether agents follow either text, and whether the order of a return changes the main session's decisions. I did not reopen the Anthropic pages, so quotes from them are checked only against the gathered reports. My scripts are in `/private/tmp/claude-501/s/766244732130/scratchpad/rvw/`.
