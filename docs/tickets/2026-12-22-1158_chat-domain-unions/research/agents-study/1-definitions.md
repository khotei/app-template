# What the definitions say about a report's shape

An agent's report, as returned (workflow `agents-handoff-study`, six agents `opus`, 790,329
tokens in all, read-only).

**Answer:** The four typed agents already have a report shape, but it is only partly the best form for the main session. Findings and facts are structured. A word limit exists only for `reviewer`, and no file says anything about writing for a reader with a limited context. Agents of no type and a Workflow's agents get no report shape at all.

Paths are relative to `/Users/v/lab/app-template/.claude/`. `SKILL` is `skills/lab/SKILL.md`. I read the definitions, not past reports, so nothing below measures what agents actually return.

## 1. What the spawner must send

| Agent | Brief | Source |
|---|---|---|
| all | "each brief carries what earlier agents settled (the Shape, the decided findings, the declined ones, the owner's words quoted)" | SKILL:14-15 |
| all | "every brief that starts an agent, a workflow's prompt included, carries these limits" (destroy, expose) | rules/workflow/agents.md:53 |
| implementer | "the folder, the step id, its first round's id and which round it is …, the neighbours its Shape names" | SKILL:244-245 |
| shaper | "the goal, the Intent, Knowledge, the step's `Later` lines, Fit's sketch lines … and the paths it concerns" | SKILL:130-132 |
| reviewer | "its pass, the range, its sources, the word limit of 400 and the findings already decided …, and nothing else" | SKILL:328-331 |
| researcher | "the question without the owner's guess and the paths it concerns" | SKILL:233 |
| Outside (`general-purpose`) | "only to invoke the `code-review` skill with `<level> <base>`" | SKILL:361-362 |

Continuing an agent that holds a context by `SendMessage` is preferred to a fresh one (SKILL:16).

## 2. The shape of what comes back

**implementer** (agents/implementer.md)
- :32 "start your report with `BLOCKED:`, then the gap and the options"
- :82 "**Commits:** each hash and subject, `git diff --stat` over them, `git status --short`."
- :83-84 "**Verification:** each command run, with its trimmed output; each Example's test, run red, its failing line quoted"
- :85-88 "**Deviations:** each departure from the Shape, with its reason, and each decision the Shape left, as an `Assumed:` line: the question, the options with the units each touches, your pick, and the line that settled it"
- :89 "**Later:** each item with its `path:line`, or `none`."
- Length: none. "Trimmed" has no number.

**shaper** (agents/shaper.md)
- :40-42 "the Shape as Markdown, ready to paste under the step's heading in `lab.md`, then `Unverified:` what no probe showed."
- :22 "`Already there:` and `Decisions:` first"
- :16 on a revision: "return the whole Shape, revised"
- Length: none.

**reviewer** (agents/reviewer.md)
- :75-77 "One line, at the file's own `path:line` …; skip what `make check` already enforces. A behaviour finding carries its failure … `shown` names the command or test output that showed it, `claimed` means none ran."
- :80-81 give the two line templates.
- Rules pass, :34-36 "read each whole, and name each in the report with its findings, `none`, or `inconclusive` and why"
- Rules pass, :44-45 "Tag each `Assumed:` line, each line you cite quoted … and list them by tag, the `decided` ones last"
- Design pass, :58 "the command and its output in the report"
- Design pass, :60 "at most five changes to the shape, most valuable first"
- Design pass, :68-69 "a heading with its rating, its `path:line`, and a before and an after snippet"
- Length: 400 words (SKILL:329), Design 600 (SKILL:350).

**researcher** (agents/researcher.md)
- :25-28 "**Answer:** one or two sentences." / "**Evidence:** each fact with its source (`path:line`, command and output, URL)." / "**Options:** when relevant, each with its trade-off." / "**Unverified:** what you could not confirm."
- Length: only the Answer has a limit.

**Other spawns**
- A learn step's draft: "only its answer and proof come back, a command or a snippet of at most 20 lines" (SKILL:242-243).
- Outside: "return its findings as they came" (SKILL:363).
- `rules-check` has a report template (skills/rules-check/SKILL.md:88-107), but it "starts no agent" (:12). `review-brief` also "spawns no agent" (skills/review-brief/SKILL.md:11).

## 3. What the main session does with a report

