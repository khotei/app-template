# What agents actually read: transcript measurement (tr-reads)

Scope: `/Users/v/.claude/projects/-Users-v-lab-app-template/`, 37 top-level session files, 834 subagent
transcripts (`<session>/subagents/agent-*.jsonl`) and 1,877 workflow-agent transcripts
(`<session>/subagents/workflows/wf_*/agent-*.jsonl`), measured 2026-12-16. The session that runs this
audit (`fdc580cc`, started 2026-12-16 17:43) is excluded from every number below, because its agents read
rules as objects of study. Repository state compared against: `/Users/v/lab/app-template` at `946afc7a05`.

Scripts (all streaming, line by line):
- `tmp-tr-reads/scan.py`: one pass over every transcript; writes `tmp-tr-reads/scan.pkl`. Run: `python3 -I scan.py` (77 s; `done 54222 28636 1324 {'agent': 3465} …` in `tmp-tr-reads/scan.log`).
- `tmp-tr-reads/analyze.py <sessions|full|last15|focus|writes|inj>`, `tmp-tr-reads/extra.py`, `tmp-tr-reads/focus2.py`, `tmp-tr-reads/merged_table.py`: the tables below.

All paths here are relative to `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/`.

## Answer

- **Rules reach every coding agent whether it reads them or not.** A path-scoped rule arrives as a
  `nested_memory` attachment right after any tool touches a matching file, including `Bash` `cat`/`sed`. In
  the grouped-rules era (since 2026-12-11), an `implementer` writing a `.ts` file had on average **1,886
  rule lines from 34 rule files in context** (median 1,979; the tree now holds 51 rule files, 2,942 lines).
  So the rules shape what the agent sees; path scoping narrows little.
- **`docs/knowledge/` is never injected, yet it is read heavily, mostly by implementers, and almost always
  in fragments** (`sed -n a,bp`, `grep`). In the last 15 sessions, implementers fetched `decisions.md` 940
  times, `architecture.md` 661, `aws.md` 552, `tooling.md` 420 and `glossary.md` 264 times. So the ~3,500
  unscored lines of `docs/knowledge/` are read by implementing agents. They do affect agents, as fragments
  chosen by section.
- **Memory topic files are almost never read; only the `MEMORY.md` index is in context**, and it is in
  every agent (2,732 loads, subagents included). 26 of 39 topic files were not read in the last 15 sessions.
- **The transcripts cannot show** whether a rule in context was followed, or why a doc fragment was
  fetched (to follow it, to edit it, or to audit it). See the last section.

## How instruction files arrive (the format, verified)

Each line of a transcript is one JSON event. Tool calls are `assistant` events whose `message.content` holds
items `{type: "tool_use", name, input}`. Results are `user` events with `{type: "tool_result"}` and a
`toolUseResult` (for `Read`: `file.startLine/numLines/totalLines`). Instruction files arrive as `attachment` events:

