# What one session's transcripts measure

An agent's report, as returned (workflow `agents-handoff-study`, six agents `opus`, 790,329
tokens in all, read-only).

**Answer:** In this session the agents did not return their results in the best form for the main session. Workflow reports arrived at a median of 12,000 characters, and the harness cut 33 of 34 workflow deliveries to about 8,150 characters. In 22 of the 29 workflows with a checker, the checker's first verdict was past that cut, so the main session fetched it by script. Results never arrived two at a time; the volume came from long reports, second reads and the main session's own scripts and records.

**Method.** Scripts are in `/private/tmp/claude-501/s/766244732130/scratchpad/m/`, named in brackets. Sizes are characters. This research workflow (4 agents) is excluded.

### 1. Agents and sizes
[`agents.py`, `briefs.py`, `notif2.py`] 197 agents: 182 in 34 workflows, 14 spawned directly, 1 nested with no brief on file.

| Kind | n | Brief median / p90 / max | Result median / p90 / max |
|---|---|---|---|
| Workflow, schema | 135 | 8,005 / 25,329 / 43,062 | 12,490 / 30,980 / 43,671 |
| Workflow, text | 47 | 52,855 / 109,169 / 210,809 | 12,039 / 29,672 / 45,357 |
| Direct | 14 | 6,753 / 10,503 / 12,375 | 5,551 / 24,338 / 56,056 (35 deliveries) |

- Workflow briefs include the text passed on from earlier agents. The 54 checkers' briefs have a median of 24,758.
- Direct deliveries: the two implementers' 22 had a median of 4,450; the other 13 had 18,798.
- **Ten largest results:** "Shape the generic repositories" 54,645 and 54,294 (one shaper, two deliveries); `design` (`wf_029e65eb`) 45,357; `draft:rule-lines` 44,132; `ground:rules-it-rewrites` 43,671; `find:chat` 39,708; `inventory:application` 39,429; `find:chat-flows` 36,429; `inventory:runtime-scripts` 35,677; `review:rules-form` 35,615.
- **Largest briefs:** `refute:survey` 210,809; `revise` (`wf_39ff83e0`) 175,550; `design` (`wf_78064b9a`) 119,524.

### 2. What reached the main context
[`qc.py`, `reads.py`, `tot.py`, `pos.py`, `map.py`]
- **Direct agents:** 35 deliveries, none cut, 384,721 in total.
- **Workflows:** 33 of 34 cut. 275,915 arrived and 1,700,770 were cut ("truncated N chars, full result in …"). The uncut one returned 6,833 from agents that had produced 177,931.
- **The cut keeps the start of the JSON.** Scripts usually put the draft first and the refutation last.
- **Second reads:** for 32 of 34 workflows the main session then ran a script over the journal or output file: 52 calls, 466,868 characters. 32 calls printed over 5,000 and 22 over 10,000, so mostly long text (findings, reasons, refutations). 18 printed under 3,000 (names, counts, progress).
- A few scripts first overflowed the tool's own output limit. Two such overflow files were read back whole (64,282 and 40,311).

### 3. Several at once
[`ctx2.py`]
- All 82 notifications (34 workflow, 35 agent, 13 background command) arrived singly, each followed by a main-session message before the next.
- The largest were single shaper reports: 56,773, 56,560, 25,679, 25,056 and 21,096.
- A workflow does bundle its agents. The largest bundles were 252,093, 142,687 and 135,316 before the cut.

### 4. Corrections by a second agent
[`verd.py`, `exs.py`]
- 29 of 34 workflows had a checker.
- **Per finding, 199 verdicts:** 127 confirmed, 43 confirmed but smaller, 21 refuted, 7 duplicate or already known/decided, 1 not verified.
- **Whole reports, 9 structured checks:** 8 `holds-with-corrections`, 1 `cause-and-fix-hold`. Eight of the nine carry a `corrections` list, 64 items in all. The free-text refutations are not counted.

Examples:
- `check:D9`: the report said an option loses the refusal of `getOne<'completed'>(key)`. False: the call is still refused, with error TS2558.
- `check:C`: the report's "shipped client chunk", 1,649,730 characters, was not the shipped one; that is 464.57 kB. The conclusion stood.
- `refute:survey`: five of the survey's verdicts were "wrong in a way that matters"; three "clearer" rewrites dropped a strict rule.

### 5. Compactions
[`compact.py`, `pos.py`, `map.py`]
- 8, all automatic, from 366,587–383,899 tokens down to 50,051–74,564. Summaries were 25,263–32,504 characters.
- **Files:** within 25 file or shell calls of each compaction, the main session reopened 2 to 11 files it had already opened. `lab.md` was among them all 8 times.
- **Journals:** three were opened on both sides of a compaction. For `wf_d0f19aeb` this continued an unfinished read; for `wf_48041239` and `wf_9d4f114e` it was partly progress checks.

### 6. Headline against evidence, ten largest free-text reports
[`ten.py`; my estimate from section titles and sizes]
- About 12% is headline (opening answer, decisions or questions for the owner, unverified); the range is 2–20%.
- Code blocks reach 61% (32–61% in the four largest) and tables 38%.
- Most open with a summary, but questions and "Unverified" come last, where a cut removes them.

### 7. Where the context went
[`ctx.py`, `ctx2.py`, `last.py`]
- **In from agents:** about 747,000 in notifications plus about 613,000 in reads of agent output files (including a few small background logs).
- **In from other shell output:** 1,056,274, of which about 468,000 came from commands touching the ticket's records.
- **Out, written by the main session:** 554,829 of Workflow scripts, 543,398 of shell commands, 419,915 of messages, 171,180 of `SendMessage`.
- Median context per model call was 249,137 tokens.
- **Limits on size are rare:** a pattern search found one in 16 of 197 briefs, and a word limit of 200 or more in 2. The one that could be compared was exceeded (400 asked, 576 returned).

**Options the numbers allow**
- **Verdict, corrections and questions first in the workflow's returned object, full reports left in files.** Fits the 8,150 cut; evidence then costs a deliberate read.
- **A size limit in each agent's return format.** Cheap, but the only comparable limit was exceeded, so the script may have to enforce it.
- **A last agent that distils.** `wf_39ff83e0` came back whole this way; it costs one more agent, and its verdicts were not in what it returned.

**Unverified**
- Whether shorter returns would improve the main session's decisions: this measures volume, not quality.
- Verdict positions are approximate, computed on re-serialised JSON.
- Re-reads are matched by file name in commands, so some may be writes.
