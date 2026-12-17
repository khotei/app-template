# Verified: the L1 numbers, and what reaches an agent

Merge of the eight verifications of 2026-12-16 (`verify-recount-matrix.md`, `verify-recount-history.md`,
`verify-kn-architecture.md`, `verify-kn-tooling.md`, `verify-kn-data.md`, `verify-tr-reads.md`,
`verify-tr-rejections.md`, `verify-tr-disputes.md`, all in this folder) with `merged.md` §3–4. The
tree is `/Users/v/lab/app-template` at `946afc7a05`. The transcripts are in
`/Users/v/.claude/projects/-Users-v-lab-app-template`, and this audit session (`fdc580cc`) is
excluded from every count I made. My own checks are in `tmp-verified/` beside this file, each run
as `python3 -I <script> <transcripts> [<tree>]`. "Grouped era" means transcripts that start on or after
2026-12-11T18:30, when the rules moved into group folders (`341ef8c23a`). In that era there are
69 implementers, 221 reviewers (64 whose brief names `make review-rules`, called "Rules reviewers"
below, and 157 others), and 5 shapers. Facts and proposed verdicts; the owner decides.

**The owner's question** was whether the three unverified items affect an agent at work. They do,
and the cause is not mainly their size: **the agent that writes code and the agent that reviews it
hold different lines.**
- The implementer carries a median of 37 rule files, injected as it touches files. A Rules
  reviewer carries a median of 14, which it reads from its third of the `review-rules` list. Any
  other reviewer carries a median of 6, and 31 of the 157 carry none (`tmp-verified/rules_by_title.py`).
- `docs/knowledge/` reaches implementers but almost no Rules reviewer: for example `database.md`
  22 of 69 against 1 of 64, and `architecture.md` 34 of 69 against 4 of 64
  (`tmp-verified/reach_by_role.py`). A requirement that lives only in a doc is applied by one
  side and never checked by the other.
- The owner's standing word lives in memory topic files, and none of the 295 implementers,
  reviewers or shapers of the grouped era read one. Only the index line arrives. The costliest
  dispute of the sample (C01: 207k main-session output tokens, 47 owner messages) turned on one
  of them.

## (1) Corrections

### Numbers that change

