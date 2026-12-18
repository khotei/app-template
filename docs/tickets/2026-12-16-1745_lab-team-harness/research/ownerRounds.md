**Answer:** The owner changes the agent's work in a large share of rounds: 42% of spend-limits rounds (59 of 141) and 25% of alchemy-move rounds (121 of 485) are `(OWNER)`. More than half of the 25 code-changing OWNER rounds in spend-limits move code or change a service's API shape. Only 2 add behaviour and 2 change the data model. Of the lines the agent's own rounds added in spend-limits, about 35% are gone by the step's close and 40% by the branch head. Most of that loss follows an owner decision made after the owner read code that was already built. Several of those decisions reversed the owner's own earlier decisions, sometimes a day later.

**Evidence:**

*Rounds per lab.* Collected with `git log --all` and the subject pattern `L<n>.<n> (OWNER|REVIEW)`; 743 subjects, no duplicates. Labs that live only in merged PRs come from `gh api repos/khotei/app-template/pulls/<n>/commits`. Data: `<scratchpad>/prcommits.txt`.

| Lab (source) | Rounds | OWNER | REVIEW | Plain | Reverts |
|---|---|---|---|---|---|
| lambda (#28) | 55 | 25 | 5 | 25 | 0 |
| reply-run (#29) | 106 | 53 | 9 | 44 | 0 |
| telemetry-minimal (#30) | 25 | 10 | 2 | 13 | 0 |
| one-flow (#39, list cut at 250 commits) | 31 | 3 | 18 | 10 | 2 |
| context-window (#61) | 63 | 34 | 7 | 22 | 2, both of OWNER rounds (L4.25, L5.2) |
| pure-models (#64) | 39 | 10 | 9 | 20 | 1, of L9.4 (OWNER) |
| queue-events (#83) | 16 | 2 | 9 | 5 | 0 |
| alchemy-stack (#95, closed unmerged) | 39 | 17 | 9 | 13 | 0 |
| alchemy-move (`origin/feat/alchemy-move`, local) | 485 | 121 | 221 | 143 | 3, all mechanical: "malformed commit", "took unstaged removals", "committed red" |
| rules-traits (#100) | 66 | 9 | 21 | 36 | 0 |
| test-organisation (`origin/refactor/test-organisation`) | 71 | 0 | 29 | 42 | 0 |
| spend-limits (`feat/spend-limits` plus the L6 and L7 branches) | 141 | 59 | 43 | 39 | 0 |
| ddd-structure (on `feat/spend-limits`) | 44 | 11 | 12 | 21 | 0 |

- **A whole lab was thrown away once:** PR #95 (alchemy-stack, 41 commits, 17 OWNER) was closed unmerged. The closing comment says "The lab's work (… L1–L3, and the Bun-on-ECS probe that followed) stays on the branch".
- **Steps are very uneven in size:** spend-limits L1 has 91 rounds and alchemy-move L8 has 249. Other steps have 2 to 76. Source: `git log --format=%s main..<ref> | grep -oE '\(<slug>\): L[0-9]+\.'`.
- **The commit author does not show who typed the code.** All 200 commits on `main..feat/spend-limits` have one author. In the lab skill, `(OWNER)` means "the owner's word or edit" (`.claude/skills/lab/SKILL.md:268`). The code OWNER rounds open with "On the owner's word" or quote the owner, so in practice the agent applies the owner's decision.

*1. What the OWNER rounds change (spend-limits: 59 numbered plus 1 unnumbered; ddd-structure: 11).* "Code" means files outside `docs/` and `.md`, counted with `git show --numstat`.

- **Docs or lab.md only: 34 of 60 in spend-limits.**
  - Intent and scope: 16, for example L0.18 "Cut the lab to its minimal pass", L1.27 "Keep prices in the database", L1.44 "Meter only where limits apply".
  - Shape decisions before code: 7, for example L1.45 "Recut the call into pieces and a port" (+225 lines) and L1.67 "Shape the module boundaries" (+72).
  - Research notes: 3.
  - Toolkit or process rules: 6, plus L0.9, which also edits 2 agent files.
  - Doc follow-ups: 2.
- **Code: 25 of 60 in spend-limits.**
  - Placement or move: 11. L1.70 "Close each module in its services' layers": 22 files, +271/−421. L1.75 "Move chat's repositories into its module": 25 files, +110/−126. L2.5 "Declare each where beside its service": 38 files, +141/−154.
  - API or contract shape: 7. L1.37 "Provide the caller in the chat's services": 11 files, +91/−121. L1.60 "Bill through usage's top-level meter": 28 files, +348/−263. L1.71 "Publish chat's user-facing services": 27 files, +592/−559.
  - Data model: 2. L1.72 replaces a pgEnum with text and regenerates the init migration (16 files, +97/−73). L2.4 "Price rows per model, a pure diff" (18 files, +447/−319; its body says "This reverses L2's insert-only table").
  - Naming: 1 primary, the unnumbered "Name the aggregate's message write" (7 files, +26/−10). L1.68 and L2.7 are partly naming too.
  - Behaviour cut: 1, L1.89 "Remove the empty use cases' folder" (11 files, +38/−94). L2.4 also drops price history.
  - Behaviour added: 1, L4.4 "Check the allowance's keys with one schema" (3 files, +32/−17).
  - Config: 2, L1.65 (a lint list of allowed module dependencies) and L5.7 (.env.example).
  - Test: 0.
- **ddd-structure, 11 OWNER rounds.** 4 are docs or rules only (L0.2, L0.3, L6.3, L6.6). The 7 code rounds:
  - Placement: L7.3, L8.2 (64 files), L9.5.
  - Naming plus a new template: L9.2 (43 files).
  - Runtime behaviour: L9.3 "Poll each queue by its own pair".
  - A guard removed: L6.4.
  - Test regrouping: L4.4 (17 files, +2017/−1953; tests moved into one `describe` per method).
- **What triggers them:** six of the code rounds quote a line of code the owner read (L2.4, L2.5, L2.6, L2.7, L4.4, and the unnumbered aggregate round). For example, L2.5's body quotes `export type MessageWhere = …`, then "Don't think this is part of model."
- **alchemy-move, by subject only:** 67 docs-only and 58 code rounds. The code rounds cover behaviour added (L8.119 CloudFront, L8.126 EventQueue, L8.188 one origin), behaviour cut (L8.75 drop packages/bundle with −272 lines, L8.140 −404, L8.146 remove make preview, L8.189 drop CORS), fixes (L8.100, L8.174, L8.181, L8.182) and naming (L8.70, L8.71, L8.137).

*2. Churn within a step.* For each round I counted the code lines it added, then ran `git blame -w -M -C` at the step's close and at HEAD `b6b536853c`. Per-round results: `<scratchpad>/surv.txt`.

- **spend-limits, all rounds:** 9,905 lines added, 64% still attributed at the step's close, 55% at HEAD. For the agent's plain rounds: 5,618 added, 65% at close, 60% at HEAD.
- **L1 has the most churn:** 4,978 added, 59% at close. For plain rounds, 54%.
  - **L1.31** (bill each assistant call to its user): 178 added → 40 left. L1.37 (OWNER) deleted 90 of its lines, after "I don't like to pass userId to assistant, it should be agnostic to domain". The assistant went back to its shape "as before L1.31".
  - **L1.34 and L1.35** (meter the worker): 193 added → 17 left. L1.44 and L1.45 (OWNER) recut how a call is metered. The agent's L1.47, built on that decision, deleted 123 lines of L1.34, 110 of L1.15 and 53 of L1.43 (REVIEW). The REVIEW fixes L1.41 to L1.43 had polished code that was then deleted (0 of their lines survive).
  - **The module-boundary rounds L1.58 to L1.75 (all OWNER).** Among the deleted lines, 459 had been written by earlier OWNER rounds.
- **L2:** L2.2 added 919 lines → 546 left. Within 36 minutes, L2.4 (OWNER) deleted 217 of L2.2's lines and 85 of L2.3 (REVIEW)'s.
- **L3 has the least churn:** 80% left; the only change was a review fix.
- **L4:** 83% at close, 64% at HEAD. Later commits after the close rewrote it (see section 3).
- **Origin of the lines OWNER rounds deleted** (`del2.txt`):
  - spend-limits: 2,637 lines in all, of which 702 came from agent plain rounds, 231 from REVIEW rounds, 459 from earlier OWNER rounds and 1,245 from main.
  - ddd-structure: 2,503 lines in all, of which 448 came from agent rounds, 284 from REVIEW, 365 from OWNER and 1,406 from main.

*3. Changes to code that an earlier, closed step wrote.* Found with the blame of deleted lines (`del2.txt`) and by reading commit bodies.

| Commit | What it rewrote | Decision that changed | Who | Steps back |
|---|---|---|---|---|
| L2.6 `e3b809c1b6` | 117 lines of L1, including 99 of L1.26 | "Business logic … should not be used inside base service" | owner | 1 (L1 closed 1h46m earlier) |
| L2.5 `7322b9fe7c` | 112 lines of L1 (L1.68, L1.69, L1.71, L1.77, L1.81) | where-types leave the model files | owner, quoting code | 1 |
| L2.2 `0dbacb2b5b` | 78 lines of L1, 47 of them L1.21 | L1.27 had already reversed L1.25 ("daily PR" → prices in Postgres) inside L1; L1 closed with code known to be replaced | owner decided, agent built | 1 |
| `3ac95d95e0` (no round id) | 85 lines of L1, 35 of L4, 19 of L3 | a ".facade" role for eight services | owner, option A plus a 3rd revision | 1–3 |
| `43413c8a95` (no round id) | 114 lines of L4 | period read in its own service | owner-initiated, I assume (the body does not quote the owner) | 0 (L4 just closed) |
| ddd L4.1 `97239fa2d4` | 197 lines of spend-limits L1, 31 of L4 | the three facades become one controller; its body names the ".facade suffix" as reversed | owner: "ok, lets it be for now" | other lab; 3h45m after `3ac95d95e0` |
| ddd L6.4 `18969ae66b` | 25 lines of L1.65 | the owner dropped his own module-dependency list | owner | other lab; 27h44m later (12-14 15:00 → 12-15 18:44) |
| ddd L8.2 `2c0c3d25e7` | 48 lines of spend-limits L1 (L1.68, L1.88) | module entry becomes `index.ts`; `/model` → `/domain` | owner | other lab |
| L5.1 `d256b1ee58` | 97 lines of L4, 42 of ddd L4 | L0.20/L0.21: every limit goes in one wrap, `ChatMessager.layerWithUserLimits`, so L4.1's check left the controller | owner (Shape), agent built | 1 |
| ddd L9.1 `8621414690` | 61 lines of ddd L2 | the API contract moved again, into `apps/rest-api` | agent | 7 |

- **The owner's own decisions were reversed inside L1 too.** The module's public surface ran L1.60 (contract) → L1.61 ("Fixes L1.60", split facade and contract) → L1.62 (facade inside the contract) → L1.68 ("rename contract to facade") → L1.88 (facade/ folder dropped). That is 5 OWNER rounds between 14:38 and 18:26 on 12-14. It continued after L1 closed: `3ac95d95e0`, then ddd L3.1, L4.1, L7.3 and L8.2. **In total, one decision went through 10 rounds over about 30 hours.** Other self-reversals:
  - L1.25 → L1.27, 6 minutes apart.
  - L0.18 cut the daily budget; L0.20 brought it back 1h33m later.
- Other merged labs with OWNER reverts: context-window `30a941a0df` and `a1bf6f638f`; pure-models `5c0d2f8430`; #63 `52ce43f86f` and `cdef994061`.

*4. How long the owner took to answer.* I measured the gap from an agent commit to the next OWNER commit, using author dates (`gaps.py`).

| Lab | n | <5m | 5–15m | 15–30m | 30–60m | 1–3h | >3h | Median |
|---|---|---|---|---|---|---|---|---|
| spend-limits | 32 | 13 | 14 | 2 | 2 | 0 | 1 | 6.2 min |
| alchemy-move | 54 | 19 | 16 | 8 | 1 | 6 | 4 | 9.9 min |
| lambda | 13 | | | | | | | 1.7 min |
| reply-run | 22 | | | | | | | 6.3 min |
| context-window | 9 | | | | | | | 2.7 min |
| rules-traits | 4 | | | | | | | 11.1 min |

- **On `main..feat/spend-limits` (200 commits, 73.7 hours of wall time):** 23 gaps of 30 minutes or more add up to 54.5 hours. Three overnight gaps (711, 636 and 617 minutes) make up 32.7 of those hours. The largest gaps during the day:
  - 238 minutes before L0.10 (OWNER).
  - 128 minutes before L1.45 (OWNER), after the owner asked for research.
  - 59 minutes before L1.67 (OWNER).

**Limits of the method:**
- Merged labs were squash-merged, so their rounds come only from PR commit lists. GitHub caps those at 250 commits, which cuts #39 and #97 (alchemy-move's full history is local on the remote branch).
- Blame shows only whether a line was touched. A moved import path, a rename or a regenerated migration also counts as "not surviving", so the churn figures are an upper bound on code actually discarded. In move-heavy labs this metric means little: ddd L4.4 regrouped tests and "survives" 10%.
- Deleted lines were blamed with `-M` but without `-C`, so code moved between files counts as deleted.
- A commit time is when the agent recorded the round. The gap includes the owner's reading, the owner's answer and the agent's work; when the owner was simply away cannot be told apart from time spent reviewing.
- The categories are mine, made from subjects and bodies. The alchemy-move classification uses subjects only.

**Options** (each with its trade-off, for the orchestrator to put to the owner):
- **A. Count only discards caused by owner decisions** (rounds whose body quotes the owner or says "On the owner's word"). This measures exactly the problem, but needs reading each body by hand: about 25 code rounds per lab.
- **B. Redo the blame with `-C -C` and without the migration file.** Fewer false "discards" from moves; slower, and still an approximation.
- **C. Collect the owner's answer times from the session transcripts instead of git.** This measures waiting directly, but those are not repository sources and I did not read them.

**Unverified:**
- Whether the owner read each round before the next OWNER round. Git does not record reading; I assume it from the bodies that quote code.
- Whether ddd L9.1's second move of the contract was planned in a Shape or was a changed decision.
- Whether `43413c8a95` was the owner's idea.
- The one-flow (#39) counts beyond the 250-commit cap.