**Answer:** The old cycle had five phases, each run as a skill in the main session: `/ticket-feature` → `/ticket-architecture` → `/ticket-plan` → `/ticket-implement` (one `implementer` per step plus reviewer passes) → `/ticket-verify` (`verifier` agents plus a final review). The owner approved the output of every phase. It was removed in squash 8172aa869c (PR #39, 2026-11-22). The evidence against it is mostly real and reproducible: the observability hand-off was thrown away, plans in stages never ran, verifications were rerun up to three times and two tickets merged on a failing run. Three things do not hold up as stated:
- **The 2.6 : 1 ratio** has no recorded source, and I could not reproduce it. My counts give 0.6–2.0.
- **"About half thrown away"** comes only from the owner's words in memory.
- **The "~4,700 lines"** of the observability branch does not match the branch: I count 2,969 inserted lines.

Only two things in the old cycle caught problems nothing else did: the verifier (two catches) and the per-step Spec review. The repo did run a cross-audit once, in the design audit of 2026-11-17. It worked, but it cost about 4.2M tokens.

## Evidence

### 1. What the cycle was

Read at the removal commit's parent with `git show 8172aa869c^:<path>`. The deletions are listed by `git log --all --diff-filter=D` under 8172aa869c: `verifier.md`, `lab-review`, the five `ticket-*` skills and their files. Inside PR #39 the removal was commit `67b5b3ead2` ("L2.4 Drop the five-phase cycle"), and the decision record was `aa4d1608e2`, both on GitHub.

| Phase | Who wrote what (model) | Audit that followed | What the owner was asked |
|---|---|---|---|
| 1. `/ticket-feature` | Main session grilled the owner (`grilling`, `domain-modeling`); `researcher` on opus high for facts. Wrote `feature.md`: problem, goal, scope, EARS `R…`, one acceptance check per R, `Later`, open questions; plus glossary entries. A bug started from a red command (`ticket-feature/SKILL.md:35-47`). | none | every grilling round; confirm the whole `feature.md` (`:55-56`) |
| 2. `/ticket-architecture` | Main session (`codebase-design`, `grilling`), `researcher` on opus high, an experiment where behaviour mattered. Wrote `architecture.md`: Seams, Decisions `D…` (why, cost, reversal, rejected option), Direction, Assumptions `A…` (each with the stage that checks it), Risks (`:25-44`). | none | approve the Seams and Decisions; read the Direction (`:45-46`) |
| 3. `/ticket-plan` | Main session cut the skeleton into stages of three steps; `stage.md` per stage. A `researcher` on opus high checked facts; a second probed behaviour. Each step had Delivers, Goal, Files, Introduces, Size (≤~400 lines), Test first, Verify and Model (`stage.md:20-67`). | One `researcher` on opus high with five lists: Exists, Conforms, Red (run on a clone with the break planted), Shape, Coverage. Guard probes on sonnet medium (`stage.md:71-99`). Then a triage question round (`:100-108`). | approve skeleton plus stage 1 in one go; one question round per later stage |
| 4. `/ticket-implement` | `implementer` per step (opus medium for moves, opus high for behaviour), test-first through `tdd`, a `make check` Stop hook, a commit per round (`ticket-implement/SKILL.md:32-39`). | Standards (sonnet medium) and Spec (opus medium) on every step. Hunt (opus high) on guards, transactions, fakes, concurrency or errors. Design (opus high) and `simplify` on steps that add an interface. A `researcher` per `claimed` bug. At a stage's last step: simplify, Standards and Design over the whole stage (`:46-113`, `:144-181`). | Once per session: close steps without asking? Per step: close, feedback, reject or stop (`:114-135`). `loop` skipped that question (`:183-204`). |
| 5. `/ticket-verify` | One `verifier` per group of requirements (opus high, may not read `plan.md`), plus Standards (sonnet medium) and Spec (opus high) over the whole branch. Main session wrote `verification.md`: verdict, review ledger, Lessons (`ticket-verify/SKILL.md:13-46`; `verifier.md:18-31`). | none after it | apply the lessons and simplifications; decide each open `Later` item; open the PR (`:47-54`) |

- **The guide of the time:** `sdd.md` at that commit, `:7-26` (flow diagram) and `:184-190` (skill table).
- **Cycle sizes by change type:** `sdd.md:35-43`. A bug skipped architecture; a direct task had no ticket.

### 2. The evidence behind each claim

**"Days of rework, about half thrown away"**
- **Source:** the owner's words of 2026-11-07, during sdd-stages step S7. They are recorded only in the memory file `<claude-project>/memory/intent-driven-pairing.md`: "they reread everything, throw away about half". Quoted: «мы днями пишем по SDD-Flow, потом … ещё дни тратим, чтобы всё отрефакторить … должно занимать полдня».
- **No count backs the "half".** The first commit to state it is 0ec297ed8c (PR #27): "SDD hands the agent a whole plan up front, and the shape it builds often needs days of rework".
- **The concrete case, `feat/observability`** (tip `b95572c348`, still in the object store):
  - It ran 2026-11-06 15:08 → 11-07 09:01, 51 commits, as an overnight loop.
  - 14 of its 15 steps were done (`plan.md:9-23` at that tip).
  - It added 1,586 lines of ticket prose: feature 196, architecture 326, plan 1,064.
  - Its code was +1,046 / −100 lines (`git diff --shortstat a67dcd705f b95572c348 -- . ':!docs' ':!*.md' ':!bun.lock'`).
- **What replaced it:** the branch was discarded and restarted as the telemetry-minimal lab, merged as 8d99271506. That lab's code is +207 / −30 under the same kind of filter.
- **The "~4,700 lines" in `sdd.md:66` is not reproduced.** The branch's net insertions are 2,969. Summing per-commit churn gives 6,766 insertions.

**"Ticket prose outweighed the code 2.6 : 1"**
- It was first written in aa4d1608e2 with no method stated, and I could not reproduce it.
- Over the 13 squashes of feature and refactor tickets: prose 20,078 lines. Production code without tests is 13,221 lines (ratio 1.5); code with tests is 32,786 lines (ratio 0.6).
- Adding the toolkit tickets and counting net code: 27,698 / 13,982 = 2.0.
- Per ticket it ranges from 0.33 (architecture-audit #13) to 5.7 (attachment-model-rules).

**"Verifications failed on prose, reran up to three times, two tickets merged on a failing run"**
- Five tickets ran verification three times: monorepo-setup, modular-monolith, lean-instructions, toolkit-quality and client-publishing (`grep "^## " docs/tickets/*/verification.md`).
- **lean-instructions** ended with run 3 failing (`verification.md:284-286`). R2 failed on doc restatements (`decisions.md:664`, `sdd.md:35`), and R3 was "not verifiable" because its acceptance lived in `plan.md`. It merged as PR #16.
- **toolkit-quality** ended with run 3 failing (`verification.md:347-349`), with "Accepted by the user", and merged as PR #18 (da59b81b29).
- monorepo-setup also ended "fail (one partial)" (`:216`).

**"Plans in stages never ran on a real ticket"**
- Confirmed. `grep -l "^### Stage" docs/tickets/*/plan.md` finds only `sdd-stages/sample/plan.md`.
- `git log --all --grep='(PLAN) Prepare stage'` finds nothing.

**Acceptance rates of review findings**
- Ledgers of the three last tickets: client-publishing Spec 10/13 (`verification.md:270`), toolkit-quality 42/55 (`:402`), sdd-stages 33/35 (`:65`). That is 76–94%, which matches the record.
- Fates in every `plan.md`, counted by `grep "^\s*- <Pass> — accepted|rejected"`:

| Pass | Accepted | Rejected | Total |
|---|---|---|---|
| Standards | 50 | 42 | 100 |
| Spec | 80 | 18 | 108 |
| Design | 10 | 10 | 22 |
| hunt | 7 | 4 | 15 |
| simplify | 2 | 2 | 4 |

**Catches nothing else made**
- **The verifier:** modular-monolith run 2 (`verification.md:150`, `:162`) found two things every step review had passed:
  - a wire body changed from `{ _tag, id }` to `{ _tag, ids }` with no requirement asking, plus a race returning 500 with its assertion widened to hide it;
  - R13 partial: an import from the kernel got past the guard through the `packages/` manifest.
  - These are the "two recorded catches" in `decisions.md:3171-3175`.
- **Per-step Spec:** the highest acceptance rate of any pass, shown above.
- **verification.md Lessons:** 34 of the 50 lessons with an `Applied:` line say "yes".
- **Plan check (Exists, Red, Shape):** I found no recorded catch.

### 3. The cross-audit: yes, once, in the design audit of 2026-11-17

Source: the private artifact claude.ai/artifact/WJkD7rXKsH7caQ71p1qUS2. I read it via Artifact read; a copy is saved at `<claude-project>/c75a9482-751d-46b7-8f41-d0d1f1ab4327/tool-results/artifact-ed534b2e-1794943713-6a06.html`, chapters 11 and 14.

```
13 blind audits ──100 findings──▶ 16 verifications by code area ──▶ 94 changes, 37 questions
first round: 11 topics × 14 candidates ──106 amendments, 39 new findings──▶
second round: topics answer each other ──170 answers, 25 new findings──▶ merged knowledge
```

**What it produced**
- 13 conclusions that two or more audits reached separately.
- 19 disputes settled (9 by a run, 5 by a primary source, 5 by taking the smaller change); 6 left open.
- 64 new findings.
- The topics withdrew or changed 53 of their own first-round items.
- Example: seven topics' argument that the test fake "breaks Liskov" was refuted by the 1994 precondition rule. The conclusion (move the suites to Postgres) stayed, on another basis.

**What it cost**

| Stage | Agents | Time | Tokens |
|---|---|---|---|
| First round | 11 | 13:07–13:39 | 1,558,657 |
| Second round, plus the SOLID verification | 14 | 13:55–14:26 | 1,720,610 |
| Merged knowledge and the book's plan | 5 | 14:30–16:06 | 937,841 |

- The whole day: 216 agent runs, 29.7M tokens.
- **Planning before the cross-audit failed:** 8 planners started at 12:24 burned 1,115,686 tokens and were stopped by the owner. That stop became `memory/cross-audit-before-planning.md`.
- The result was applied as unit commits in PR #39 (2026-11-18 to 11-22), not through the ticket cycle.
- The architecture-audit ticket (`2026-10-27-1433_architecture-audit`) was an ordinary five-phase ticket with no cross-audit.

### 4. Three tickets of different size

The branch commits came from the GitHub PR heads, fetched into the scratch clone `<scratchpad>/prs.git`. Scripts `reqs.py`, `steps.py` and `stepsim.py` sit beside it.

| Ticket (PR, span) | feature / arch / plan: lines at plan time → final | Code in the squash | Requirements after architecture | Plan steps |
|---|---|---|---|---|
| chat-core (#2, 10-17 → 10-20, 52 commits) | 318→358 / 458→899 / 469→1693 | prod +3,021; with tests +7,574 | 38 → 38; 21 reworded, 14 by more than 20% (R26, R27, R29 near-rewrites at similarity 0.28–0.29) | 17 → 22: S8 and S12 split, S10b, S18, S19 added; 14 of 15 kept steps under 0.5 text similarity |
| postgres-drizzle (#8, 10-22 → 10-27) | 290→298 / 497→665 / 536→993 | prod +3,347 | 22 → 22; 10 changed, 5 substantively (R2 at 0.25, R16 at 0.19) | 13 → 13; 5 rewritten under 0.5. The same PR also carried the whole architecture-audit ticket (feature, architecture, a 1,401-line plan). |
| modular-monolith (#15, 10-31 → 11-03, 71 commits) | 258→299 / 697→930 / 773→2084 | prod +2,747; prose +6,639 in the squash (lean-instructions included) | 18 at architecture → 21; 14 rewritten under 0.8 similarity between architecture and the plan itself | 23 → 43: S24–S43 appended; 30 commits touched `plan.md` |

Similarity is rough: step sections also gather review findings over time.

### 5. Which artefacts were actually read later

**Read during the cycle**
- `plan.md` step, `R…` and `D…`, Seams and Contracts were read by the implementer (`implementer.md` at that commit) and by the Spec reviewer.
- `feature.md` acceptance, Contracts and Seams were read by the verifier.
- `plan.md` Findings were read only by `/ticket-verify` to sum the ledger.
- `verification.md` Lessons drove toolkit changes (34 of 50 applied).

**Read after the ticket closed**
- Live links from `docs/knowledge` and `.claude` to the old artefacts: 18 to a `feature.md` (roadmap Done rows and 3 decision sources), 2 to a `plan.md`, 1 to a `verification.md`, 1 to an `architecture.md` (`docs/knowledge/architecture.md:9`). I counted these with grep.
- `decisions.md:16` keeps the older `architecture.md › Decisions` in force.
- No commit on `main` since 2026-11-22 names an old `architecture.md`, `plan.md` or `verification.md`.

**Written and not consulted that I could find**
- the Direction and Assumptions sections of `architecture.md`;
- the stage designs;
- most of the bulk of `plan.md`, which grew 2–3× during implementation, as the table in section 4 shows.

## Options for the "development team" harness

| Option | What it adds | Cost |
|---|---|---|
| A. Bring back the business → architect → plan documents as separate phases | the shape the owner sketched | Same failure mode as before: requirements reworded after architecture (14 of 21, 14 of 38) and plans regrown 2–3×. The owner already rejected one hand-off. |
| B. Keep the lab's Intent → Shape; add a cross-audit stage before the Shape of a large step | the one method here with recorded unique value: 64 new findings, 19 disputes settled | Roughly 3–4M tokens per run at design-audit scale. Planning must not start before the cross-audit ends: that mistake cost 1.1M tokens. |
| C. Bring back one `verifier` at a macro's close, against an Examples list rather than EARS | its two unique catches | Earlier verifiers failed on prose and reran up to three times. The record's revisit condition (`decisions.md:3193-3198`) already covers this. |
| D. Keep per-range Spec/Intent review | the highest acceptance rate, 76–94% | Already in place. |

## Unverified

- The method behind "2.6 : 1" and "~4,700 lines"; neither is reproduced.
- Owner-time cost of each phase: no recorded timings, apart from the toolkit-quality verifier run times.
- Whether any plan-check researcher catch was ever recorded: I did not search the `plan.md` "Exists/Red" outputs in full.
- PR commit lists beyond #2, #8 and #15 were not fetched.