| # | Number (where it is written) | Old | New | Command or source |
|---|---|---|---|---|
| 1 | Matrix rows (`merged.md:718`, `lab.md:141`) | 643 | **645** | `tmp-recount-matrix/matrix.py`: rows of every table headed `\| unit \|` |
| 2 | design-structure units, keep (`merged.md:712`) | 39, 11 | **40, 12** | same; the "Where a change goes" row is in the table |
| 3 | tests-drizzle-alchemy units, sharpen (`merged.md:714`) | 54, 12 | **55, 13** | same; the "Where to look (table)" row |
| 4 | All keep / sharpen (`merged.md:718`) | 276 / 155 | **277 / 156** | follows 2, 3. The "→ after" values were not recomputed on the new base |
| 5 | "Count drift" note (`merged.md:721-722`) | two matrices disagree with their tables | **false**: each matrix agrees with its own table | the note counts `###` blocks, not table rows |
| 6 | `matrix-design-roles-naming.md:6` | 37 `###` blocks | **31** | `cat` of its 10 rule files `\| grep -c '^### '` |
| 7 | Rule blocks scored for portability (`lab.md:144`) | 212 | **213** | `cat .claude/rules/*/*.md \| grep -c '^### '` |
| 8 | Portability classes (`lab.md:144-146`) | 35 / 82 / 44 / 46 / 5 | **35 / 83 / 45 / 45 / 5** (portable / after trim / library pattern / mixed / project fact) | `tmp-recount-matrix/port.py` |
| 9 | effect-core portability (`portability-effect-core.md:133`) | 58 blocks, stack-pattern 23 | **59, 24** | same |
| 10 | workflow portability (`portability-workflow.md:17`) | after-trim 13, mixed 5 | **14, 4** | same |
| 11 | Undeclared overrides (`lab.md:146`) | 22 | **not one number: 20 to 28 by how a pair is counted, 25 counting each marker once** | `tmp-recount-matrix/overrides.py`; each of the five files marks overrides in its own way |
| 12 | `(REVIEW)` commits that changed `.md` only (`history.md:20-21`, `merged.md:664`, `:843`) | 243 of 341 | **174 of 341 (51%)**. 243 is the count that touched *at least one* `.md`. 101 edited a doc or rule and nothing else; 73 only the ticket's notes | `tmp-recount-history/mdonly.sh` (`git show --name-only` per commit) |
| 13 | Per-scope "md-only" (`history.md:66-70`) | alchemy-move 161, spend-limits 27, ddd 12, test-org 20, chat-layout 5, rules-traits 17 | **117, 17, 1, 19, 4, 15** | same |
| 14 | Recorded rejections (`history.md:104-119`, `merged.md:790`) | 121; A 50, B 28, C 13, D 5, E 5, F 10, G 4, H 6 | **132 records, 118 with a reason**; a second reader: A 61, B 19, C 12, D 6, E 3, F 10, G 5, H 2 (10 run reports or research options, 4 with no reason) | `rej.json` from `cites-dedup.json`; overlap with history 0.88. "Does not apply" stays first (52% against 41%); the A/B border moves about 7 items with the reader |
| 15 | Rule-against-owner cases (`history.md:238-254`, `merged.md:787`, `:869`) | 13, the owner won each | **11 go against the line at the parent commit**; 2 (`deletion-test`, `cffb6c59e8`, `4f420c4cc8`) are a partial reading of a line that sides with the owner. "The owner won" holds | `git show <sha>^:<rule>` for each |
| 16 | `history.md:250` row 9 | `effect-style.md` | **`effect/style.md › parameters-positional-up-to-two`** | `git show 80afa5ff77^:…` |
| 17 | `(REVIEW)` commits on every PR head (`history.md:179`) | 550 | **553** | `git --git-dir=<prs.git> log --all --grep='(REVIEW)'` |
| 18 | Rejections of past steps (`merged.md:922-923`, `history.md:53-56`) | unknown | **30 named in chat**: spend-limits L2–L9 25, rules-traits 3, test-organisation 1, chat-layout 1; plus about 15 in ddd-structure, not itemised | `tmp-tr-rejections/` (`extract.py`, `rejsec.py`, hand reading) |
| 19 | Root cause 6, findings on a seen commit's body "10 times" (`merged.md:840`) | 10 | **at least 10, plus 4 chat messages that may overlap**; in the chat record 7 of the 30 rejections cite `commit-scope.md`, and 3 more such findings went to `Later` | `verify-tr-disputes.md` C05; `verify-tr-rejections.md` §4 |
| 20 | `verify-tr-reads.md` §4: "a conflicting line … very likely in front of both the implementer and the reviewer" | both | **refuted for the reviewer**: rule files in context, median 37 (implementer) against 14 (Rules reviewer) and 6 (other reviewers) | `tmp-verified/rules_by_title.py`: an injection, or the rule's title line in a tool result, which catches reads made through loops and `$(…)` |
| 21 | `verify-tr-disputes.md`, case C01's root cause | 4, on "the shaper is a subagent and gets no memory" | **8**. All four agents that wrote the L5 Shape (three workflow agents at 07:26–07:33 and the shaper at 08:18, 2026-12-16) had the index line `minimal-means-simple-not-short` in their `instructions` attachment. The rule `design/minimal.md:12` still says "less code in each unit" | `grep -c minimal-means-simple-not-short` on each transcript (2 hits: the attachment and its request echo); `sed -n 10,16p .claude/rules/design/minimal.md` |
| 22 | `verify-tr-disputes.md`: "C15, C20 and C21 ended with a new memory" | C15, C20, C21 | **C03, C15, C21**. C03's row names the new `no-compile-time-tests`; C20's memory `no-guards-for-unseen-harm` already existed | the table rows of the same file |
| 23 | `verify-kn-tooling.md` §0, from the docs: a path-scoped rule loads on Read, Write or Edit | three tools | **also after a `Bash` read**: 9,992 of 13,220 injections follow a `Bash` call (40 subagents of `cfb61dd1`, traced by `parentUuid`: Bash 533, Edit 40, Read 6). Seen live in this session too: a `sed -n` of `.claude/rules/design/minimal.md` injected `workflow/toolkit.md`, `instruction-patterns.md` and `claude-md.md` | `verify-tr-reads.md` "What triggers a path-scoped injection" |
| 24 | Unverified in `verify-kn-tooling.md`: whether subagents load nested `CLAUDE.md` and path rules | open | **they do**: `nested_memory` events in agents 5,619, in workflow agents 6,379; 67 of 69 grouped-era implementers had at least one rule injected | `verify-tr-reads.md`; `tmp-verified/rules_in_context.py` |
| 25 | Unverified in `verify-tr-disputes.md`: whether a subagent loads auto-memory | open | **the index does, the topic files do not**: `MEMORY.md` is in the `instructions` attachment of every grouped-era subagent but `web-fetch` (539 of 539). No implementer, reviewer or shaper of that era read a topic file | `tmp-verified/always_loaded.py`, `tmp-verified/reach_by_role.py` |
| 26 | Transcript totals across the verifiers | 2,711 / 2,998 / 3,000 subagents | **2,938 now outside the audit session** (3,002 total, 64 in `fdc580cc`: 58 researchers). `verify-kn-architecture.md` and `verify-kn-data.md` include the audit's researchers; their implementer and reviewer counts are unaffected | `ls */subagents/*.jsonl */subagents/workflows/*/*.jsonl \| wc -l` |

### Numbers that held

- **3,571 unscored lines** of `docs/knowledge/`: `wc -l docs/knowledge/*.md` → 7,399, less
  `decisions.md` 2,380 and `roadmap.md` 1,448. Per file as `merged.md:881-882` states.
- **239 Markdown links** in the rules (design 124, effect 76, drizzle 24, workflow 15, alchemy 0):
  `cat .claude/rules/<group>/*.md | grep -o '\]([^)]*)' | wc -l`.
- **41 groups**, 38 settled and 3 for the owner: `grep -o '^\*\*[AB][0-9]\+' merged.md | sort -u | wc -l`.
- **192 conventions; 111 claimed two-way places, 71 real, 42 in test code**, and the per-area table
  of `merged.md:849-857` (`tmp-recount-matrix/sweep.py`). Caveat: 4 real entries repeat another
  area's with the same exemplars, so the distinct places are 67 real, 38 in test code.
