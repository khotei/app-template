# Prompt audit of the Claude Code configuration, 2026-12-23

The report of `/doctor prompt-audit` (request.md, part 249), run by the main session itself: the
audit's guide gives its steps to no sub-agent. Nothing was edited; the proposed diff is at the end.

## Assumptions

- **Project root:** `/Users/v/lab/app-template`, read at the tree of `5fa7ae1e36` plus the
  uncommitted parts 249 to 252 of `request.md`.
- **Scope:** the Claude Code configuration that loads into sessions here, as the command gave it.
- **Target model:** Claude Fable 5.2 (`claude-fable-5-2`), the model that ran the audit, for the
  `CLAUDE.md` files, the rules, the skills and `implementer.md`, which pins no model.
  `reviewer.md`, `shaper.md` and `researcher.md` pin `model: opus` and are read against the
  current Opus.
- **Git history:** used (git 2.54.0; every check of the repository's `.git` passed), through the
  guide's blame and log commands only.
- .env files, credential files, private keys, and a coding agent's settings and MCP files are
  outside this audit, so a prompt or model ID kept in one may not have been checked.
- One recursive search listed matches under `apps/web/node_modules` although it excluded that
  folder: the shell's `grep` here does not honour `--exclude-dir`. Those matches were discarded
  and every code search was run again over an explicit list of the 363 `.ts` and `.tsx` files of
  `application/`, `kernel/`, `packages/`, `apps/`, `runtime/` and `scripts/`.

## Inventory

| What | Files | How it was read |
|---|---|---|
| `CLAUDE.md` | 8: `.claude/`, `application/`, `application/core/chat/`, `apps/`, `kernel/`, `packages/`, `runtime/`, `scripts/` | whole; each named path, make target and code name checked against the tree |
| The lab skill | `SKILL.md`, `init.md`, `step.md`, `review.md`, `branches.md` | whole |
| Other skills | `rules-check/SKILL.md`, `review-brief/SKILL.md` and its `example.md` | whole |
| Agents | `implementer.md`, `reviewer.md`, `shaper.md`, `researcher.md` | whole |
| Rules | 48 files under `.claude/rules/` | 11 whole (`always/`, `workflow/`, `rules-for-rules/`, `deploy/deploy.md`, `principles/deployed-names.md`); the other 37 by every search pattern of the guide, not line by line |
| User level | `~/.claude/rules/communication-style.md`, `worktrees.md` (links into another repository); `~/.claude/skills/rex/SKILL.md` | whole; an edit there would change every project |
| User level, patterns only | `~/.claude/skills/writing-books/SKILL.md`; 15 synced skills under `~/.claude/skills/synced/` | counted by pattern, not read whole |
| Plugins, report only | the 11 `mattpocock-skills` and the `frontend-design` skill this session lists | counted by pattern, not read whole |

Not audited, with the reason: the trees under `.claude/worktrees/` (other checkouts on other
branches); the seven `CLAUDE.md` and `AGENTS.md` files under `repos/` (vendored sources, read-only
here); `.claude/hooks/make-check.sh` (a script, no prompt text); the settings files; the memory
files (not in the scope the command named). There is no `~/.claude/CLAUDE.md`, no
`CLAUDE.local.md`, no `AGENTS.md` of the project, no `commands/`, `agents/` or `output-styles/`
at user level, no managed-policy `CLAUDE.md`, and no instruction file in a folder above the
project.

## Summary

The text carries almost nothing written for older models: no emphasis in capitals, no reasoning
scaffold, no verification ritual, no retired model name, no blanket approval rule; each gate on
the owner's word names its actions. What the audit found is of another kind. One fact of
`application/CLAUDE.md` names two things the code does not hold. Two agents' front matter departs
from the others: `implementer.md` sets no model, so a spawn that passes none runs on the
session's model, which is Fable 5.2 now, against `agent-model-fits-the-task`; `researcher.md`
keeps the `Workflow` tool that `reviewer.md` and `shaper.md` withhold. And the lab skill's densest
clauses are stacks of special cases.

Counts: Group 1 (dated text) 4, all flags; Group 2 (brittle files) 4, one with an edit; Group 3
(tool descriptions) zero; Group 4 two, both on the agents' roster, the rest of the group not
applicable (no code builds a request).

This audit did not run your code or prompts, so it has not measured what any change does on your
project. Test each change before you rely on it.

## Findings

### 1. `application/CLAUDE.md:104-107`: two names the code does not hold

- **Evidence:** "an entity file's shaping values are statics of `<Name>Statement` (`setColumns`,
  the columns an update writes, the repository's own check; `buildEntity`) and, over a bucket,
  `<Name>Object`", said of "user's and usage's `data/`".
- **Pattern:** Group 2, volatile specifics.
- **Why:** no file of the 363 holds `buildEntity`. The one `…Object` class is `FileObject`, at
  `kernel/data/file/file.entity.ts:28`, which is not a module's `data/`; `LlmPriceStatement`
  holds `setColumns` alone.
- **Confidence:** high. **Action:** rewrite, hunk 1. Proposed only, as the guide asks of this row.
  The lab's `Later` already holds it for L4's Shapes.

### 2. `.claude/agents/implementer.md:1-9`: no model and no effort of its own

- **Evidence:** the front matter holds `name`, `description`, `skills` and `hooks`;
  `reviewer.md:7-8`, `shaper.md:7-8` and `researcher.md:6-7` hold `model: opus` and an `effort`.
- **Pattern:** Group 4, the roster; mis-calibrated sub-agents.
- **Why:** a spawn that passes no model takes the agent's definition, else the default, which is
  the parent's model unless a default for sub-agents is configured: Fable 5.2 in this session.
  `agent-model-fits-the-task` allows `fable` only on the owner's word and says a definition's
  front matter decides where a spawn passes nothing. The agent that writes the most code is the
  one with no such default. The guide's section for Fable 5.2 asks to check which model the
  harness runs sub-agents on by default, as they can be a large part of a session's cost.
- **Confidence:** medium. **Action:** add, hunk 2 (`opus` and `medium`, the table's row for code
  to a settled plan that a test catches).

### 3. `.claude/agents/researcher.md:8`: it keeps `Workflow`

- **Evidence:** `disallowedTools: Edit, Write, NotebookEdit, Agent`; `reviewer.md:9` and
  `shaper.md:9` add `Workflow`.
- **Pattern:** Group 4, the roster; Group 2, two files that rule differently on one point.
- **Why:** blame dates the researcher's line to 2026-10-16 and the others' to 2026-12-12 and
  2026-12-16, so it predates them. A researcher cannot start one agent and can start a workflow
  of many.
- **Confidence:** medium. **Action:** flag, as the line is a tool limit. Suggested:
  `disallowedTools: Edit, Write, NotebookEdit, Agent, Workflow`.

### 4. `application/CLAUDE.md:109`: `Keyed` is not what every entity uses

- **Evidence:** "its key required by `Keyed` (one member per key)".
- **Pattern:** Group 2, volatile specifics.
- **Why:** `user.entity.ts:15` and `llm-price.entity.ts:10` use `Keyed`;
  `application/supporting/usage/data/llm-usage.entity.ts:17-18` requires its key by type-fest's
  `SetRequired`.
- **Confidence:** medium. **Action:** flag. Whether the line or the entity changes is a design
  choice; the lab's `Later` holds it for L4's Shapes.

### 5. `.claude/skills/review-brief/SKILL.md:11`: a limit on its own reading

- **Evidence:** "It takes one session's reading, about ten tool calls."
- **Pattern:** Group 1d, limits that may not be real.
- **Why:** the model plans around the limit it is told. Step 3 of the same skill asks for the
  diff of the schema, the contracts, the models and the use cases with a `path:line` on every
  claim, and step 5 for every number from git and every path checked; on a range of a few hundred
  files ten calls do not cover that, so the brief would cite less than it claims. Nothing in the
  repository enforces the number, and the audit cannot tell whether it is meant as a cap.
- **Confidence:** medium. **Action:** flag. Keep it if it is a cap on cost; else remove it, or say
  what the brief may leave unread.

### 6. The lab skill: special cases stacked in single clauses

- **Evidence:** `review.md:17` (one table cell: Hunt "but on docs, config or moves alone that
  change no guard", Design and Outside on three conditions, Outside again on a micro);
  `review.md:19`; `SKILL.md:42-50` (rail 3's count of rounds, with four exceptions in one
  parenthesis); `SKILL.md:137-167` (Every move, step 5).
- **Pattern:** Group 1d, patch accretion; Group 2, the recency trap.
- **Why:** each clause reads as the fix of one incident of a lab (not traced by blame, clause
  by clause), and the skill's Lessons section adds such lines by design. A reader holds a maze
  of cases and slips between them: this session announced
  one commit where `review.md:19` asks a commit for each unit of meaning, and corrected itself
  before building.
- **Confidence:** medium. **Action:** flag. A rewrite into fewer principles would change gates
  the owner set on purpose, the newest on 2026-12-23, and only a replay shows what it does.

### 7. Counts that cap an output

- **Evidence:** `reviewer.md:63` "at most five changes to the shape"; `review-brief/SKILL.md:42`
  "at most three", `:51` "at most 15 lines. Over three screens"; `SKILL.md:104` "at most five
  lines"; `step.md:15` "at most three questions", `:24` "at most 20 lines"; `shaper.md:26` "at
  most three `[Q:ai]`"; `researcher.md:25` "one or two sentences".
- **Pattern:** Group 1f, numeric ceilings.
- **Why:** current models follow a count to the letter. Blame dates every one to November or
  December 2026, so none was tuned against an older model's verbosity; they read as the owner's
  limits on what he reads. One differs: the others say where the overflow goes (`step.md:16`,
  `review-brief/SKILL.md:51`), while a sixth Design candidate is dropped without a trace.
- **Confidence:** low. **Action:** flag. For `reviewer.md:63`, either drop the number, as the
  three ratings already sort the candidates, or ask for the count of those left out.

### 8. `.claude/rules/workflow/agents.md:6` and `:31-33`: facts tied to a model

- **Evidence:** "the main session, which orchestrates them on `opus`"; "at medium effort a review
  against written lines matched high"; "`fable` spends the subscription's limits fastest".
- **Pattern:** Group 2, volatile specifics (a claim with no date; a model's name).
- **Why:** this session runs on Fable 5.2, not on `opus`. The two measurements name no model
  generation, and `opus` moves to the next model at each release, whose effort levels need not
  match the ones the table was tuned on.
- **Confidence:** low. **Action:** flag. The owner decides whether line 6 or the session's model
  is the one meant; the table is checked again at each model release.

### 9. The lab skill's "generic" lines: none is a line to cut

- **Evidence:** the 44 lines of `research/toolkit/generic-lines.md`, each read against the guide's
  rule for deletion (could the model already know this?).
- **Pattern:** Group 2, a skill that explains what the model knows.
- **Why:** 42 are what only the author knows: who does what, what a brief carries, what done
  means, a named check ("run it yourself, judging by the command's exit status"). Two repeat the
  harness's own text: `SKILL.md:16` ("continued by `SendMessage`, not started fresh"), which the
  Agent tool's description says, and `SKILL.md:74-75` ("ask the owner only to decide"), which the
  question tool's says. Copies that agree are not cruft by the guide's keep list.
- **Confidence:** low. **Action:** flag, the two lines alone. The audit and `generic-lines.md`
  agree on no line to cut.

### 10. `~/.claude/rules/communication-style.md:10` and `:61`: hard style rules

- **Evidence:** the line that holds an answer to a simple question to one to three sentences, and
  the line that asks for short sentences with one thought each.
- **Pattern:** Group 1d, the candidates the guide names for Fable 5.2 (hard style rules).
- **Why:** Fable 5.2 follows such rules closely enough to make prose choppy. Line 61 is also the
  text the guide itself recommends for reports, so it stays by the keep list.
- **Confidence:** low. **Action:** flag, no edit; the file binds every project. If answers read
  choppy, line 10 is the one to loosen.

### Report only: plugins and synced skills

- `mattpocock-skills` `code-review/SKILL.md:66` and `:72` hold word caps in the briefs they give.
- `mattpocock-skills` `domain-modeling/SKILL.md` writes `GLOSSARY.md` and `docs/adr/`;
  `.claude/CLAUDE.md:117-119` already overrides it by name, so the two do not conflict.
- Five synced skills hold eight lines with a word of emphasis in capitals; not judged.

### Looked at and left

- Each gate on the owner's word (`SKILL.md:81`, `branches.md:22-38`,
  `destroy-or-expose-only-on-the-owners-word`, `toolkit-replays-on-the-owners-word`) names its
  actions and its reason. Whether a hook or a permission list also enforces the destructive
  commands was not checked: the settings files are outside this audit.
- The lines that start agents (`SKILL.md:11-14`, `init.md:15`, `review.md:37`) say when an agent
  pays and when the session works itself, the form the guide recommends for Fable 5.2.
- Who owns the code: `implementer.md:67` divides the work between the agent and the main session
  and gives no one the design, which the Shape holds; no finding.
- `review-brief/example.md` is one worked example of a fixed format on a neutral domain; kept.

## Not checked

- That `chore/monorepo-setup` exists: the guide allows no git command that lists branches.
- Names of installed tools and libraries, which are not the repository's: the `SubagentHandback`
  matcher of `implementer.md:16`, `rex session new`, `EnterWorktree`, the cut of a workflow's
  result "after its first ~8,000 characters" (`SKILL.md:20`), `--wizard`, `it.effect.fails`,
  `ALCHEMY_FLOCI_IMAGE`.
- The dev-reload figures of `apps/CLAUDE.md:22-24`, which only a measurement shows.
- `communication-style.md` as `review-brief/SKILL.md:28` names it: it is outside the project.

## Proposed diff

Not applied. Hunk 1 is proposed only, whatever the request, as the guide asks of a stale fact.

```diff
--- a/application/CLAUDE.md
+++ b/application/CLAUDE.md
@@ -104,5 +104,5 @@
 - In user's and usage's `data/`: `<Name>Entity` with its `Where` and `Set`, and
   `<Name>Repository`; an entity file's shaping values are statics of `<Name>Statement`
-  (`setColumns`, the columns an update writes, the repository's own check; `buildEntity`) and,
-  over a bucket, `<Name>Object`; orders share the kernel's `EntityOrder`. Besides packages, an
-  entity imports only tables and entities, never a model.
+  (`setColumns`, the columns an update writes, the repository's own check); orders share the
+  kernel's `EntityOrder`. Besides packages, an entity imports only tables and entities, never a
+  model.
```

```diff
--- a/.claude/agents/implementer.md
+++ b/.claude/agents/implementer.md
@@ -5,5 +5,7 @@
   committing it as it builds in green commits by meaning, or its skeleton and then its bodies,
   and reports it.
   Spawned by /lab run. Never pushes or amends.
+model: opus
+effort: medium
 skills:
   - mattpocock-skills:tdd
```

## What to check after a change

- Hunk 1: nothing to run; the search that showed it is above.
- Hunk 2: spawn an `implementer` with no model passed and read which model its report names.
- Findings 5 to 7 change what an agent does only as a replay shows.
