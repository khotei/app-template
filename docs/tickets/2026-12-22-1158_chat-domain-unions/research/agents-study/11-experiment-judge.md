# The experiment: the judge

An agent's report, as returned (workflow `own-agents-vs-builtin-study`, six agents `opus`,
989,983 tokens in all, read-only).

Checked at `555b35fc80` in a scratch copy, since removed. I ran unit cases and probes there; no e2e and no `make check`. "Shown" means I ran it, "read" means I read the code or message. In (A), I1, H1 and F1 are one finding, and H1 also contains F2. So (A)'s 16 confirmed rows are **14 distinct findings**.

**1. Findings of (B)**

| (B) | True? | In (A)? |
|---|---|---|
| F1: no case checks whose chat the ask and retry read | Confirmed, shown. Another user's id in both reads: 550 of 550 pass. The same in `ChatContextReader`: 3 failed, 188 passed | I1, H1, F1; its remark on the message is F2 |
| F2: startup error blames the correct toggle | Confirmed, shown. Same text with the settings file of `553660e3b2`, so it predates the range | DS1 |
| F3: roadmap's "L4" points at the wrong lab | Confirmed, read. The line sits under `From spend-limits` (`docs/knowledge/roadmap.md:870`), whose L-numbers are that lab's. Still there at HEAD, line 990 | **New**; Intent and Outside passed this entry as right |
| F4: "only added a round trip" is too strong | Confirmed, read (`run.repository.ts:75-85`); the rollback itself was probed by (A), not by me | H2 |
| F5: stale comment on `activeRunStatuses` | **Refuted** as stale. `docs/knowledge/database.md:102-104` itself treats a count as a read ("the rules it reads by (a count's statuses…)"). (B) called it arguable | New |
| F6: two commits hold two changes each | Plausible. The facts are true, the rule break is a judgement | Not a finding; Rules considered L3.5 and accepted it |
| F7: redundant e2e case | Plausible, read. The read is covered elsewhere, but this is the file's only insert of a completed Run | New; Intent noted only the retitle |

**2. Confirmed findings of (A)**

| (A) | Found by (B)? |
|---|---|
| I1 = H1 = F1, test gap | Yes, F1 |
| F2, L3.10's "3 failed" names no unit | Yes, inside F1 |
| H2, transaction wording | Yes, F4 |
| DS1, toggle setting | Yes, F2, with the same fix |
| F3, F4, F5: message facts without evidence | No |
| F6, doc that restates the name | No |
| DS3, split `RunNotFoundError` | No |
| DS4, two message reads pass their where on | No |
| DS5, dead `status ?? []` in tests | No |
| O1, `observability.md:10` made false for a retry | No, though (B) searched the docs |
| DS6, O2: ticket list and draft rules | No; both lie outside the seven commits |

**3. Counts (distinct findings)**

| | Count | Kind |
|---|---|---|
| Both | 4 | 1 test gap, 2 message facts, 1 misleading startup error |
| (A) alone | 10 | 3 message facts, 3 stale docs or records, 2 design, 1 dead code, 1 comment |
| (B) alone, true | 1, plus 2 plausible | 1 doc; plausible: 1 commit scope, 1 redundant test |
| False positives | (A) 1 (DS2, not rechecked by me); (B) 1 (F5) | design; comment |

(B) found 4 of (A)'s 14, or 4 of the 12 that lie inside the range. I did not re-prove (A)'s ten; their status is (A)'s own second check.

**4. (B)'s method, by its own account**

It called one built-in, `code-review` at high effort, which ended with no report. It spawned no agents because it had no tool for it. It made about 25 tool calls; its token count is not given. It skipped `security-review` and `simplify`. F2 was not fully blind: a later commit's subject had leaked the answer.

**5. What this run shows**

It shows that one agent, working by hand, found the main test gap, the startup error and one true item that ten agents had passed as correct. The ten agents found more small items, mostly wording, docs and leftovers. L3.13 acted on seven of their ten.

It does not show:
- **Whether Claude choosing its own agents works better.** (B) had no agents, and its only built-in failed.
- **Which review catches defects.** (A) reported no bug. The nearest thing to one is DS1/F2, which both found; (A) called it design, (B) a bug, and L3.17 later landed it as a fix.
- **How stable either result is.** Each review ran once, and I knew which report was which.

**An experiment that would measure defects**
- Seed faults in copies of real ranges, keeping only faults that pass the types, lint and tests: a lost guard, a wrong owner, a swapped order, a swallowed error, a retry that doubles a write.
- Hide later history. Give (B) working agents and skills.
- Add a third arm: one reviewer plus one checker.
- Record tokens. Have a judge score unlabelled reports against the fault list.

**Size**
- Five faults prove nothing: even 5 against 0 gives p = 0.06 (exact paired test).
- Telling 80% recall from 50% needs about 40 distinct faults (my estimate: paired test, 80% power, 40% caught by one side only and 10% by the other).
- That means 8 to 10 ranges with 4 or 5 faults each, 2 or 3 clean ranges for false alarms, and each review run about three times.
- At 1.5M tokens a run, (A)'s arm alone costs roughly 45 to 60M tokens. A pilot of 10 to 12 faults can reveal only a very large gap.