- **Text defects:** 37 `absolute-but-broken`, 19 `no-boundary` (56, now of 645), 11 `bad-example`.
  **Verdicts:** pointer 34, merge 115, delete 28, owner 35. The slices design-roles-naming,
  effect-core, decisions, toolkit and memory-roadmap match `merged.md` row for row.
- **Every `###` block is scored exactly once**, both in the matrices and in the portability tables;
  none is missing or doubled (`tmp-recount-matrix/cover.py`).
- **Rule load:** `chat-messager.service.ts` 40 files and 2,284 lines; a test 39 and 2,282;
  `architecture.md` 5 and 272; the corpus 51 files and 2,942 lines (`make -s review-rules PATHS=…`,
  then `wc -l`).
- **341 `(REVIEW)` commits** in history's seven ranges.
- **Churn** 74 / 39 / 28 / 27 holds within 1, but only from the fetched PR heads (73 / 39 / 27 / 27).
  On the tree alone, `git log --follow` gives 5 / 4 / 4 / 5, because `main` keeps squashes.

### Not reproducible as written

- "50 repository paths in backticks (design 39)" (`lab.md:121-122`): no command was recorded.
  Three plausible patterns give 31, 41 and 74 (design 24, 37, 44) (`grep -oE` over `.claude/rules/*/*.md`).

## (2) What reaches an agent

