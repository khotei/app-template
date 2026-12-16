**Answer:** The lab already covers most of stages B and D, but only one step at a time. B is the learn steps, `research` (with a second researcher sent to disprove the first), and the Shape (`Already there:`, `Decisions:`, a neighbour per row), reviewed on the draft by the Rules and Design passes. D is the Map plus the Shape of the next step only, which matches the owner's "only the next step planned in detail". Stage A has no agent: the Intent is the owner's 3–6 lines, and a roadmap entry can seed it. Stage C does not exist before code; the only audit of Intent, Map and Knowledge together is `review all`, after all the code. In all three real labs, most decisions about the whole lab came after the start, and many reversed earlier ones (alchemy-move reversed 12 of its 19 on day 3). The four stages conflict with decision "One flow, sized at intake" and with rails 6 and 8. The repo already breaks its own "no research notes file in the repo" line.

**Evidence**

**1. What exists now, per stage**

- **A (feature, context, requirements):**
  - The Intent and No-gos are the owner's: "The owner writes the Intent and each `[D]`… you never rewrite an owner's line" (`.claude/skills/lab/SKILL.md:131-132`). The template asks for "The owner's, 3–6 lines… what becomes visible to a user or an operator" (`docs/tickets/_template/lab.md:7-10`).
  - `init`: "A roadmap entry of the slug seeds the Intent: a `researcher` re-checks its dated facts… ask for the Intent and its `No-gos:`" (`SKILL.md:146-148`).
  - The closest thing to a stage-A artifact today is a roadmap entry. Entry 34 has Goal, Scope, Out of scope and "The fact that shapes it" (`docs/knowledge/roadmap.md:409-440`).
  - Examples are per build step, not per lab: Given/When/Then from the `shaper`, plus `[N:ai] Assumed:` lines (`SKILL.md:155-158`).
  - Each Map row has a visible check (`_template/lab.md:16-19`).
- **B (architecture, modules, edge cases):**
  - The Map is "the only place for a step's status" (`SKILL.md:133`).
  - A `learn` step is chosen when the signature cannot be written yet (`SKILL.md:149-150`). Its draft lives in its own worktree (`:174-178`).
  - `research`, with a second researcher at a key fork (`SKILL.md:166-170`).
  - The Shape: its `Already there:` and `Decisions:` lines head it, every row names a neighbour, and a `first of its kind` row goes to the owner (`SKILL.md:108-126`, `:156-158`, `:171-174`).
  - stops.md questions 2, 3 and 7 (`.claude/skills/lab/stops.md:10-25`).
  - Edge cases are only collected as they come up: `Later` is "whoever notices one writes it there at once" (`SKILL.md:66-68`).
- **C (joint audit):**
  - Rules and Design passes on a draft Shape (`SKILL.md:122-126`) — one step only.
  - A second researcher tries to disprove the first (`SKILL.md:167-169`) — one question only.
  - At a step's close, the next Map row is re-read against the code just written (`SKILL.md:201-202`).
  - The Intent pass of `review all` reads "the Intent, the Map and Knowledge" (`SKILL.md:228-229`) — after the code.
  - Trade-offs appear only as per-finding `[D:ai]` blocks (`SKILL.md:250-256`, `:262-263`).
- **D (plan, audit) and build:**
  - Plan depth: "a large feature is planned only as far as its Map and the Shape of the step at hand" (`docs/knowledge/decisions.md:3182-3183`).
  - Before `run`, the owner is told what the step will produce (`SKILL.md:185-186`). A step stays under ~400 lines (`:44-45`).
  - Build: rails 4–5 and the `implementer`.
  - Review: Intent, Hunt, Rules (three reviewers) and Design (`SKILL.md:222-245`), then decide (`:246-261`) and close (`:199-212`).
  - Passes: minimal → right → hard (`SKILL.md:62-70`).

**2. What is missing**

- **A:**
  - No agent researches users, operators or business context.
  - There is no requirements list: "no EARS requirements" (`decisions.md:3182`).
  - Nobody reviews the Intent itself. The Intent pass judges the diff against the Intent.
  - The roadmap's "fact that shapes it" does not carry into the Intent. Compare `roadmap.md:436-440` with spend-limits `lab.md:10-16`.
