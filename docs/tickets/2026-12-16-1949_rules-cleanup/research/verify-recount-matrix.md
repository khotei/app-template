# Recount: matrices, portability tables, rule blocks, code sweep

Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`, HEAD `946afc7a05`.
`git diff --stat 0baa8dbf9a HEAD -- .claude/rules .claude/CLAUDE.md .claude/skills/lab .claude/agents '*/CLAUDE.md' docs/knowledge/decisions.md docs/knowledge/roadmap.md`
is empty, so the files the matrices read (at `0baa8dbf9a`) are unchanged.
Every count below is from a script; none was counted by eye. Scripts are in
`/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/tmp-recount-matrix/`:
`matrix.py` (1), `port.py` and `overrides.py` (2), `cover.py` (3), `sweep.py` (4).
`R` = `docs/tickets/2026-12-16-1949_rules-cleanup/research/`.

## Mismatches at a glance

| # | Claim (where) | Claim | Recount | Cause |
|---|---|---|---|---|
| M1 | merged.md:718 "All" row; lab.md:142 | 643 rows | **645** | merged.md uses 39 for design-structure and 54 for tests, the tables hold 40 and 55 |
| M2 | merged.md:713 design-structure | 39 units, keep 11 | **40, keep 12** | the "Where a change goes" row (an owner row) is in the table |
| M3 | merged.md:715 tests | 54 units, sharpen 12 | **55, sharpen 13** | the "Where to look (table)" row (a keep row) is in the table |
| M4 | merged.md:718 "All" keep / sharpen | 276 / 155 | **277 / 156** | follows M2, M3 |
| M5 | merged.md:721-722 "Count drift" | design-structure "tables hold 39 rows with 11 keep"; tests "tables hold 54 with 12 [sharpen]" | **tables hold 40 rows / 12 keep and 55 rows / 13 sharpen; each matrix agrees with its own table** | the drift note is false: it counts `###` blocks, not table rows. Also inconsistent even then: dropping the one non-`###` row gives design-structure 39 rows with keep 12 (owner 3), tests 54 rows with keep 18, sharpen 13 |
| M6 | matrix-design-roles-naming.md:6 | "37 `###` blocks" from 10 rule files | **31** | `cat handlers.md service-roles.md use-cases.md writes-and-sends.md naming.md naming-groups.md naming-messages.md naming-symbols.md naming-verbs.md name-and-body.md \| grep -c '^### '` → 31. The unit total 50 is right only with 31: 31 + 6 questions + 13 stops units = 50 |
| M7 | portability-effect-core.md:133 | 58 blocks, stack-pattern 23 | **59 rows, stack-pattern 24** | the effect-core files hold 59 `###` blocks (grep below); the stated total is short by one |
| M8 | portability-workflow.md:17 | portable-after-trim 13, mixed 5 | **portable-after-trim 14, mixed 4** (30 rows) | the class column, read row by row |
| M9 | lab.md:144-146 | 212 blocks: 35 / 82 / 44 / 46 / 5 | **213 rows: portable 35, after-trim 83, stack-pattern 45, mixed 45, project-fact 5** | sum of M7, M8; 213 is also the `grep -c '^### '` count of `.claude/rules` |
| M10 | lab.md:146 | 22 undeclared overrides | **not reproducible as one number: 20 to 28 by marker rule** | the five files mark overrides in five ways (table cells, "Undeclared:" lines, lettered and numbered lists), some tagged "plausible", "minor", "partly declared" or "compatible but unlinked" |

No mismatch in (4): 71 of 111 real and 42 in test code both hold (with a caveat on 4 repeats, below).

## (1) Matrix tables: verdicts and text defects

Command: `python3 -I tmp-recount-matrix/matrix.py R rows.json`. Rows = rows of every table whose
header starts `| unit |`; verdict = first word of column 6; a text defect counts once per row
where its name appears in column 3 (a row can carry two).

| Matrix | Rows | Keep | Sharpen | Pointer | Merge | Delete | Owner | Self-stated (path:line) | Match |
|---|---|---|---|---|---|---|---|---|---|
| design-roles-naming | 50 | 15 | 16 | 2 | 11 | 1 | 5 | :6,8 50; 15/16/2/11/1/5 | yes (but M6) |
| design-structure | 40 | 12 | 17 | 0 | 6 | 1 | 4 | :111 12/17/0/6/1/4 = 40 | yes |
| effect-core | 59 | 11 | 26 | 12 | 3 | 3 | 4 | :129 59: 11/26/12/3/3/4 | yes |
| tests-drizzle-alchemy | 55 | 19 | 13 | 15 | 5 | 2 | 1 | :5 55 units; :15 19/13/15/5/2/1 | yes |
| decisions | 52 | 17 | 19 | 1 | 11 | 1 | 3 | :82 17/19/1/11/1/3 (52) | yes |
| toolkit | 162 | 105 | 29 | 4 | 7 | 4 | 13 | :302-311 162; 105/29/4/7/4/13 | yes |
| memory-roadmap | 227 | 98 | 36 | 0 | 72 | 16 | 5 | :322-333 227; 98/36/0/72/16/5 | yes |
| **All** | **645** | **277** | **156** | **34** | **115** | **28** | **35** | merged.md:718: 643; 276/155/34/115/28/35 | **no (M1, M4)** |