How an instruction file arrives, measured in the transcripts (`verify-tr-reads.md`, "How
instruction files arrive"):
- **always loaded:** an `instructions` attachment at every start, in the main session and in
  every subagent but `web-fetch`;
- **injected:** a `nested_memory` attachment after any tool, `Bash` included, touches a path the
  file's `paths:` matches, or a file in a folder that holds a `CLAUDE.md`;
- **system prompt:** an agent file, at the spawn of that type (not logged);
- **followed link:** a link or a named path that the agent decides to open (no file uses an
  `@` import);
- **no link:** only an agent that goes looking finds the file.

Reach columns: in the grouped era, the transcripts that had the file in context, **implementers /69 ·
Rules reviewers /64 · other reviewers /157** (`tmp-verified/reach_by_role.tsv`). Plus, where
useful, all-time loads, injections [sessions] or fetches from `verify-tr-reads.md`. "Binds" means
the file holds requirements an agent must follow.

| File | Lines (`###`) | How it arrives | Reach | Binds? | Proposed verdict |
|---|---|---|---|---|---|
| `.claude/CLAUDE.md` | 40 | always | every agent (2,724 loads) | yes | keep; it holds the one pointer to the Map |
| `workflow/commits.md` | 71 (7) | always (no `paths:`) | every agent (537 of 539 in the grouped era; 2 general-purpose lacked it) | yes, for whoever commits | binds implementers and the main session; in reviewers it feeds the pushed-commit pull (§4, RC6) |
| `workflow/commit-scope.md` | 22 (2) | always | every agent | yes, same | same; 7 of the 30 chat rejections cite it |
| `memory/MEMORY.md` | 39 | always | every agent (2,732 loads) | the gist only: by my reading 11 of 39 entries bind code work, 17 orchestrate the main session, 3 research, 8 are facts or history | the one way memory reaches an agent (L6) |
| owner's `communication-style.md` | 103 | always (user level) | every agent | binds messages to the owner, which a subagent does not write | outside the project; little binds a subagent |
| owner's `worktrees.md` | 13 | always (user level) | every agent | binds the main session's worktrees | outside the project; little binds a subagent |
| `agents/implementer.md` | 69 | system prompt | 156 spawns | yes | L5 |
| `agents/reviewer.md` | 78 | system prompt | 340 spawns | yes | L5 |
| `agents/researcher.md` | 28 | system prompt | 139 spawns | yes | L5 |
| `agents/shaper.md` | 36 | system prompt | 6 spawns | yes | L5 |
| `application/CLAUDE.md` | 28 | injected | 50 · 14 · 48; 347 [20] | yes | keep |
| `apps/CLAUDE.md` | 38 | injected | 19 · 6 · 25; 220 [19] | yes | keep |
| `kernel/CLAUDE.md` | 32 | injected | 19 · 1 · 22; 155 [18] | yes | keep |
| `packages/CLAUDE.md` | 18 | injected | 15 · 3 · 9; 143 [16] | yes | keep |
| `runtime/CLAUDE.md` | 33 | injected | 6 · 0 · 6; 105 [6] | yes | keep |
| `scripts/CLAUDE.md` | 40 | injected | 7 · 2 · 5; 37 [5] | yes | keep |
| `design/comments.md` | 45 (3) | `**/*.ts`, `Makefile`, `package.json` | 55 · 27 · 53 | yes | reaches both; content per L3 |
| `design/composition.md` | 60 (1) | `**/*.ts` | 59 · 30 · 69 | yes | same |
| `design/minimal.md` | 66 (7) | `**/*.ts` | 55 · 31 · 66 | yes | `less-code-never-fewer-units` says "less code"; the owner's "simple, not short" is only in memory (C01) |
| `design/name-and-body.md` | 68 (2) | `**/*.ts` | 55 · 32 · 53 | yes; `:30` makes the glossary binding on every name | the glossary it binds reaches 13 of 64 Rules reviewers |
| `design/naming.md` | 53 (2) | `**/*.ts`, `package.json` | 61 · 32 · 61 | yes | reaches both |
| `design/naming-groups.md` | 39 (2) | same | 56 · 28 · 50 | yes | same |
| `design/naming-messages.md` | 31 (2) | same | 55 · 22 · 50 | yes | same |
| `design/naming-symbols.md` | 74 (5) | same | 57 · 30 · 59 | yes | same |
| `design/naming-verbs.md` | 63 (2) | same | 23 · 19 · 24 | yes | added 2026-12-15, mid-window |
| `design/rule-conflicts.md` | 18 (1) | `**/*.ts` | 55 · 32 · 52 | yes, the one tie-break | reaches both |
| `design/domain-rules.md` | 41 (3) | `application/**`, `apps/**` | 48 · 24 · 45 | yes | reaches both |
| `design/handlers.md` | 61 (4) | same | 51 · 25 · 43 | yes | same |
| `design/layering.md` | 80 (6) | same | 50 · 27 · 49 | yes | same |
| `design/use-cases.md` | 50 (5) | same | 50 · 21 · 42 | yes | same |
| `design/writes-and-sends.md` | 49 (4) | same | 49 · 22 · 43 | yes | same |
| `design/service-roles.md` | 73 (3) | `application/**` | 14 · 16 · 19 | yes | added 2026-12-15 |
| `design/module-entries.md` | 72 (5) | `application/**`, `kernel/**` | 39 · 21 · 25 | yes | added 2026-12-14; `:38` is stale (the code and `domain-map.md:136` agree) |
| `design/module-imports.md` | 60 (5) | same | 51 · 17 · 32 | yes | four module-* blocks bind on `runtime/`, `packages/` and `apps/queues/` where they never load (`merged.md:823-824`, not re-measured) |
| `design/module-reactions.md` | 38 (3) | same | 48 · 15 · 39 | yes | same |
| `design/modules.md` | 80 (5) | same | 52 · 30 · 50 | yes | same |
| `drizzle/entities.md` | 40 (3) | `kernel/data`, `*/data`, `*/services` | 32 · 14 · 40 | yes; sends the constraint names to `database.md:48-76` | the names bind only in the doc (§3) |
| `drizzle/repositories.md` | 80 (7) | same | 33 · 15 · 46 | yes; its migration policy is in `database.md:371-384` | same |
| `drizzle/where.md` | 51 (3) | same | 33 · 15 · 43 | yes | `:11` sends to the wrong anchor of `database.md` |
| `drizzle/model-rules.md` | 39 (2) | `*/domain`, `*/services` | 38 · 23 · 43 | yes | reaches both |
| `drizzle/models.md` | 62 (5) | same | 35 · 18 · 37 | yes | same |
| `drizzle/row-codec.md` | 44 (2) | same | 33 · 15 · 33 | yes | same |
| `effect/callbacks.md` | 53 (3) | `**/*.ts` | 55 · 21 · 50 | yes | reaches both; implementers fetched it once in 15 sessions, so it acts by injection alone |
| `effect/composing.md` | 77 (5) | same | 56 · 21 · 51 | yes | reaches both |
| `effect/core.md` | 79 (6) | same | 56 · 21 · 54 | yes | same |
| `effect/error-classes.md` | 72 (6) | same | 56 · 19 · 51 | yes | same |
| `effect/errors-and-logs.md` | 43 (4) | same | 55 · 20 · 50 | yes | same |
| `effect/failures.md` | 59 (6) | same | 55 · 20 · 50 | yes | same |
| `effect/functions.md` | 72 (5) | same | 56 · 22 · 52 | yes | same |
| `effect/layers.md` | 80 (4) | same | 57 · 22 · 57 | yes | same |
| `effect/layers-clients.md` | 17 (1) | same | 34 · 15 · 30 | yes | added 2026-12-14 |
| `effect/schemas.md` | 50 (5) | same | 55 · 18 · 52 | yes | reaches both |
| `effect/services.md` | 72 (6) | same | 60 · 24 · 61 | yes | same |
| `effect/style.md` | 80 (8) | same | 56 · 22 · 51 | yes | same |
| `effect/tests.md` | 80 (7) | tests, e2e, `packages/testing` | 47 · 19 · 37 | yes | same; it links `testing.md` whole |
| `effect/test-doubles.md` | 69 (4) | same | 39 · 18 · 33 | yes | same |
| `effect/test-fixtures.md` | 32 (2) | same | 33 · 18 · 26 | yes | same |
| `effect/test-support.md` | 53 (5) | same | 43 · 18 · 33 | yes | same |
| `effect/test-writing.md` | 80 (8) | same | 44 · 19 · 34 | yes | same |
| `alchemy/alchemy.md` | 67 (6) | `runtime/**` | **3** · 12 · 14 | yes, also for `kernel/data` and `packages/aws` | it does not load where it binds (`merged.md:825`); fix its `paths:` |
| `workflow/tooling.md` | 46 (2) | `package.json`, `Makefile`, `.env*`, `kernel/config`, lint, `tsconfig` | 24 · 11 · 34 | yes | reaches both |
| `workflow/claude-md.md` | 72 (4) | `**/CLAUDE.md`, `.claude/**`, `docs/knowledge/**` | 55 · 21 · 42 | yes, for writing instructions | a doc *read* injects it; 23 of the 55 implementers that got the three rules for rules edited no file they govern (`tmp-verified/inj_roles.py`) |
| `workflow/instruction-patterns.md` | 34 (3) | same | 55 · 23 · 40 | same | same |
| `workflow/toolkit.md` | 73 (6) | same | 55 · 21 · 39 | same | same |
| `workflow/pull-requests.md` | 52 (6) | `.github/**` (0 injections) and named in `.claude/CLAUDE.md` | 0 · 2 · 9; 31 fetches, 17 by main | yes, for whoever opens a PR | reaches the main session, which opens PRs |
| `skills/lab/SKILL.md` | 279 | skill, read by `cat`/`sed` (778 fetches; the `Skill` tool once) | 24 · 6 · 11; shapers 5 of 5 | yes (procedure) | L5 |
| `skills/lab/stops.md` | 92 | followed link | 3 · 0 · 21; shapers 5 of 5 | yes (the owner's stops) | reaches shapers and Design reviewers, rarely implementers |
| `skills/review-brief/SKILL.md`, `example.md` | 52, 81 | skill | 1 · 0 · 0 | yes, for the main session's brief | scored by no matrix (`merged.md:887`) |
| `docs/knowledge/architecture.md` | 619 | followed link: the always-loaded Map pointer, 6 rule links, 5 nested `CLAUDE.md`, `SKILL.md:121,243` | 34 · **4** · 36; 2,195 fetches, 97% partial | yes: 3 requirements in no rule, several restated | the project's map (§3) |
| `docs/knowledge/decisions.md` | 2,380 | followed link: 36 instruction files (29 rules) | 39 · 8 · 53; 5,434 fetches, 99.6% partial | yes, mostly restating rules (1,291 lines under sharpen, `merged.md:739`) | the why of decisions (L4) |
| `docs/knowledge/glossary.md` | 686 | followed link: `.claude/CLAUDE.md:35`, `layering.md`, `name-and-body.md:30`, `test-doubles.md:12` | 38 · 13 · 27 | yes, through `name-and-body.md:30` | split (§3) |
| `docs/knowledge/tooling.md` | 698 | followed link: `.claude/CLAUDE.md:19`, 5 rule links, 4 nested `CLAUDE.md` | 25 · **2** · 8 | yes: 6 requirements only here | map of tooling (§3) |
| `docs/knowledge/database.md` | 417 | followed link: 5 rule links | 22 · **1** · 17 | yes: 2 requirement sets only here | map plus why (§3) |
| `docs/knowledge/aws.md` | 369 | followed link: `handlers.md:24`, `runtime/CLAUDE.md` | 16 · **1** · 8 | yes: 1 requirement only here | map plus why (§3) |
| `docs/knowledge/ai.md` | 205 | no instruction file links it (`architecture.md:258`, a code comment) | 16 · 0 · 9 | no unique requirement | map, fixed (§3) |
| `docs/knowledge/testing.md` | 198 | followed link: `tests.md:16`, `SKILL.md:66` | 6 · 0 · 6 | yes: the bug → test table, bound by `SKILL.md:66` | why, its table to a rule (§3) |
| `docs/knowledge/sdd.md` | 185 | followed link: `.claude/CLAUDE.md:30,33`, `toolkit.md`, `SKILL.md:239` | 2 · 0 · 0 | copies of `SKILL.md` | the lab's why, fixed (§3) |
| `docs/knowledge/domain-map.md` | 157 | **no link** from any instruction file | 8 · 1 · 6 | yes: 9 of 13 placement questions in no rule | nothing, or a why page (§3) |
| `docs/knowledge/observability.md` | 37 | **no link** | 2 · 0 · 0 | one boundary (`:29-30`) | map |
| `docs/knowledge/roadmap.md` | 1,448 | followed link: `tests.md` only | 20 · 4 · 10 | open items; some owner deferrals live only here | open items (L6) |
| `memory/<topic>.md`, 39 files | 437 | followed link from the index | **0 · 0 · 0**; shapers 0; 22 of 39 ever read, 26 unread in the last 15 sessions | yes, by my reading 11 bind code work | the owner's word, never read by a coding agent |

### Binding lines that rarely or never reach an agent

1. **The memory topic files** (39 files, 437 lines). No implementer, reviewer or shaper of the
   grouped era read one; only the index line arrives. By my reading, 11 bind code work. Examples:
   `minimal-means-simple-not-short`, `neighbour-before-signature`, `no-compile-time-tests`,
   `prefer-effect-native`, `shape-over-size`, `no-guards-for-unseen-harm` and
   `architecture-rules-not-biome`. The costliest dispute (C01) and three others (C03, C15, C21)
   ended in a memory file, not in a rule.
2. **Requirements held only in `docs/knowledge/`.** Each is read by a quarter to a half of the
   implementers and by 0–2 of 64 Rules reviewers, so the reviewer cannot check what the
   implementer applied:
   - `database.md:48-76`: constraint names, a check never stricter than the brand, the key
     rules. `entities.md:26` sends readers here.
   - `database.md:371-384`: one `init` migration until a deployed database holds data.
   - `tooling.md:110-112`: a data layer's e2e accepts the extreme value and refuses what is just
     past it.
   - `tooling.md:145-153`: an interrupt case for an uninterruptible flow.
   - `tooling.md:515-518`: a workspace dependency gets a tsconfig reference.
   - `tooling.md:561-564`: subtree lines in a PR body.
   - `tooling.md:669`: never `--no-verify`.
   - `tooling.md:676-677`: a new gate gets its CI matrix line.
   - `aws.md:209-210`: a bucket aborts incomplete multipart uploads.
   - `testing.md:141-169`: bug kind → test kind, which `SKILL.md:66` binds.
   - `architecture.md:106-118`: a module reaches its own files through `#<module>/…`, never
     through its entry.
   - `architecture.md:413-480`: "never a check after the read".
   - `architecture.md:519-565`, step 1: the three lenses.
   - `glossary.md`, bound on every name by `name-and-body.md:30`: 38 of 69 implementers, 13 of 64
     Rules reviewers.
3. **Requirements in files no instruction links:**
   - `domain-map.md:83-112`: 9 of 13 placement questions in no rule;
   - `domain-map.md:114-129`, item 1;
   - `observability.md:29-30`.
4. **A rule that misses where it binds:** `alchemy.md` loads only on `runtime/**` and reached 3
   of 69 implementers.
5. **After the cascade cuts links from the rules, these lose their last pointer.** That is 29
   rule links into `decisions.md`, 10 into `tooling.md`, `sdd.md` and `testing.md`, 5 into
   `database.md`, and 3 into `glossary.md`. What then reaches an agent only through the
   `CLAUDE.md` files and `SKILL.md`:
   - `tooling.md › Tests` and `› Environment`;
   - `testing.md`, through `SKILL.md:66` alone;
   - `database.md`, through no instruction file at all.

   So each requirement has to move into a rule before its link is cut.

### Files that reach every agent yet hold little that binds it

1. **The owner's `communication-style.md`** (103 lines): in all 539 grouped-era subagents but `web-fetch`. It
   governs messages to the owner, which subagents do not write; this run's brief, for example,
   waives its status block.
2. **The owner's `worktrees.md`** (13 lines): in all 539. It governs the main session's worktrees.
3. **`MEMORY.md`** (39 lines): in all 539. 25 entries orchestrate the main session or record facts
   and history (`spend-limits-merged`, `desk-panel-repo`, `local-machine-state`,
   `keep-monorepo-setup-branch`, `ui-trends-2027-research`, …). 11 bind code work, as one line
   each, and the text behind those lines never arrives.
4. **`workflow/toolkit.md`, `claude-md.md` and `instruction-patterns.md`** (179 lines together).
   Reading `docs/knowledge/` or `.claude/` injects them: into 55 of 69 implementers, all 5
   shapers, 36 researchers and 29 of 221 reviewers. 23 of the 55 implementers edited no
   `CLAUDE.md`, `.claude/` or `docs/knowledge/` file.
5. **`commits.md` and `commit-scope.md`** (93 lines, 9 blocks) are the borderline case. They bind
   whoever commits, but they also reach all 221 reviewers and 102 researchers. In reviewers they
   are the most-cited source of rejected findings (7 of 30, every one against a pushed commit).

## (3) The knowledge docs under the cascade

| Doc | Becomes | Requirements that must move into rules | Stale (confirmed) |
|---|---|---|---|
| `architecture.md` (619) | **The project's map**. It is the one doc the always-loaded `.claude/CLAUDE.md:8-9` calls the Map, and it holds the folders, the import table, exemplars, guards and checklists. It takes in `domain-map.md`'s facts: the aggregates table, which module hosts which subdomain, and the building block → unit → box table | `:106-118`: a module reaches its own files through `#<module>/…`, never its entry (in no rule, and Biome holds it only on a cycle). `:413-480`: ownership is a field of the `where`, "never a check after the read" (in no rule). `:519-565` step 1: the three lenses, to `modules.md`. The restated use-case requirements (`:336-354`, `:393-411`) and "the map gains a row" (`:163`) become links or go | `:253` (the controller has no `ask` or `retry`); `:355-391` (the use-case example opens a transaction over two modules, against `use-cases.md:36-37` and `writes-and-sends.md:19`); `:395` (`listen` → `.handle`); `:443` (no store at the `services/` root); `:451-452` ("the layers' barrels": none exist, and `:324-325` says so) |
| `domain-map.md` (157) | **Nothing**, or a why page. No instruction file links it, and 8 of 69 implementers read it. Its facts go to `architecture.md` and its why (`:140-157`) to `decisions.md` | `:83-112`, where a new piece goes: items 1–4 and 9–13 are in no rule. `:114-129` item 1: two modules needing one transaction mean a misplaced boundary. `:11-27`, how much modelling each subdomain type gets, to `modules.md` | `:76` (`ChatMessager` is exported); `:73` in part (1 of the 3 is exported). `:136` is **right**: `module-entries.md:38` is the stale side |
| `tooling.md` (698) | **The map of tooling**: commands, environment, catalogs, worktrees, run and debug, TypeScript, LSP, hooks and CI. Also a **measured record**: run timings `:161-313`, which agree with `docs/research/alchemy-native-apps.md:608-610` | The six only-here lines of §2 list 2. Copies to drop: `:15-17`, `:283`, `:461-477`, `:483-484`, `:508`, `:67-70`, `:81`, `:137-144`, `:157-159` | `:3-4`: says its traps also load from `workflow/tooling.md`, which holds none of them |
| `sdd.md` (185) | **The lab's why** and a **measured record** (`:51-69`, `:133-174`) | none of its own: `:22-49` and `:74-100` copy `SKILL.md` and become links | `:30` (its micro criteria lack three of `SKILL.md:76-79`); `:40` (the source says 15× for multi-agent systems, about 4× for one agent); `:47-48` (A29); `:61` "38–65% of rounds are yours" against alchemy-move's 120 of 483 (25%); `:106` (four finished ticket folders remain); `:121` (`chore/monorepo-setup` is kept); R4's start (no `shared-files` commit). 8 figures have no source in the repo (`:55`, `:59`, `:61`, `:62`, `:64`, `:65`, `:66`, `:69`) |
| `testing.md` (198) | **The why of tests**: seams, doubles, data, sources. Mostly portable | `:141-169`, bug kind → test kind, into `tests.md` (the interrupt row is in no rule) | none found; its table is keyed to `test-doubles.md` items (1)–(5) and breaks if they reorder |
| `observability.md` (37) | **The project's map** (what a trace shows, where to look) | `:29-30`, "no module, service or repository holds telemetry code": a boundary no agent sees. Whether it binds is the owner's call | none |
| `database.md` (417) | **The map of data** (code map, a Run's life, stuck Runs, transactions as fact) plus **the why** (Guards' worked cases) | `:48-76` constraint names and key rules → `entities.md`; `:371-384` single `init` → `repositories.md`; `:82-85`, `:118-119` → the entity and model rules; `:129-150`, never a nested `with`, order a `one` relation by the read → `repositories.md`; `:407-417` test requirement → `test-doubles.md`. Copies to drop: `:99-116` (= `row-codec.md:11-32`), `:172-192` and `:218-227` (= `where.md`), `:267-276` (= `row-codec.md:34-43`); `:393-405` merges into `aws.md` | `:184` omits `DateTime` → `Date` (code `kernel/data/data-where.ts:37-44`, `where.md:34`); `:349` "or the use case over it" (A3); `where.md:11` points to › Repositories for what is in › Relations |
| `aws.md` (369) | **The map of the local stand and AWS** plus **the why** (Queues) | `:209-210`, a bucket aborts incomplete multipart uploads → `alchemy.md`. Restated requirement lines in › Queues go | the history at `:63`, to trim. Unconfirmed: `:347` "below AWS's 1,800 s" against Alchemy's 900 s (`Function.ts:437`) |
| `ai.md` (205) | **The map of the language-model wiring** plus vendor facts | none unique | `:114-116`, `:204` (`AnthropicClient.layer` → the code calls `AnthropicClient.make`); `:114-116`, "10 minutes" for every host, where `apps/workers/workers.layer.ts:35-36` says Lambda's `fetch` cuts at 300 s |
| `glossary.md` (686, 93 entries) | **Split.** The domain words stay as the project's glossary: Chat 16 and Usage 10 at `:14-209`, plus Initialized and the Observability facts. The 47 Architecture language entries, 6 Queues entries and 9 Tests entries are the rule set's own vocabulary; they move to the rules that use them, or to one portable vocabulary file of the rule set. 14 are already defined again in a rule | none beyond its role through `name-and-body.md:30`; the naming files use "entry", "part", "kernel", "template" and "fake" without linking it | `:245` `SqsRecord` exists nowhere; `:489-491` a Controller runs the ask (A2's edit list misses it); `:11` links `naming.md` for verbs that are in `naming-verbs.md`; no "Run limit" entry; `:682-686` holds a plan |
| `decisions.md` (2,380) | **The why of decisions**: L4, from its matrix | restated requirements leave (`merged.md:739`) | per its matrix |
| `roadmap.md` (1,448) | **Open items**: L6 | an owner deferral that a reviewer needs lives only here and in chat (C08) | per its matrix |

## (4) Disputes by cost

Costs are from the 30 cases of `verify-tr-disputes.md`: main-session output tokens and owner
messages per range (`tmp-tr-disputes/cost.py`). C01 is moved from RC4 to RC8 (correction 21).
Rejection counts: history recount of 132 records / chat record of 30. Mapping the classes to
root causes is my reading.

| Rank (by owner messages) | Root cause (`merged.md` §4) | Cases | Main tokens | Owner msgs | Rejections (history / chat) | Without C01 |
|---|---|---|---|---|---|---|
| 1 | **8. The owner's word kept beside the rule**, now including memory | 6 (C01, C04, C08, C09, C11, C19) | 224,305 | 48 | owner's word 6 / 5 | 17,653 tokens, 1 owner message |
| 2 | **4. A binding line that does not load where it binds** | 4 (C12, C14, C15, C30) | 27,732 | 11 | – | same |
| 3 | none of the eight (N2–N7) | 6 | 31,662 | 8 | misread 19 / speculative 7 | same |
| 4 | 5. Several tie-breaks | 2 | 13,193 | 7 | 3 / 2 | same |
| 5 | **1. A line without its boundary** | 5 | 28,520 | 6 | **61** / 6, plus 2 of the 13 overrides | same |
| 6 | 7. Code with two styles | 1 | 7,111 | 4 | – | same |
| 7 | **6. Procedure sends findings to Later; passes repeat** | 4 | 7,637 | 0 | 10 / **7, plus 5 repeats** of an already rejected finding | same |
| 8 | 3. One fact in N places | 2 | 1,188 | 0 | – | same; but §3 lists stale copies waiting in `architecture.md`, `database.md`, `glossary.md`, `domain-map.md` and `sdd.md` |
| 9 | 2. An example that breaks a rule | 0 | 0 | 0 | – | same; one stale example confirmed (`architecture.md:355-391`) |

How to read the table:
- **The owner's time goes to RC8 and RC4.** RC8 ranks first only through C01: one case, five
  rewrites of a Shape, 207k tokens and 47 owner messages. In C01 the owner's word ("simple, not
  short") was in memory and in every writer's context as one index line, while the rule
  `minimal.md:12` still says "less code". Without C01, RC4 leads by owner messages (11).
- **The agents' time goes to RC1 and RC6.** These are cheap per case (no owner message) but the
  most frequent. "Does not apply here" is 41% (history's reader) to 52% (the second reader) of recorded rejections. The
  pushed-commit pull is the single most-cited rule in the chat record.
- **RC2 and RC3 cost nothing yet in transcripts**, but the knowledge docs hold the stale copies
  and examples they would act on (§3).

New mechanisms:
- **N8, measured: the implementer and the reviewer hold different lines.** Rule files in context,
  median: implementer 37, Rules reviewer 14, other reviewer 6. Docs: `database.md` 22 of 69
  against 1 of 64; `tooling.md` 25 against 2; `architecture.md` 34 against 4. A line that lives
  in a doc, or in a group a reviewer was not given, binds the writer and not the checker. This
  extends RC4: the line loads for one side only.
- **N9, measured: a read injects rules.** A `Bash` `cat` or `sed` of a matching path injects
  path-scoped rules. So reading the project's map injects 179 lines of rules about writing
  instructions into most implementers, and a `cat` of a `.ts` file pulls in every `**/*.ts` rule.
- **N10, measured: the owner's word lands in memory, whose text no coding agent reads.** C03,
  C15 and C21 each ended with a new memory file. C01 turned on an existing one whose index line
  every writer held. This is RC8 with memory in place of a `Decision:` paragraph.
- **Hypothesis, not measured: three Rules reviewers each hold about a third of the list.** If so,
  a pull between two groups would be visible to the implementer and to no single reviewer. An
  example is R14 (`error-classes.md › errors-flat-and-declared`, effect, against
  `module-entries`, design), rejected twice.
- Kept from `verify-tr-disputes.md`:
  - N2: a standing preference loaded but not checked (C20);
  - N3: a role word against its common meaning (C02);
  - N4: a reviewer's wrong model of a library (C10);
  - N6: building before the design question closed (C22, 15k tokens, 3 owner messages);
  - N7: a workaround built without checking common practice (C24, C29).
- **Already addressed in text:** `reviewer.md:15` now tells a reviewer not to raise "the findings
  already rejected". The 5 repeats in spend-limits predate it or lacked the list in the brief (not
  checked which).

## (5) Still unverified

- **Whether a line in context was followed.** The transcripts show what was in context, not which
  line decided an edit.
- **"In context" for reviewers is approximate.** A rule counts when injected, named by a read
  command, or when its title line appears in a tool result. A rule retitled in the window, or read
  in part below its title, is missed.
- **Every grouping is one reader's:** the classes of rejections, the root causes of disputes, my
  binds / does-not-bind reading of the memory index, and the mapping of rejection classes to root
  causes. No third reader checked them.
- **Rejections not counted:** the ddd-structure ones (about 15, not itemised); those inside
  `Workflow` subagents (the test-organisation run L1–L9, L10's critique); spend-limits L1's 18th
  rejection (L1.6).
- **Not rerun from `merged.md` and `lab.md`:**
  - 88 entries with 52 real (only the 41 groups were recounted);
  - "28 of the 41 groups have a side outside `.claude/rules/`";
  - "21 Later lines in spend-limits L5" and "15 `judgement` Later lines";
  - "146 of the 254 units";
  - 1,291 `decisions.md` lines under sharpen;
  - the neighbour lab's 29 of 68 and 20;
  - the "→ after" columns of `merged.md` §3 on the corrected base.
- **"50 repository paths in backticks":** no recorded command.
- **The three-Rules-reviewers hypothesis** (§4).
- **The injection trigger:** that `Bash` triggers path-scoped injection rests on one session's
  `parentUuid` trace and the live observation here; the docs name only Read, Write and Edit.
  Whether rules are injected again after a compaction was not traced.
- **Agent files** arrive as a system prompt and are not logged, so their lines are in no sum.
- **sdd.md's sourceless figures:** 8 figures written by `8172aa869c`; "four of them a stop's
  question"; the observability branch's ~4,700 lines.
- **Vendor and platform facts:** Lambda's 300 s `fetch` cut, Bun's 360 s, AWS's 1,800 s against
  900 s, the Anthropic prices and the 512-token floor, the upstream issue numbers in `aws.md`;
  `process <queue>` as a span name; whether the repository allows squash merges only.
- **Two collected but unclassified figures:** the "questions to the owner" counts of
  `verify-tr-rejections.md` §5 (spend-limits L2–L9: 132 assistant lines ending "?", 153 owner
  messages, of which 6 point at a rule and 17 at code style or a neighbour, by hand) have no
  history baseline to compare with. And `verify-tr-disputes.md`'s 67 "Отклон…" hits are not
  deduplicated.
