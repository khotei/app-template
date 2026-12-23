# The proposal on the hand-back

An agent's report, as returned (workflow `agents-handoff-study`, six agents `opus`, 790,329
tokens in all, read-only).

# How agents report to the main session: what holds, what to change

## 1. Answer

1. Only partly: direct agents' reports arrive whole and mostly usable, but Workflow results do not, because the harness cut 33 of 34 to about 8,150 characters and in 22 of the 29 with a checker the first verdict lay past the cut (measure §2).
2. Nothing tunes the form automatically: Claude Code passes back the agent's last message, an output style does not reach subagents, and the form is set by the agent's definition, the brief or a workflow `schema` (mechanics §1, §3).
3. Of about 4.1 million characters counted in one session (my sum of measure §7), agents' returns were about a third (747,000 delivered, 613,000 read from their files); the main session's own scripts, commands and messages were about 41%, and other shell output about 26%, 468,000 of it from commands on the ticket's records.
4. Several agents returning at once is not what happens here: all 82 notifications arrived singly, each answered before the next (measure §3), and no Anthropic source found says simultaneous returns get mixed up.
5. The published concern that does apply is volume and lossy handoffs ("Running many subagents that each return detailed results can consume significant context"), and here it takes the form of a draft arriving first while its refutation is cut off.

## 2. What works and should stay

- **A separate checker.** Of 199 verdicts, 43 shrank a finding, 21 refuted one and 7 were duplicates or already known (measure §4).
- **Giving the checker the first report.** Those verdicts came from checkers whose briefs carried earlier text (median 24,758 characters). `Outside` stays the unanchored read, with no Shape and no decided findings.
- **Continuing an agent by `SendMessage`.** One implementer's 20 deliveries repeated at most 10% of the previous one's lines (my probe).
- **The implementer's report.** The two implementers' 22 deliveries had a median of 4,450 characters, none cut. Commits before Deviations has no measured harm.
- **Schemas for finders.** Fields are already short: median `fix` 222 characters, `evidence` 253 (my probe).
- **Full reports on disk.** The cut notification names the file with the full result, and `journal.jsonl` holds each agent's return.

## 3. Changes, most valuable first

I applied all four to scratch copies of the files at HEAD. Added lines are at most 100 characters. No project file was touched, and `make doc-lint` was not run.

### Change 1. A workflow returns its verdicts first, within the cut

**Problem.**
- 275,915 characters arrived and 1,700,770 were cut. The part that arrived was usually the draft, since scripts put the refutation last.
- For 32 of 34 workflows the main session then read the journal or output by script: 52 calls, 466,868 characters.
- One result (`wf_fbaa7d51-a3d`, four probes and four checkers) was 142,687 characters, with its first verdict at about 16,700 (my probe).

**Where.** `/Users/v/lab/app-template/.claude/skills/lab/SKILL.md`: how the main session writes a script is a step. An unscoped rule would load in every agent, and most write no workflow.

```diff
--- a/.claude/skills/lab/SKILL.md
+++ b/.claude/skills/lab/SKILL.md
@@ -18,4 +18,11 @@
 keep the rails; only the owner's explicit word lifts one, for one step.
 
+A workflow's result reaches you cut after its first ~8,000 characters, so its script returns, within
+them and in this order: each claim a checker refuted or corrected, the questions for the owner,
+what stays unverified, one line per finding (its id, `path:line`, claim), and the count of what it
+left out. The agents whose fields the script picks from, a checker first, return by a `schema`.
+Every report stays whole in the run's `journal.jsonl`: read there by script the finding you decide
+on, and whole only the draft you settle.
+
 ## The rails
```

**Cost.**
- Seven lines in each lab session, and evidence takes a deliberate read.
- The cut is measured, not documented, so a Claude Code update may move it.
- A workflow started outside `/lab` does not see these lines.

**What shows it helped.** In the next workflow with a checker, the delivered text has no `truncated` marker and holds every correction. Second reads should fall below the present average of about 9,000 characters a call (466,868 / 52).

### Change 2. A form for checking another agent's report

**Problem.**
- 49 of the 54 checkers were typed `reviewer`, whose definition covers a range or a draft Shape but not a report.
- 19 of the 54 returned free text, from which a script cannot pick verdicts (both counts are my probe). In the workflow results, the text fields named `refute` had a median of 10,177 characters.

**Where.** `/Users/v/lab/app-template/.claude/agents/reviewer.md`: a definition holds the shape of what its agent hands back. The four words are the outcomes this session's verdicts already used. The diff is under change 3.

**Cost.** Nine lines in every reviewer's prompt. Checkers of another type still need the form in their brief or schema.

**What shows it helped.** The next checker's answer opens with whether the conclusion stands, and the script can pick each correction without a second read.

### Change 3. A reviewer reports findings, not an account of what holds

**Problem.**
- Nine reviewer reports carried a prose field on what they had checked: 28,729 characters in all, median 3,098.
- In the three that found no bug, that prose was nearly the whole report (3,150, 4,396 and 4,787 characters; my probe).
- The skill also asks each pass to name the files it did not judge, and `reviewer.md` never says so.

**Where.** The same file. The diff covers changes 2 and 3.