- **B:**
  - There is no architecture across steps beyond the Map. The `shaper` drafts "the Shape of one lab step" (`.claude/agents/shaper.md:4`).
  - Steps see each other only ad hoc: spend-limits L6's "Overlap with L7" (`spend-limits/lab.md:202-208`).
  - ddd-structure kept its cross-step plan outside the repo: "drafted in the session's `structure-rules-draft.md`" (`ddd-structure/lab.md:40-41`).
  - There is no edge-case or risk inventory at the start.
- **C:**
  - Nothing audits the Intent and the Map together before code.
  - There is no picture of the full implementation: only minimal now, the rest as `Later`, and a hard pass only on the owner's pick (`SKILL.md:62-70`).
  - There is no business-side reviewer and no risk list.
- **D:** the per-step audit exists. Nothing audits the Map as a whole plan.

**3. How the three labs handled it**

Lab-level decisions per lab, and when each was taken:

| Lab | Before or at start | Added later | Reversed later |
|---|---|---|---|
| spend-limits | 13 `[D]`, 2026-12-13, "in the session… before this lab" | 9: 2 on 12-14, 1 on 12-15, 6 on 12-16 | 7 of the 9 later ones say "replacing" an earlier line |
| alchemy-move | 7 on 11-29, before the lab (in `brief.md`) | 12 during L1–L2 (11-29/30) | 12 of the 19 on 12-01 (day 3); 3 more reversals in Notes on 12-03/04 |
| ddd-structure | 6 at L0.1 (12-15 14:40) | 15 during L3–L9, all on 12-15 | at least 4 lines of the L0.1 Intent or Map reversed |

- **spend-limits** (sources: `docs/tickets/2026-12-13-1450_spend-limits/lab.md:364-451` and git history):
  - **Where context lived:**
    - The Intent was seeded from roadmap 34 (`lab.md:7`).
    - Technical research ran before the lab, "by agents on Opus, each report checked by a second agent". It sat in L1's Notes, now only in git (`git show 6e9b272934:…/lab.md`).
    - A research file was written into the ticket folder (`research-active-runs-limit.md`, L0.17, 12-16).
    - Abuse research went to `docs/research/anonymous-chat-abuse-guards.md` (L0.22).
  - **Map:** 6 rows at L0.1, 7 now. Two price steps were inserted (L1.25, L0.15), the budget moved L4 → L7, and GET /usage moved L5 → L6.
  - **Found late:**
    - Metering scope: L1.44 (OWNER) "Meter only where limits apply" (12-14), followed by the recut L1.45–L1.57 (14 rounds; `git diff --shortstat deaf9a1408^ 2d86831fd6` → 41 files, +1136/−638).
    - Module boundaries, an architecture decision made inside a metering step: L1.58–L1.91, 34 rounds (`git diff --shortstat bbcce41020^ 417796d0dc` → 156 files, +2634/−1987). This then spawned the whole ddd-structure lab (Base `ab3ce199fc`; `ddd-structure/lab.md:3`) and three non-lab refactor commits.
    - Size of L1: 91 rounds (34 OWNER, 39 REVIEW), 162 files, +4528/−1874.
    - Active-runs slots: decided on 12-13, reversed on 12-16 ("I think slot is a bad logic"). It cost no code ("the slot claim went before any code", `lab.md:104-105`), but it took a research of four sweeps.
    - Service daily budget: in the Intent; cut to the roadmap at L0.18 (12:36), back as L7 at L0.20 (14:13).
    - Identity rotation: found on 12-16 at L0.22 ("POST /identity gave a new user with a fresh limit", commit a4605a1c98). Roadmap 34 already said it: "While a user is free to create, an allowance per user bounds nothing" (`roadmap.md:436-440`). Roadmap 34 also asked "Asks sent together cannot pass a budget together" (`roadmap.md:421-423`); the lab accepted the overshoot and moved it to roadmap 39.