- **Check, implementer:** `make check` green, "`git log` … lists exactly the reported commits", a clean status, "else hand it back" (SKILL:254-257). A hook also refuses a red hand-back unless it starts with `BLOCKED:` (hooks/make-check.sh:2-8).
- **Check, claims:** a claim that something cannot fail: "run it yourself … else relay it as '<agent> claims, not run'" (SKILL:257-261). An Outside finding is "`claimed` until you read the lines it cites" (SKILL:364-365).
- **Decide:** "None is set aside" (SKILL:366), by the ordered list at :370-382.
- **Record:** the Shape goes into `lab.md` (SKILL:150); a researcher's answer becomes "an `[A:ai]` with its sources" (SKILL:235-236).
- **Relay:** "its commits, findings and duration", with `decided` lines "as a count" (SKILL:267-271); each `[D:ai]` as one block and each declined finding with its end (SKILL:387-392).

## 4. Writing for a limited context

Agents are told nothing about it.
- They are told the reader ("For the main session, in English, without the status block"), not its constraint.
- The nearest line addresses the main session: spawn where "the work would fill your context" (SKILL:12).
- The owner's style guide exempts agents: a report to another agent follows "своему brief: его язык и его форма" (`/Users/v/lab/terminal-stack/claude/rules/communication-style.md:3-4`). Its "main thing first" advice therefore does not bind them.

## 5. Gaps

**No stated shape**
1. A Workflow script's agent or a schema: agents.md:5-6 sets only model and effort, and :53 the limits. SKILL:271-272 allows workflows without saying what a script returns or condenses.
2. An agent of no type: only Outside is covered, with no length, order or cap.
3. A checker of another agent's report: a claim check (SKILL:69-71) and a second researcher sent to disprove (SKILL:233-235) have no verdict form such as holds, refuted or undecided.
4. A follow-up by `SendMessage` or a fix pass: no short form. The implementer's four sections apply again, and the shaper resends the whole Shape.

**No length limit:** implementer, shaper, researcher, Outside. `init` holds its sections "to a page" (SKILL:187), but the shaper's definition does not say so.

**What comes first**
- The implementer opens with commits. Deviations, which need a decision, come third.
- The reviewer has no opening verdict or count, and no severity order for Intent, Hunt or Rules findings.

**Where evidence goes:** no agent is told to put long evidence in a file and return its path. `reviewer`, `shaper` and `researcher` have `Edit` and `Write` disallowed. toolkit.md:26-27 says such an agent "has its skill persist its output", so everything passes through the main context. My own harness prompt in this run also forbids report files ("Return findings directly as your final assistant message"); whether every spawn gets that line is unverified.

**Parallel returns:** nothing says to take them one at a time or merge duplicates. A behaviour-changing range of up to ~1,000 lines can return seven reports: Intent, Hunt, up to three Rules, Design, Outside (SKILL:337-365). By the limits that is about 2,600 words plus an uncapped Outside.

**Places that disagree**
- A reviewer's brief holds five things "and nothing else" (SKILL:328-331), and Outside's "only" the skill call (:361). agents.md:53 requires the destroy/expose limits in every brief.
- "Each names the files of its range it did not judge" (SKILL:331-332) is absent from reviewer.md, and the "nothing else" brief leaves it out too.
- "One line" per finding (reviewer.md:75) against a heading and two snippets per Design candidate (:68-69).
- 400 words against naming every rule read and quoting lines for every `Assumed:` tag (:34-45). A pass that hits the limit "runs again on that part" (SKILL:332-333), so a tight limit can add reports.

**More than the main session can use**
- implementer.md:83, "each command run, with its trimmed output": the hook and the main session's own check already cover `make check`. The red test lines are not covered elsewhere.
- reviewer.md:57-58, one `git grep` command and its output per new unit, even when nothing is found.
- reviewer.md:34-36, a line for every clean rule. It proves coverage, but a count plus exceptions would be shorter.
- shaper.md:16, the whole Shape on each revision.
- No line asks for a whole diff from an agent.

## Options

| Option | Gain | Cost |
|---|---|---|
| A. One unscoped rule for every agent's report (verdict first, length, evidence by pointer) | Reaches untyped and Workflow agents if they load project rules, as this run did | Loaded in every session |
| B. Edit each definition's Report section | Fits each role; no load elsewhere | Misses untyped and Workflow agents; may repeat one requirement four times |
| C. A line in `SKILL` on what each brief asks for | Covers every `/lab` spawn | Misses spawns outside the lab |
| D. Long evidence to a scratch file, path returned | Smallest return | Main session must open files to verify; read-only agents would write through Bash; may conflict with the harness line above |

## Unverified

- Actual report lengths, and whether agents keep to the limits.
- Whether shorter or reordered reports would improve the main session's results here; that needs a replay.
- The Anthropic analysis the owner mentions: not looked up.