```diff
--- a/.claude/agents/reviewer.md
+++ b/.claude/agents/reviewer.md
@@ -34,4 +34,4 @@
   line, each rule read by its Tier as `tier-sets-how-a-rule-is-read` says; read each whole, and
-  name each in the report with its findings, `none`, or `inconclusive` and why, for a line it
-  cannot judge on this range, so a silent file is a checked one. No finding without a line to
+  name each in the report with its findings or in its `Checked:` line, so a silent file is a
+  checked one, or as `inconclusive` and why where it cannot judge. No finding without a line to
   cite, and none that changes the design, which the Design pass proposes. On an instruction file,
@@ -87,2 +87,18 @@
 
+The report opens with the count of its findings, lists them worst first, and closes with two
+lines and no account of what holds:
+
+```text
+Checked: <the rule files, or the units and guards, by name>
+Not judged: <each file of the range you did not judge, and why, or `none`>
+```
+
+Given another agent's report to check, you try to refute each claim its conclusion rests on, by a
+run or by the lines it cites. Return first whether the conclusion stands, then a line per claim
+that does not hold as written, then the ids of those that do:
+
+```text
+- <claim> — refuted | smaller | duplicate | unverified — <what is true instead> — <what showed it>
+```
+
 In tests, a fix proposes a helper, a double or a wrapper only as
```

**Cost.** A careless pass that found nothing is harder to spot, because its reasoning is no longer in the report. It remains in the agent's transcript.

**What shows it helped.** A pass with no finding returns a few lines, and the next pass over the same range finds nothing it missed.

### Change 4. The shaper's Shape comes first, whatever the brief asks

**Problem.**
- The definition puts the Shape first, but in four of the ten longest direct reports the paste-ready part began 58–84% of the way in, after facts and forms (my probe).
- Direct reports are not cut, so the harm is reading effort, not loss.

**Where.** `/Users/v/lab/app-template/.claude/agents/shaper.md`.

```diff
--- a/.claude/agents/shaper.md
+++ b/.claude/agents/shaper.md
@@ -38,5 +38,6 @@
 ## Report
 
-For the main session, in English, without the status block the owner's style asks for: the Shape
-as Markdown, ready to paste under the step's heading in `lab.md`, then `Unverified:` what no
-probe showed.
+For the main session, in English, without the status block the owner's style asks for: first the
+Shape as Markdown, ready to paste under the step's heading in `lab.md`, even where the brief asks
+for facts or forms before it; then `Unverified:` what no probe showed; last `Facts:`, a line for
+each probe or search that no row or `Decisions:` line cites.
```

**Cost.** One line. A question that is not about a Shape fits this form badly and belongs to a `researcher`.

**What shows it helped.** The next Shape report opens with `Already there:` and `Decisions:`.

### Considered and rejected

| Candidate | Why not |
|---|---|
| One report order and size cap for every agent, as a rule | It would load in every session. The one word limit that could be compared was exceeded (400 asked, 576 returned). |
| The main session writing long evidence into the ticket's research folder | The harness already keeps it on disk, so no read-only agent has to write. |
| A hard cap inside the schema | A call fails after five failed validations, so a long but correct answer could be lost. |
| A synthesising agent after every fan-out | The one workflow that came back whole did this, but its verdicts were not in what it returned. Picking fields by script is cheaper. |
| Fewer agents at once, or results read one at a time | Results already arrive one at a time. |
| Only the changed rows on a shaper's second delivery | In the largest pair (about 56,000 characters each) only 21% of the second repeated lines of the first; in the other pair, 1%. |
| A stricter rule on when not to spawn | Nothing here compares a spawned task with the same task done in the main session. |

**The main session's own habits (no file).**
- It wrote about 1.69 million characters itself, more than all agents returned to it.
- `lab.md` is 143,449 characters at HEAD. The skill says to read it whole after a compaction. In practice the first 25 file or shell calls after each one returned 3,904–51,307 characters from commands naming it, so reading by section already happens.

**If accepted.** These edit a skill and two agents, so `toolkit-replays-on-the-owners-word` applies: once they land, the owner is asked whether to run the replays.

## 4. What stays unknown, and the experiment

**Unknown.** Whether a shorter, verdict-first return improves the main session's decisions. Everything above measures volume and position, and the Anthropic report found no published measurement of this either.

**Experiment.** Replay one finished handoff instead of a whole workflow. Use `wf_fbaa7d51-a3d`, whose checker for D9 proved a claim false: the report said a call would no longer be refused, and it still is, with TS2558.

- **Without the change:** a fresh agent gets the result as delivered, its first ~8,150 characters and the path to the full file.
- **With the change:** another gets an object built by script from the same journal, in the order of change 1, and the same path.
- **Same task for both:** decide Q1, D9, D15 and D19, and list what goes to the owner. Run each side twice at the same model and effort.
- **Compare:** refuted claims repeated as true; checkers' corrections missed; characters read before deciding; agreement with the decisions recorded in the ticket.

If both sides catch every correction, change 1 saves only reading. If the first side repeats the D9 claim, the order of the return affects correctness.

**Limit.** A fresh agent does not carry the main session's median context of about 249,000 tokens, so this tests the order of a return, not the effect of a full context.

**Unverified**
- All figures come from one session; other sessions were not measured.
- Whether agents would follow the new forms: no agent was run with them.
- My probes match text by line, so reworded repeats count as new. The scripts are `d.py` and `w.py` in `/private/tmp/claude-501/s/766244732130/scratchpad/syn/`; the counts of checkers, headings and coverage prose came from inline commands that were not saved.