- **alchemy-move** (sources: `docs/tickets/2026-11-29-1013_alchemy-move/`):
  - **Where context lived:** a pre-lab `brief.md` (153 lines; "six workflows, about 70 agents", `brief.md:4-6`) and `research/` (design-guides, practices, scripts-workspace, upstream). Knowledge `lab.md:2416-2484` holds 19 lines: 7 settled on 11-29 before the lab, 12 during L1–L2.
  - **Map:** 7 rows at L0.1, 10 at the end. L6 (scripts), L7 (runtime layout) and L8 (web on effect/ui) were added on 12-02.
  - **The big reversal:** on 12-01 (day 3), L5 "replaces mode 2, ECS on Bun and the host processes" (`lab.md:26`) and reverses 12 of the 19 Knowledge lines (`lab.md:466-473`). Removed: HostProcess, `APP_COMPUTE`, the telemetry layers, mode 2 (`lab.md:182-183`). L2's 38 rounds and part of L4's 21 rested on those lines. L5 itself took 76 rounds.
  - **Later reversals:** the api moved from `WebFunction` to `Function` (12-03, `lab.md:1939-1947`), preview was removed (`:3345`), minimal dev (12-04, `:2211`).
  - **L8:** 249 rounds (79 OWNER, 128 REVIEW).
  - **Stale at merge:** Knowledge still says "Hosting v1 is `AWS.ECS.Service`" (`lab.md:2421`). The Map still shows L5 in progress, L7 todo, L8 in progress and L9 todo (`lab.md:26-30`), while `roadmap.md:65` says done, PR #97.
- **ddd-structure** (`docs/tickets/2026-12-15-1439_ddd-structure/lab.md`):
  - **Where context lived:** the Intent is the owner's quotes, and one quote was appended later (`lab.md:20-21`). Knowledge went from 6 lines at L0.1 to 21 at close (counted with `grep -c '^- '` at each step's close commit). Map: 6 rows → 9.
  - **Reversed lines of the L0.1 Intent or Map:**
    - "nothing outside core imports it" → L6.3 and L6.6 (OWNER) "Depend toward stability, held by review".
    - "the allowance in `domain/`" → L7: "never in `domain/`" (`lab.md:196-197`).
    - "remove facade naming" → L7.3 (OWNER) `services/facade/` folder.
    - `apps/api/http-api` → L0.2, then `apps/rest-api` in L9.
  - **L9:** "98 files, +1145/−1003, past rail 5's limit as the owner's decisions grew it round by round" (`lab.md:163-164`).

**4. Which agents could carry the roles**

- **`researcher` (business or technical question):** scoped to "a concrete question about the codebase, a library or a tool" (`.claude/agents/researcher.md:4-5`). Its source order is repo, `repos/`, package, official docs, experiment (`:16-17`). Web tools are not disallowed (`:8` lists only Edit, Write, NotebookEdit, Agent), and spend-limits used it for vendor pricing and other teams' practice. A business role would need:
  - named sources: the roadmap entry, the glossary, competitors' or vendors' products, the user and operator view;
  - an output of requirements, constraints and no-gos instead of a single answer.
- **`shaper` (architect or team lead):** could carry it, but it is scoped to one step (`shaper.md:4`, `:16-21`). It would need a lab-level output format: modules and seams across steps, wire and data contracts, step order, risks, and minimal vs full.
- **`reviewer` (the audits):** judges "a committed range or a draft Shape" (`reviewer.md:3-5`, `:12-16`). The Intent pass judges a diff against the intent (`:20-25`), never the intent itself. The Design pass gives at most five changes to a shape (`:47-57`). Missing: a pass over Intent + Map (+ architecture) with no range, a business-side pass, and an output for trade-offs and risks.
- **Persisting output:** every agent but the `implementer` cannot edit, and "an agent that cannot edit has its skill persist its output" (`.claude/rules/workflow/toolkit.md` › `tool-limits-on-the-agent`). So the main session would write each stage's artifact.
- **Model:** "Research whose answer settles a design: `opus high`"; "A Shape across modules: `opus high`" (toolkit.md › `agent-model-fits-the-task`). The researcher and reviewer frontmatter default to `medium`.

**5. Conflicts**