| Attachment `type` | What it carries | Count (all but audit) | Source |
|---|---|---|---|
| `instructions` | Always-loaded files at the start of every main session and every subagent: `.claude/CLAUDE.md`, the rules without `paths:` (`workflow/commits.md`, `workflow/commit-scope.md`; earlier flat `rules/commits.md`), `memory/MEMORY.md`, the user's `terminal-stack/claude/rules/*.md` | `.claude/CLAUDE.md` 2,724 loads (main 129, agent 772, workflow 1,823); `memory/MEMORY.md` 2,732 | `analyze.py full`; per kind printed by the one-off in the session log |
| `nested_memory` | A path-scoped rule (`content.isRule: true`, with `globs`) or a folder's `CLAUDE.md` (`isRule` absent), injected after a tool touches a matching path | 13,220 events: 9,343 rules, 3,877 `CLAUDE.md`; main 1,222, agent 5,619, workflow 6,379 | `analyze.py inj`; independent check: `grep -rh '"type":"nested_memory"' … \| grep -o '"attachment":{"type":"nested_memory"' \| wc -l` gives 13,232 (12 more: duplicate uuids the script drops) |
| `invoked_skills` | A skill's text re-sent (e.g. after compaction) | `lab` 43, `workflow-authoring` 73 | `analyze.py inj` |
| `read_truncation_notice` | A whole `Read` cut at the token cap | `decisions.md` 1, `roadmap.md` 3 | `analyze.py full` |

Rules did not arrive any other way: only 11 `Contents of …/.claude/rules/…` strings sit inside tool results
or user text, all from probes or library files (`analyze.py inj`, "inline reminders").

**What triggers a path-scoped injection: mostly `Bash`.** In 40 subagents of session `cfb61dd1`, following each
`nested_memory` event up its `parentUuid` chain to the tool result it follows gave `Bash` 533, `Edit` 40,
`Read` 6 (one-off script in this session). Example: `sed -n 1,90p application/supporting/usage/__tests__/…`
was followed by `application/CLAUDE.md`, `design/name-and-body.md`, `design/minimal.md`,
`design/module-imports.md`, `design/writes-and-sends.md` and `design/naming-verbs.md`. Over all transcripts,
the last tool call before an injection was `Bash` 9,992, `Read` 2,298, `Write` 643, `Edit` 240 (`analyze.py
inj`, "trigger tool"; with parallel tool calls this attribution is approximate). The same rule repeats within
one transcript rarely: 994 repeats in 13,220 events (`extra.py`).

Agent files (`.claude/agents/*.md`) arrive as a subagent's system prompt at spawn, which the transcript does
not record as an attachment. Spawns by `subagent_type`: reviewer 340, implementer 156, researcher 139,
general-purpose 130, fork 50, shaper 6 (`analyze.py inj`). The `lab` skill was invoked by the `Skill` tool once;
it is mostly read by `cat`/`sed` of `SKILL.md` (778 reads).

## (1) Per instruction file

How to read the columns:
- "reads" counts deliberate fetches: `Read` (whole, or with `offset`/`limit`) and `Bash` segments whose verb is `cat`, `nl`, `head`, `tail`, `sed`, `grep`, `rg` or `awk` and that name the file.
- "partial" is `Read` with `offset`/`limit`, `sed`, `grep`, `head`, `tail`, `awk`, or `cat … | head`. "whole" is `Read` without them, or `cat`.
- Not counted as reads: `git diff`/`git show` naming the file, `wc`/`ls`, and other commands (python, perl, `for` loops), as well as directory-wide greps (`grep -rn … docs/knowledge`, 2,791 commands).
- Sessions are the 37 top-level sessions; a subagent counts for its parent session.

The command is `python3 -I merged_table.py`; the last 15 sessions are those listed under (2).

| file | lines now | sessions read (all / last 15) | reads all (main/agent/wf) | reads last 15 | of which implementer / reviewer | partial:whole (all) | path-scoped injections all [sessions] | always-loaded |
|---|---|---|---|---|---|---|---|---|
| `.claude/CLAUDE.md` | 40 | 18 / 8 | 247 (17/71/159) | 97 | 36 / 15 | 200:47 | 207 [7] | 2724 |
| `.claude/agents/implementer.md` | 69 | 13 / 8 | 153 (13/42/98) | 52 | 11 / 0 | 101:52 | 0 [0] | 0 |
| `.claude/agents/researcher.md` | 28 | 7 / 3 | 40 (2/7/31) | 16 | 0 / 0 | 18:22 | 0 [0] | 0 |
| `.claude/agents/reviewer.md` | 78 | 13 / 9 | 137 (18/37/82) | 74 | 14 / 1 | 89:48 | 0 [0] | 0 |
| `.claude/agents/shaper.md` | 36 | 3 / 3 | 11 (4/2/5) | 11 | 0 / 1 | 9:2 | 0 [0] | 0 |
| `.claude/rules/alchemy/alchemy.md` | 67 | 6 / 6 | 54 (0/29/25) | 54 | 9 / 19 | 21:33 | 11 [3] | 0 |
| `.claude/rules/design/comments.md` | 45 | 6 / 6 | 47 (1/16/30) | 47 | 16 / 21 | 31:16 | 162 [7] | 0 |
| `.claude/rules/design/composition.md` | 60 | 6 / 6 | 156 (4/80/72) | 156 | 47 / 36 | 72:84 | 159 [7] | 0 |
| `.claude/rules/design/domain-rules.md` | 41 | 6 / 6 | 25 (2/11/12) | 25 | 8 / 6 | 14:11 | 134 [6] | 0 |
| `.claude/rules/design/handlers.md` | 61 | 6 / 6 | 104 (8/71/25) | 104 | 39 / 13 | 79:25 | 132 [6] | 0 |
| `.claude/rules/design/layering.md` | 80 | 7 / 7 | 92 (8/45/39) | 92 | 22 / 18 | 67:25 | 132 [6] | 0 |
| `.claude/rules/design/minimal.md` | 66 | 7 / 7 | 73 (0/41/32) | 73 | 4 / 31 | 28:45 | 163 [7] | 0 |
| `.claude/rules/design/module-entries.md` | 72 | 4 / 4 | 82 (7/53/22) | 82 | 43 / 13 | 52:30 | 74 [3] | 0 |
| `.claude/rules/design/module-imports.md` | 60 | 6 / 6 | 47 (1/30/16) | 47 | 19 / 7 | 33:14 | 128 [6] | 0 |
| `.claude/rules/design/module-reactions.md` | 38 | 4 / 4 | 29 (1/20/8) | 29 | 11 / 5 | 17:12 | 127 [6] | 0 |
| `.claude/rules/design/modules.md` | 80 | 8 / 8 | 118 (6/77/35) | 118 | 39 / 31 | 85:33 | 127 [6] | 0 |
| `.claude/rules/design/name-and-body.md` | 68 | 6 / 6 | 53 (1/25/27) | 53 | 12 / 15 | 29:24 | 163 [7] | 0 |
| `.claude/rules/design/naming-groups.md` | 39 | 4 / 4 | 22 (0/14/8) | 22 | 7 / 7 | 14:8 | 162 [7] | 0 |
| `.claude/rules/design/naming-messages.md` | 31 | 4 / 4 | 34 (2/27/5) | 34 | 16 / 7 | 23:11 | 163 [7] | 0 |
| `.claude/rules/design/naming-symbols.md` | 74 | 6 / 6 | 158 (8/75/75) | 158 | 47 / 43 | 127:31 | 160 [7] | 0 |
| `.claude/rules/design/naming-verbs.md` | 63 | 3 / 3 | 38 (2/28/8) | 38 | 9 / 15 | 30:8 | 69 [3] | 0 |
| `.claude/rules/design/naming.md` | 53 | 7 / 7 | 217 (12/122/83) | 217 | 96 / 33 | 173:44 | 162 [7] | 0 |
| `.claude/rules/design/rule-conflicts.md` | 18 | 6 / 6 | 28 (0/13/15) | 28 | 1 / 11 | 14:14 | 163 [7] | 0 |
| `.claude/rules/design/service-roles.md` | 73 | 3 / 3 | 73 (5/55/13) | 73 | 18 / 31 | 51:22 | 34 [3] | 0 |
| `.claude/rules/design/use-cases.md` | 50 | 7 / 7 | 48 (4/23/21) | 48 | 14 / 6 | 34:14 | 133 [6] | 0 |
| `.claude/rules/design/writes-and-sends.md` | 49 | 5 / 5 | 37 (2/18/17) | 37 | 8 / 4 | 29:8 | 134 [6] | 0 |
| `.claude/rules/drizzle/entities.md` | 40 | 4 / 4 | 24 (1/11/12) | 24 | 3 / 6 | 13:11 | 77 [6] | 0 |
| `.claude/rules/drizzle/model-rules.md` | 39 | 4 / 4 | 46 (1/38/7) | 46 | 15 / 23 | 33:13 | 76 [6] | 0 |
| `.claude/rules/drizzle/models.md` | 62 | 4 / 4 | 23 (0/12/11) | 23 | 8 / 8 | 17:6 | 75 [6] | 0 |
| `.claude/rules/drizzle/repositories.md` | 80 | 7 / 7 | 45 (2/29/14) | 45 | 9 / 13 | 27:18 | 77 [6] | 0 |
| `.claude/rules/drizzle/row-codec.md` | 44 | 4 / 4 | 16 (0/3/13) | 16 | 6 / 2 | 11:5 | 76 [6] | 0 |
| `.claude/rules/drizzle/where.md` | 51 | 5 / 5 | 29 (2/15/12) | 29 | 10 / 11 | 12:17 | 77 [6] | 0 |
| `.claude/rules/effect/callbacks.md` | 53 | 5 / 5 | 19 (2/10/7) | 19 | 1 / 7 | 9:10 | 163 [7] | 0 |
| `.claude/rules/effect/composing.md` | 77 | 6 / 6 | 35 (5/18/12) | 35 | 4 / 11 | 23:12 | 164 [7] | 0 |
| `.claude/rules/effect/core.md` | 79 | 7 / 7 | 62 (1/30/31) | 62 | 17 / 10 | 26:36 | 164 [7] | 0 |
| `.claude/rules/effect/error-classes.md` | 72 | 6 / 6 | 58 (5/38/15) | 58 | 15 / 14 | 42:16 | 163 [7] | 0 |
| `.claude/rules/effect/errors-and-logs.md` | 43 | 5 / 5 | 28 (2/18/8) | 28 | 4 / 11 | 15:13 | 162 [7] | 0 |
| `.claude/rules/effect/failures.md` | 59 | 5 / 5 | 29 (2/20/7) | 29 | 6 / 10 | 14:15 | 162 [7] | 0 |
| `.claude/rules/effect/functions.md` | 72 | 4 / 4 | 62 (3/44/15) | 62 | 20 / 16 | 41:21 | 164 [7] | 0 |
| `.claude/rules/effect/layers-clients.md` | 17 | 3 / 3 | 7 (1/5/1) | 7 | 0 / 5 | 2:5 | 93 [3] | 0 |
| `.claude/rules/effect/layers.md` | 80 | 6 / 6 | 203 (23/101/79) | 203 | 57 / 40 | 142:61 | 161 [7] | 0 |
| `.claude/rules/effect/schemas.md` | 50 | 5 / 5 | 19 (1/7/11) | 19 | 3 / 6 | 13:6 | 162 [7] | 0 |
| `.claude/rules/effect/services.md` | 72 | 7 / 7 | 128 (8/56/64) | 128 | 25 / 33 | 83:45 | 160 [7] | 0 |
| `.claude/rules/effect/style.md` | 80 | 7 / 7 | 34 (0/20/14) | 34 | 8 / 14 | 23:11 | 163 [7] | 0 |
| `.claude/rules/effect/test-doubles.md` | 69 | 5 / 5 | 59 (1/25/33) | 59 | 29 / 16 | 34:25 | 58 [4] | 0 |
| `.claude/rules/effect/test-fixtures.md` | 32 | 4 / 4 | 22 (1/7/14) | 22 | 8 / 7 | 9:13 | 59 [4] | 0 |
| `.claude/rules/effect/test-support.md` | 53 | 7 / 7 | 51 (0/17/34) | 51 | 16 / 12 | 29:22 | 79 [6] | 0 |
| `.claude/rules/effect/test-writing.md` | 80 | 7 / 7 | 77 (1/28/48) | 77 | 33 / 14 | 52:25 | 79 [6] | 0 |
| `.claude/rules/effect/tests.md` | 80 | 7 / 7 | 101 (3/48/50) | 101 | 43 / 19 | 63:38 | 78 [6] | 0 |
| `.claude/rules/workflow/claude-md.md` | 72 | 7 / 7 | 82 (3/57/22) | 82 | 9 / 46 | 50:32 | 184 [6] | 0 |
| `.claude/rules/workflow/commit-scope.md` | 22 | 4 / 4 | 23 (2/13/8) | 23 | 6 / 10 | 10:13 | 0 [0] | 569 |
| `.claude/rules/workflow/commits.md` | 71 | 4 / 4 | 24 (0/13/11) | 24 | 7 / 10 | 17:7 | 0 [0] | 569 |
| `.claude/rules/workflow/instruction-patterns.md` | 34 | 7 / 7 | 55 (1/42/12) | 55 | 7 / 35 | 26:29 | 183 [6] | 0 |
| `.claude/rules/workflow/pull-requests.md` | 52 | 8 / 8 | 31 (17/8/6) | 31 | 0 / 6 | 13:18 | 0 [0] | 0 |
| `.claude/rules/workflow/tooling.md` | 46 | 8 / 8 | 80 (1/42/37) | 80 | 26 / 30 | 59:21 | 53 [6] | 0 |
| `.claude/rules/workflow/toolkit.md` | 73 | 7 / 7 | 54 (10/31/13) | 54 | 2 / 28 | 29:25 | 179 [6] | 0 |
| `.claude/skills/lab/SKILL.md` | 279 | 19 / 9 | 778 (131/200/447) | 561 | 224 / 66 | 692:86 | 0 [0] | 0 |
| `.claude/skills/lab/stops.md` | 92 | 16 / 9 | 169 (23/65/81) | 110 | 8 / 29 | 85:84 | 0 [0] | 0 |
| `.claude/skills/review-brief/SKILL.md` | 52 | 7 / 4 | 45 (2/14/29) | 7 | 1 / 0 | 34:11 | 0 [0] | 0 |
| `.claude/skills/review-brief/example.md` | 81 | 7 / 3 | 21 (1/6/14) | 3 | 2 / 0 | 19:2 | 0 [0] | 0 |
| `application/CLAUDE.md` | 28 | 18 / 9 | 572 (20/329/223) | 197 | 66 / 68 | 383:189 | 347 [20] | 0 |
| `apps/CLAUDE.md` | 38 | 19 / 9 | 540 (33/221/286) | 261 | 105 / 65 | 337:203 | 220 [19] | 0 |
| `docs/knowledge/ai.md` | 205 | 14 / 6 | 397 (44/146/207) | 135 | 92 / 15 | 367:30 | 0 [0] | 0 |
| `docs/knowledge/architecture.md` | 619 | 23 / 11 | 2195 (82/986/1127) | 1262 | 661 / 174 | 2127:68 | 0 [0] | 0 |
| `docs/knowledge/aws.md` | 369 | 20 / 9 | 1244 (33/411/800) | 916 | 552 / 66 | 1219:25 | 0 [0] | 0 |
| `docs/knowledge/database.md` | 417 | 21 / 9 | 1172 (63/558/551) | 380 | 169 / 64 | 1140:32 | 0 [0] | 0 |
| `docs/knowledge/decisions.md` | 2380 | 25 / 11 | 5434 (261/2630/2543) | 2683 | 940 / 324 | 5412:22 | 0 [0] | 0 |
| `docs/knowledge/domain-map.md` | 157 | 3 / 3 | 51 (0/36/15) | 51 | 19 / 10 | 47:4 | 0 [0] | 0 |
| `docs/knowledge/glossary.md` | 686 | 21 / 9 | 1538 (99/768/671) | 723 | 264 / 157 | 1496:42 | 0 [0] | 0 |
| `docs/knowledge/observability.md` | 37 | 15 / 7 | 171 (1/44/126) | 80 | 53 / 5 | 154:17 | 0 [0] | 0 |
| `docs/knowledge/roadmap.md` | 1448 | 25 / 11 | 1992 (275/575/1142) | 912 | 291 / 87 | 1980:12 | 0 [0] | 0 |
| `docs/knowledge/sdd.md` | 185 | 19 / 10 | 360 (44/98/218) | 130 | 30 / 3 | 329:31 | 0 [0] | 0 |
| `docs/knowledge/testing.md` | 198 | 8 / 5 | 70 (3/20/47) | 66 | 22 / 12 | 64:6 | 0 [0] | 0 |
| `docs/knowledge/tooling.md` | 698 | 23 / 10 | 1399 (83/399/917) | 731 | 420 / 94 | 1378:21 | 0 [0] | 0 |
| `kernel/CLAUDE.md` | 32 | 20 / 10 | 411 (12/187/212) | 218 | 82 / 60 | 247:164 | 155 [18] | 0 |
| `packages/CLAUDE.md` | 18 | 15 / 9 | 241 (6/91/144) | 131 | 45 / 40 | 129:112 | 143 [16] | 0 |
| `runtime/CLAUDE.md` | 33 | 5 / 5 | 486 (24/145/317) | 486 | 230 / 92 | 296:190 | 105 [6] | 0 |
| `scripts/CLAUDE.md` | 40 | 5 / 5 | 116 (5/24/87) | 116 | 53 / 45 | 58:58 | 37 [5] | 0 |

Files no longer in the tree also carried weight until 2026-12-11, when rules moved into group folders
(commit `341ef8c23a`; first grouped injection 2026-12-11T18:30, last flat one 18:22, `scan.pkl` query in
this session). For example, `.claude/rules/claude-md.md` was injected 691 times, `effect-style.md` 589,
`naming.md` 588, `effect-services.md` 585 and `effect.md` 584 (`analyze.py full`, second table). So the
"sessions read" of a grouped rule counts only the 9 sessions since then.

Share of partial reads for `docs/knowledge/` (all sessions but audit, `analyze.py full`):
- `decisions.md`: 5,412 partial to 22 whole (99.6 %).
- `architecture.md`: 2,127 to 68 (97 %).
- `roadmap.md`: 1,980 to 12.
- `glossary.md`: 1,496 to 42.
- `tooling.md`: 1,378 to 21.
- `aws.md`: 1,219 to 25.
- `database.md`: 1,140 to 32.
- `ai.md`: 367 to 30.
- `sdd.md`: 329 to 31.
- `observability.md`: 154 to 17.
- `testing.md`: 64 to 6.
- `domain-map.md`: 47 to 4.

Rule files and folder `CLAUDE.md`s are read whole far more often, for example `design/composition.md` 72 to 84
and `runtime/CLAUDE.md` 296 to 190. The `Grep` tool was never used; the agents ran `grep` and `sed` through
`Bash` (mode totals: `bash_partial` 23,275, `bash_whole` 4,020, `read_whole` 824, `read_partial` 644;
`analyze.py inj`).

Who reads, in the last 15 sessions (`extra.py`): of 14,994 reads, `implementer` 5,832, `reviewer` 2,825,
`workflow-subagent` 2,257, `researcher` 2,019, main sessions 911, `general-purpose` 881.

## (2) Files never or almost never read in the last 15 sessions

The last 15 sessions by start time, audit session excluded: `844c0684` (2026-11-29), `82831787`,
`974c6137`, `66eaeea2`, `a60c5e8e`, `6aa3deb5`, `c6f60a90`, `a5e7011f`, `24131e9f`, `62a6e01b`, `d28cd0f1`,
`494d4f1f`, `36b48813`, `cfb61dd1` and `c75a9482` (2026-12-16) (`analyze.py last15`). Four of them read
none of these files: `66eaeea2` (nvim plugin), `c6f60a90`, `a5e7011f` (Signal) and `24131e9f`
(`analyze.py sessions`).

- **Rules, agents, skills, `CLAUDE.md`, `docs/knowledge/`: no current file went unread.** Every one of the 78
  was fetched in at least 3 of the 15 sessions (`analyze.py last15`, NEVER and RARE lists hold only memory files).
- The least fetched in the last 15 sessions:
  - `review-brief/example.md`: 3 reads.
  - `effect/layers-clients.md`: 7 reads, 0 by implementers.
  - `review-brief/SKILL.md`: 7 reads.
  - `shaper.md`: 11.
  - `researcher.md`: 16.
  - `drizzle/row-codec.md`: 16.
  - `effect/callbacks.md` and `effect/schemas.md`: 19 each.

  These rules still reach agents by injection, for example `effect/callbacks.md` 163 times in 7 sessions.
- Rules that implementers almost never fetched themselves in the last 15 sessions, but that are injected:
  - `design/rule-conflicts.md`: 1 implementer read, 163 injections.
  - `effect/callbacks.md`: 1 read, 163 injections.
  - `effect/layers-clients.md`: 0 reads.
  - `workflow/toolkit.md`: 2 reads.
  - `workflow/pull-requests.md`: 0 reads, never injected.
  - `design/minimal.md`: 4 reads.
  - `effect/composing.md`: 4 reads.
  - `effect/errors-and-logs.md`: 4 reads.

  Source: `roles.md`, the last-15 table.
- **Memory:** 26 of 39 topic files were not read in the last 15 sessions:
  - `approval-gate-purpose`
  - `ask-only-critical`
  - `bun-lint-ticket`
  - `cross-audit-before-planning`
  - `decisions-are-situational`
  - `define-concepts-precisely`
  - `design-hierarchy-and-reach`
  - `desk-panel-repo`
  - `effect-structure-todo`
  - `everything-provisioned-automatically`
  - `experiments-as-draft-prs`
  - `flatten-effect-chains`
  - `keep-monorepo-setup-branch`
  - `local-machine-state`
  - `minimal-means-simple-not-short`
  - `no-ask-list-commands-in-agents`
  - `no-compile-time-tests`
  - `no-guards-for-unseen-harm`
  - `no-tool-blocking`
  - `one-commit-per-issue`
  - `pr-comments-signed-claude`
  - `prefer-effect-native`
  - `research-reads-page-images`
  - `spend-limits-merged`
  - `token-cuts-threshold`
  - `workflow-briefs-quote-owner`

  Read at least once ever: 22 of 39 (`merged_table.py`). Outside main sessions, the current topic files were
  read only by researchers and workflow agents in research or audit runs. No reviewer read one, and
  implementers read two topic files that no longer exist, once each (one-off `scan.pkl` query in this session). Their only path
  into an agent is the one-line entry in `MEMORY.md`, loaded into every agent (`instructions`, agent 779,
  workflow 1,823).

## (3) The fragments fetched from the four large docs

Method (`focus2.py`):
- Outline greps (`grep -n "^## \|^### "`) are counted apart.
- For every other partial fetch, the script takes up to 3 content lines of its result, finds them in today's
  file and names the enclosing `##`/`###` heading.
- A fragment whose text is no longer in the file is counted as "no longer present". Most are, because these
  docs were rewritten often.

- **`decisions.md`** (2,381 lines, 54 headings):
  - Fetches: 3,437 partial; 500 outline greps.
  - Located in today's text: 888. Text no longer present: 2,030.
  - Most fetched: (top: the intro and index) 132; `### One kernel` 80; `### Composition: wrap or compose` 48; `### Use cases above the modules` 47; `### A module's layers` 40; `### The API contract in rest-api` 37; `### Events as queue messages` 32; `### Modules by capability` 26; `### Tests in their folders` 25; `### State from the newest Run` 24; `### Models with variants` 23; `### Rules as pure functions` 22.
  - Implementers lead on composition, use cases, a module's layers, the API contract and rules as pure functions.
  - 4 of 54 sections were never fetched by range.
  - The commonest commands: `grep -n "^## \|^### " docs/knowledge/decisions.md` 245, `sed -n 1,24p` 16.
- **`architecture.md`** (620 lines):
  - Fetches: 1,300 partial; 66 outline greps; 493 located.
  - Most fetched: `## The three rings` 106; `## Dependency rules` 83 (implementer 35); `## Where things live` 76 (implementer 54); top 65; `## Add a new entity` 44; `## Imports: #<workspace>/ vs @app-template/` 23; `## Boundary guards` 21; `## A use case` 21; `## Add a database, bucket or queue client` 20.
- **`roadmap.md`** (1,449 lines):
  - Fetches: 1,161 partial; 100 outline greps; 310 located.
  - Most fetched: `## Later` 28; `### 7. web-app` 27; `### 9. aws-deployment` 24; `### 33. security-hardening` 20; `### 37. dev-as-deploy` 19; `## Tickets` 18; `### From the design audit of 2026-11-19` 17.
  - Main sessions and researchers read it more than implementers do.
- **`glossary.md`** (687 lines, 6 headings):
  - Fetches: 890 partial; 356 located.
  - Most fetched: `## Architecture language` 171 (implementer 55, workflow agents 68); `## Chat` 107; top 24; `## Usage` 22; `## Tests` 18; `## Queues` 8; `## Observability` 6.

Reading and editing overlap:
- Of 360 implementer transcripts, 208 fetched `decisions.md`, and 48 of those 208 also edited it (`focus2.py`).
- Edit/Write calls on `docs/knowledge/` by implementers: `decisions.md` 144, `roadmap.md` 42, `database.md` 30, `architecture.md` 28.
- Part of the implementers' fetches serve the edit the lab asks for, not guidance. Edits made with `perl` or `python` are not in these counts.

## (4) Rule lines in context when an implementing subagent writes a `.ts` file

Method (`scan.py`, `extra.py`):
- For each subagent, the script sums the lines of the distinct rule files in its context at each
  `Write`/`Edit`/`MultiEdit` of a `.ts` file. Three sources count:
  - injected `nested_memory` rules;
  - always-loaded rules from `instructions`;
  - rule files the agent itself read whole by `Read` or `cat`.
- A file both injected and read counts twice, since it sits in the context twice.
- Line counts come from the attachment text, without the YAML front matter.
- Subagents compacted only once in all transcripts, so nothing was dropped.

| Implementer `.ts` writes | writes | agents | mean rule lines | median | from injections | always-loaded | read by agent | mean rule files |
|---|---|---|---|---|---|---|---|---|
| all sessions | 873 | 183 | 1,005 | 838 | 786 | 64 | 155 | 15.4 |
| grouped-rules era (since 2026-12-11) | 180 | 47 | **1,886** | 1,979 (p10 720, p90 2,642) | 1,609 | — | — | **34.1** |
| session `62a6e01b` (12-12) | 13 | 6 | 1,868 | 1,909 | 1,673 | 91 | 104 | 35.9 |
| session `494d4f1f` (12-13) | 99 | 21 | 2,143 | 2,188 | 1,831 | 92 | 220 | 38.9 |
| session `cfb61dd1` (12-16) | 30 | 4 | 2,187 | 2,588 | 2,015 | 93 | 79 | 40.5 |
| session `82831787` (11-29, flat rules) | 232 | 71 | 627 | 647 | 465 | 51 | 111 | 8.0 |

Besides the rules, every such agent also had in context:
- `.claude/CLAUDE.md` plus folder `CLAUDE.md` files: 75 to 95 lines.
- `MEMORY.md`: 79 to 93 lines in these sessions.
- the user's two global rule files: 116 lines.

Writes made with no path-scoped rule injected yet: 55 of 873 implementer writes, 120 of 378 workflow-agent
writes (`analyze.py writes`). Other writers of `.ts`:
- workflow agents: mean 502 rule lines, 8.4 files;
- `general-purpose`: mean 650 lines.

Reading: since the regrouping, an implementer at a `.ts` write carries about two thirds of all rule files
(34 of 51) and about two thirds of all rule lines (1,886 of 2,942). It is about three times the flat era's
627 lines in `82831787`. So a duplicated or conflicting line in any rule file is very likely to be in front
of both the implementer and the reviewer.

## What the transcripts cannot show

- **A rule in context is not a rule followed.** The transcripts show what text was in the context window, not
  which line decided an edit. Agreement between implementer and reviewer can only be measured by outcomes
  (findings, rejections), not by these counts.
- **Why a doc fragment was fetched.** A `sed -n 760,805p docs/knowledge/decisions.md` looks the same whether
  it guides code, prepares an edit, or feeds an audit. Workflow agents (`workflow-subagent`, 2,257 reads in
  the last 15 sessions) have no role in their metadata. Some implement and many audit; they are not split.
- **The agent file itself**: `.claude/agents/<type>.md` is the subagent's system prompt and is not logged as an
  attachment, so its lines are not in the (4) sums.
- **Main sessions after compaction**: 95 compactions in main sessions. Whether path-scoped rules are re-injected
  after one was not traced.
- **Heuristic parsing**: `Bash` commands are split with `shlex`, and the verb is taken from each segment.
  Shell variables (`$f`), loops and heredocs can hide a file, so "reads" undercount loops. 7,988 `bash_other`
  segments (python, perl, `diff`, `cp`, `echo`) are excluded. Fragment-to-section mapping finds only 30 % of
  `decisions.md` fragments in today's text; the rest refer to text since rewritten.
- **Counts are of fetches, not of distinct content**: one agent's ten `sed` ranges count ten.

## Proposed verdicts on the owner's three "not verified" items

These are proposals; the owner decides.

1. "All numbers are the agents' count": not addressed here. This measurement gives first-hand counts only
   for reads and injections.
2. "The other files of `docs/knowledge/` are not scored": **they do affect agents.**
   - Implementers fetch them more than any other role does: in the last 15 sessions, 940 fetches of `decisions.md`, 661 of `architecture.md`, 552 of `aws.md` and 420 of `tooling.md`.
   - They fetch fragments by section, and `architecture.md`'s `Where things live`, `Dependency rules` and `The three rings` and `glossary.md`'s `Architecture language` lead.
   - Scoring those sections first would cover the most-read lines.
3. "Rejections of findings stayed in chat": not measurable from read counts. A separate pass would have to
   search main-session user turns for rejections.