memory-roadmap split by its `##` sections (script output): Memory 40 rows (keep 15, sharpen 8,
merge 14, delete 1, owner 2); roadmap 187 rows = framing 15 + `Later` 161 + Ideas 11 (keep 83,
sharpen 28, merge 58, delete 15, owner 3). This matches matrix-memory-roadmap.md:326-333 exactly.

Against merged.md §3 (merged.md:711-718) per slice, matrix column first: roles-naming 50/15/16/2/11/1/5
= merged; effect-core = merged; decisions = merged; toolkit = merged; memory-roadmap = merged;
design-structure and tests differ (M2, M3).

Text defects (rows naming each defect; "good" = text column starts with `good`):

| Matrix | good | no-boundary | absolute-but-broken | bad-example | vague | several-requirements | stale |
|---|---|---|---|---|---|---|---|
| design-roles-naming | 23 | 1 | 5 | 1 | 4 | 15 | 2 |
| design-structure | 18 | 1 | 5 | 1 | 2 | 14 | 1 |
| effect-core | 25 | 8 | 3 | 1 | 4 | 15 | 1 |
| tests-drizzle-alchemy | 39 | 2 | 0 | 4 | 1 | 9 | 1 |
| decisions | 22 | 1 | 5 | 1 | 1 | 18 | 4 |
| toolkit | 120 | 4 | 17 | 1 | 1 | 18 | 1 |
| memory-roadmap | 166 | 2 | 2 | 2 | 17 | 17 | 21 |
| **All** | **413** | **19** | **37** | **11** | **30** | **106** | **31** |

No matrix nor merged.md states defect totals, so there is nothing to compare. Five rows carry a
text value outside the closed list (neither `good` nor a defect): matrix-design-roles-naming.md:94,98
("conflicts with rule-conflicts.md…"), :111 ("conflicts with test-support.md…"),
matrix-effect-core.md:48,101 ("restates a check"). So 645 − 413 good − 5 off-list = 227 rows name
at least one defect.

## (2) Portability tables: blocks per class

Command: `python3 -I tmp-recount-matrix/port.py R portids.json`. Rows of tables headed
`| rule id |`; class = first word of column 2, abbreviations of portability-design-structure.md:6
expanded. Raw class cells (awk over the three files with long names) hold only the five classes,
four with a parenthesis ("mixed (near project-fact)", three "stack-pattern (…)").

| File | Rows | portable | after-trim | stack-pattern | project-fact | mixed | Self-stated | Match |
|---|---|---|---|---|---|---|---|---|
| design-roles-naming | 31 | 5 | 13 | 5 | 1 | 7 | :183 31: 5/13/5/1/7 | yes |
| design-structure | 39 | 10 | 16 | 2 | 3 | 8 | :119 39: 10/16/2/3/8 | yes |
| effect-core | 59 | 7 | 15 | 24 | 0 | 13 | :133 58: 7/15/23/0/13 | **no (M7)** |
| tests-drizzle-alchemy | 54 | 5 | 25 | 11 | 0 | 13 | :5 "54 `###` blocks"; no class totals | count yes |
| workflow | 30 | 8 | 14 | 3 | 1 | 4 | :3 30 blocks; :17 8/13/3/1/5 | **no (M8)** |
| **All** | **213** | **35** | **83** | **45** | **5** | **45** | lab.md:144-146: 212: 35/82/44/5/46 | **no (M9)** |

Undeclared overrides (`python3 -I tmp-recount-matrix/overrides.py R`), per file, by the marker each
file uses in its "Groups and undeclared overrides" section:
- design-roles-naming: 6 bold cells in the table's last column (:167,168,169,171,173,174); :173 is
  "partly declared".
- design-structure: 4 "Undeclared" lines (:144,147,149,151), plus group 2 (:145) that describes one
  ("neither names the other") without the word: 4 or 5.
- effect-core: 5 lettered items (:175-179), of which D "plausible" and E "minor": 3 or 5.
- tests-drizzle-alchemy: 6 numbered items (:188,191,193,194,208,210); item 4 is "same intent, no
  shared statement" and Models 2 is "compatible but unlinked": 4 or 6.