- **No plan beyond the Map:**
  - `decisions.md:3182-3184` (Cost of "One flow"): "no EARS requirements, no `architecture.md` and no `verification.md`: a large feature is planned only as far as its Map and the Shape of the step at hand."
  - `decisions.md:3169-3170` (Rejected): "Plans in stages: never run."
  - Why (`decisions.md:3158-3162`): a full hand-off cost days of rework, about half thrown away; "ticket prose outweighed the code 2.6 : 1"; verifications failed on prose.
  - The old artifacts still sit in 18 old ticket folders (`find docs/tickets -name feature.md | wc -l` → 18; `architecture.md` → 17).
- **The Intent is the owner's:** `SKILL.md:16-18` ("The owner leads: the intent, the shape, the decisions"), `SKILL.md:131-132`, `_template/lab.md:7-8`. Stage A has analysts write the feature.
- **At most three questions:** `SKILL.md:158-161`. Why (`sdd.md:57`): the lambda lab's ten `[Q:ai]` lines; Spec Kit's 2,577 lines of Markdown and 3.5 hours of review for 689 lines of code.
- **Decisions and starts belong to the owner:** rail 6, "Facts are yours, decisions the owner's" (`SKILL.md:50`), and rail 8, "Each move starts on it; a PR and a merge wait for it" (`SKILL.md:58`). These contradict the owner's same-day ask that the agent decide and audit itself.
- **One branch per change:**
  - `.claude/CLAUDE.md:31-32`: "A change is one branch `<type>/<slug>`… squash-merged PR"; also `sdd.md:104-106` and `decisions.md:3125-3126` ("main… takes the ticket as one squash").
  - `review all` runs over the branch (`SKILL.md:220-221`).
  - These contradict "each lab step its own branch and PR".
- **No research file in the repo:** `sdd.md:130-131`: "a `research` notes file is never written into the repo, the `researcher` answers in its report" (an override of a plugin's default). Practice already breaks it: `docs/research/` holds 3 files, plus `spend-limits/research-active-runs-limit.md` and `alchemy-move/research/` with `brief.md`.
- **Agent cost:** `SKILL.md:11-14` spawns an agent only where author and checker must differ or the work would fill the context. Why (`sdd.md:39-42`): agents spend about 15× a chat's tokens. Teams per stage multiply spawns.
- **Rail 2 vs "full implementation":** "No timeout, cap, retry or guard that the intent or a `Later` item the owner picked does not name" (`SKILL.md:25-27`). Writing down a full picture is allowed, as `Later`; building it is not, unless the owner picks it.
- **One home per fact:** `.claude/rules/workflow/claude-md.md` › `one-author-per-fact`: "One change's intent, steps and decisions" live in its `lab.md`. Separate stage files would be a second home.
- **When to reopen:** `decisions.md:3193-3198` (Revisit when): a macro lab's owner rework or stops exceed those of the SDD tickets before it. The counts above are evidence for that question.
- **How a change to the skill lands:** toolkit.md › `lesson-changes-a-rule` (a line it adds names the line it replaces) and › `toolkit-change-gated-by-make-check` (`make check` must pass, then ask the owner about the replays).

**Options**

- **A. Stages as L0 rounds inside `lab.md`.** Add sections such as Context/Requirements and Architecture, written by a `researcher` with a business brief and a lab-level `shaper` run, audited by `reviewer` passes on a draft. This keeps one home per fact and the step loop. It reverses the "no requirements, no architecture" cost of `decisions.md:3182` and needs that decision rewritten.
- **B. Strengthen only what exists.**
  - Carry the roadmap entry's "fact that shapes it", scope and out-of-scope into the Intent.
  - Add a pre-code audit of Intent + Map (an Intent and Design pass with no range).
  - Give the Map an "architecture" row.

  Least new prose; it would plausibly have caught spend-limits' identity rotation and the daily-budget back-and-forth (the roadmap already held both). It does not give a picture of the full implementation.
- **C. Bring back the old stage files** (`feature.md`, `architecture.md`, `plan.md`). This was rejected on record: prose 2.6 : 1, plans never run, two flows.

**Unverified**

- I did not see the owner's same-day asks (each step its own branch and PR, the agent deciding alone); I took them from the brief.
- The alchemy-move round counts come from `git log --all`, because the lab merged as squash #97.
- That a lab-level stage A or B "would plausibly have found" each late decision is my judgement.
- I did not read the full alchemy-move Notes (about 3,500 lines) or the old ticket templates.