- workflow: 4 "Undeclared" lines (:118-121); :120 names two and :121 two ("complementary, not
  stated"): 4 to 6.
Sum: 20 (strictest) to 28 (every item); 25 counting each marker once. 22 falls inside the range
but matches no one rule. Proposed verdict: quote it as "about 20 to 28, by how a pair is counted",
or list the pairs.

## (3) `###` blocks in `.claude/rules` and coverage

Commands: `cat <folder>/*.md | grep -c '^### '` and `cat <folder>/*.md | wc -l`, run in
`.claude/rules`; per file `grep -c '^### ' f`, `wc -l < f`. `cover.py` also confirms no `###` sits in
a code fence (0) and no id repeats across files (0).

| Folder | Files | `###` blocks | Lines |
|---|---|---|---|
| alchemy | 1 | 6 | 67 |
| design | 20 | 70 | 1,121 |
| drizzle | 6 | 22 | 316 |
| effect | 17 | 85 | 1,068 |
| workflow | 7 | 30 | 370 |
| **All** | **51** | **213** | **2,942** |

Slices against the folders:
- design 70 = roles-naming 31 (M6) + structure 39; 1,121 lines = 561 + 560; matrix roles-naming 653
  = 561 + `.claude/skills/lab/stops.md` 92.
- effect 85 = effect-core 59 (12 files, `cat … | wc -l` → 754) + tests 26 (5 files).
- tests slice 26 + drizzle 22 + alchemy 6 = 54 blocks; `cat tests.md test-*.md ../drizzle/*.md ../alchemy/*.md | wc -l` → 697.
- workflow 30 blocks, all in matrix-toolkit; the toolkit slice's 1,089 lines check out
  (`cat` of workflow rules, the 7 CLAUDE.md, SKILL.md and the 4 agents `| wc -l` → 1089).
- Other slices' line counts: `wc -l docs/knowledge/decisions.md` 2380 with 51 `###` (+ preamble = 52
  units); roadmap.md 1448; memory folder 40 `.md` files, 476 lines. All match the matrices.

Coverage (each `###` id matched to table rows after stripping backticks and "(l.N)"):
- **Portability tables: all 213 blocks exactly once; 0 missing, 0 doubled, 0 rows that are no block.**
  The 212 of lab.md is one short (M9).
- **Matrices (roles-naming, structure, effect-core, tests, toolkit): all 213 blocks exactly once; 0
  doubled.** Four rows carry a suffix and match only after it is stripped:
  `service-named-by-its-role (+ table)`, `file-name-carries-its-role (+ table)`,
  `verb-marks-the-kind-of-work (+ list)`, `role-has-its-verbs (+ list)`. The other 146 rows of those
  five matrices are non-`###` units by design (6 name-and-body questions, 13 stops units,
  "Where a change goes", "Where to look (table)", "The test", and 124 toolkit units from CLAUDE.md
  files, SKILL.md and agents).

## (4) code-sweep.json

Command: `python3 -I tmp-recount-matrix/sweep.py R/code-sweep.json`. The file holds
`inconsistencies` (111) and `verified` (111); index i of one pairs with index i of the other (0 pairs
differ in area or `what`, 0 duplicate keys). `real`: 71 true, 40 false. Conventions: sum of `n` = 192.

| Area | Real | Not | Total |
|---|---|---|---|
| chat | 9 | 9 | 18 |
| generic-supporting | 14 | 4 | 18 |
| kernel-data | 12 | 2 | 14 |
| processes | 4 | 10 | 14 |
| web | 5 | 5 | 10 |
| runtime-scripts | 14 | 8 | 22 |
| tests | 13 | 2 | 15 |
| **All** | **71** | **40** | **111** |

In test code: 42 of the 71 real ones have an exemplar under `__tests__` or `__e2e__`; in all 42 both
exemplars are; the 13 of area `tests` are among them. "71 of 111, about 42 in tests" (lab.md:139-140)
holds exactly.

Caveat: 4 real entries repeat another area's entry with the same two exemplar lines
(chat "Name of the e2e repositories layer" = tests "name of a merged e2e repository layer";
generic-supporting "Test fixtures: shared file vs local copies" = tests "a shared fixture restated
locally"; kernel-data "A table's e2e test file name" = tests "name of a kernel table's e2e test";
runtime-scripts "Test describe names…" = tests "grouping a static group's tests"). All 4 are in test
code. Distinct places: 67 real, 38 in test code. The "recording what a mock received" topic also
appears in four areas with different exemplars; whether that is one convention or four is a reading,
not counted here.

## What this means for the goal

- The only matrix-level drift is in merged.md, not in the matrices: merged.md §3's "count drift"
  note blames two matrices that are in fact consistent, and the All row is 2 short. A step that
  quotes "643" or the drift note repeats a false fact.
- The portability totals are 1 block off (effect-core) and one class swap off (workflow); the
  shares the owner reads (35 portable, ~83 after trim, ~45 library idioms, ~45 mixed, 5 facts) hold
  to within 1.
- Every rule block is scored exactly once in both the matrices and the portability tables, so no
  rule escapes the cascade review for want of a row.
- The "22 overrides" is not a count anyone can rerun.
