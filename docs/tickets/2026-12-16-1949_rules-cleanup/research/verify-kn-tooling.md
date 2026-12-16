# kn-tooling: tooling.md, sdd.md, testing.md, observability.md scored by section

Repo: /Users/v/lab/app-template at 7d7465eec5 (branch docs/rules-cleanup). A unit is a `##` or
`###` section. Every line number is HEAD's.

## 0. How an agent is reached (the yardstick)

From the Claude Code docs (https://code.claude.com/docs/en/memory, fetched 2026-12-16):

- `.claude/CLAUDE.md` and rules without `paths:` load at launch ("Rules without `paths`
  frontmatter are loaded at launch with the same priority as `.claude/CLAUDE.md`").
- A nested `CLAUDE.md` loads "once Claude reads, writes, or edits another file in that
  subdirectory".
- "A path-scoped rule loads when Claude uses the Read, Write, or Edit tool on a matching file."
- A Markdown link is not an import: only `@path` expands; for a file named in words "Claude sees
  [it] only if it decides to open the file".

So a link only offers a doc; the agent must choose to open it. A unit with no link reaches an
agent only if the agent reads the whole file.

Inbound links (`git -C /Users/v/lab/app-template grep -n '<file>.md' -- .claude '*CLAUDE.md'`):

| From | Line | Target | Loaded |
|---|---|---|---|
| .claude/CLAUDE.md | 19 | tooling.md#add-a-dependency | always |
| .claude/CLAUDE.md | 30 | sdd.md (whole) | always |
| .claude/CLAUDE.md | 33 | sdd.md#roadmap-and-history | always |
| rules/effect/errors-and-logs.md | 42 | tooling.md#tests | path `**/*.ts` |
| rules/effect/layers-clients.md | 15 | tooling.md#environment | path `**/*.ts` |
| rules/effect/test-writing.md | 79 | tooling.md#environment | path tests |
| rules/effect/tests.md | 12 | tooling.md#tests | path tests |
| rules/effect/tests.md | 16 | testing.md (whole) | path tests |
| rules/workflow/tooling.md | 33 | tooling.md#environment | path package.json, Makefile, .env*, kernel/config, biome, .misc/lint, tsconfig |
| rules/workflow/tooling.md | 46 | tooling.md (whole) | same |
| rules/workflow/toolkit.md | 10 | sdd.md (whole, as a path in backticks) | path CLAUDE.md, .claude/**, docs/knowledge/** |
| rules/workflow/toolkit.md | 16, 40 | sdd.md#evaluating-the-toolkit | same |
| skills/lab/SKILL.md | 66 | testing.md › How bugs are caught | skill step (`hard` pass) |
| skills/lab/SKILL.md | 239 | sdd.md#why-each-part | skill step (Rules reviewers) |
| application/CLAUDE.md | 24 | tooling.md#tests | nested, on demand |
| apps/CLAUDE.md | 15, 38 | tooling.md#tests | nested, on demand |
| packages/CLAUDE.md | 18 | tooling.md#add-a-package | nested, on demand |
| runtime/CLAUDE.md | 5 | tooling.md#run-and-debug | nested, on demand |
| (none) | | observability.md | `git grep` exit 1 |

Also outside `.claude`: Makefile:51 names tooling.md › Worktrees in a comment; README.md links
16 tooling.md anchors, 1 sdd.md and observability.md (README.md:278); docs/knowledge files link
tooling.md 15 times (`git grep -o -E '(tooling|sdd|testing|observability)\.md#[a-z0-9-]+'`).

Count: 10 of the 21 link lines above sit in rules. Under the owner's cascade ("no link, no path,
no symbol of this application" in a rule) those 10 go, and what remains is 3 in
`.claude/CLAUDE.md`, 5 in nested `CLAUDE.md` files and 2 skill steps.

## 1. tooling.md (698 lines, 17 units)

Units reached by an anchor: 5 of 17 (Tests, Environment, Add a dependency, Add a package, Run and
debug). The other 12 have only the whole-file link of workflow/tooling.md:46.

| # | Unit (lines) | Reach | Kind | Also stated in, agree? | Verdict |
|---|---|---|---|---|---|
| T1 | Intro 1-6 | whole-file only | fact; one doc-writing requirement ("a doc says 'the pinned version'") | :3-4 says its "traps for agents also load from" workflow/tooling.md; that rule holds 2 traits (service-reads-its-settings, guard-change-seen-red), neither a trap from this file | fix (:3-4 wording) |
| T2 | Commands 8-47 | whole-file only | project fact; requirements "a lint rule is written only there" (:19-20), e2e only via `make test-e2e`, one at a time (:37-40) | `.claude/CLAUDE.md:15-17` "Run everything through make… `make check` passes before work is reported" = :15-17 "before every commit and step report": agree. `make help`: `check` "Run every gate, the cheapest first", deps `api-client-check typecheck link-check migration-check sh-lint doc-lint lint test` (Makefile:127); Docker for sh-lint, link-check, test-e2e: agrees with :11-13 | keep; the single-test command (:34) is the one line a test-writing agent needs and no test rule links it |
| T3 | Tests 49-159 | 6 anchor links (rules ×2, nested CLAUDE.md ×3, plus decisions/aws/architecture) | mixed: facts (folders, aliases, vitest projects, suite table, globalSetup, StandTest) + requirements | see 1a | move two requirements to rules; merge copies; keep facts |
| T4 | Run and debug 161-313 | runtime/CLAUDE.md:5 | fact, procedure, measured result | measured 408 ms / 398 ms / 2.3-4.4 s / 3.95 s = docs/research/alchemy-native-apps.md:608-610: agree. "Never run `alchemy` yourself" (:283) = runtime/CLAUDE.md:25 "never call `alchemy` … directly" and shaper.md:27: agree. MODE list = `make help` app-start: agree | keep; option: cut the 47-line command trace :227-273, which scripts/stage/stage-command.ts:39-67 reproduces, keeping its "why each step" paragraph :275-285 |
| T5 | Worktrees 315-364 | Makefile:51 comment only | fact, procedure | `make help` worktree / worktree-remove: agree; SKILL.md:142-144 `make worktree NAME=<slug> KEEP=1`: agree | keep |
| T6 | Environment 366-477 | 4 anchor links (layers-clients:15, test-writing:79, workflow/tooling:33, decisions) | fact; "Reading settings" :461-477 is a requirement | = workflow/tooling.md:14-33 service-reads-its-settings and layers-clients.md:10-17 client-takes-settings-from-its-caller: agree (layerConfig for a client, layerFromConfig for a service, both in code: user-run-limit.ts:22) | merge: drop :461-477's requirement text, keep the value's path and who-reads-which-key |
| T7 | Catalogs 481-500 | none | fact + requirement (unnamed `catalog:` not used) | `.claude/CLAUDE.md:18-19`: agree; package.json catalogs: tools, runtime, typescript, effect, effect-aws, drizzle, alchemy; bunfig.toml `exact = true` | keep |
| T8 | Add a dependency 502-518 | `.claude/CLAUDE.md:19` (always) | procedure; one requirement only here: a workspace dep also gets a tsconfig reference, "no gate catches" it (:515-518) | CLAUDE.md:18 `bun add [-d] --catalog=<namespace> <pkg>@<exact>` = :508: agree | keep |
| T9 | Add a workspace 520-537 | none | procedure | kernel/tsconfig.json exists | keep |
| T10 | Add a package 539-549 | packages/CLAUDE.md:18 | procedure | none | keep |
| T11 | Upgrade versions 551-569 | none | procedure; requirement only here: a vendoring PR's body carries one prefix's `git-subtree-*` pair (:561-564) | targets `outdated`, `api-snapshot`, `vendor-effect/drizzle/alchemy` exist (`make help`); `git grep subtree -- .claude '*CLAUDE.md'` → none; pull-requests.md silent | keep; option: move the PR-body line to pull-requests.md |
| T12 | TypeScript 571-604 | none (database.md:191) | fact | tsconfig.base.json:28 exactOptionalPropertyTypes true, :43-44 unstable/experimental "suggestion", :46 preferEffectNumber "error", :48 includeSuggestionsInTsc false; `ignoreEffectWarningsInTscExitCode` is set nowhere, default false (node_modules/@effect/tsgo/schema.json): "stays false" holds by default; Makefile:170 comment on `bun check` agrees | keep |
| T13 | Claude Code's LSP 606-634 | none | fact (setup) | .claude/settings.json: extraKnownMarketplaces `./.misc/claude`, tsgo-lsp true, typescript-lsp false; .misc/claude/.claude-plugin/marketplace.json tracked | keep |
| T14 | Postgres MCP 636-652 | none | fact (setup) | .mcp.json `postgres` → .misc/claude/postgres-mcp.sh: exists | keep |
| T15 | Libraries' agent files 654-657 | none | fact | settings `claudeMdExcludes: ["**/node_modules/**"]`: agree | keep |
| T16 | Git hooks and CI 659-678 | none | fact + 2 requirements only here: never `--no-verify` (:669); a new `check` gate needs its CI matrix line (:676-677) | .husky/pre-commit = `make typecheck` + `bunx biome check --staged --no-errors-on-unmatched`; .husky/pre-push = `make test`: agree with table. ci.yml:24-32 matrix = check's 8 prerequisites with `test` as `test-unit`: agree. `--no-verify` in no rule, CLAUDE.md, SKILL or agent; settings deny list empty | move the 2 requirements to a rule (workflow) |
| T17 | Troubleshooting 680-698 | architecture.md:586 only | fact | none | keep |

### 1a. tooling.md › Tests, line by line against the rules

| Line | Statement | Rule | Agree? |
|---|---|---|---|
| 67-70 | a test mirrors its source path; a module folder holds no test | design/modules.md:40 "a test mirrors its…" | agree; "module folder holds no test" only here |
| 81 | a unit test mocks each repository with `Layer.mock` | effect/test-doubles.md:39-41 | agree |
| 110-112 | data layer's e2e accept a check's extreme value and refuse what is just past it | none (`git grep -i -E 'just past|extreme value' -- docs .claude '*CLAUDE.md'` → only tooling.md:111-112) | requirement held only here |
| 137-139 | tests in a file concurrent; journey opts out | effect/test-support.md:36-37; vitest.config.ts:4 | agree |
| 140-144 | `TestClock` per `it.effect`; shared `layer(…)` moves neighbours' time | effect/test-support.md:42-45 | agree |
| 145-153 | an `Effect.uninterruptible` flow has a case that interrupts it, with the `Deferred` / `startImmediately` steps | tests.md:24 lists "an interrupt" as an edge case only; `grep -E 'uninterruptible|startImmediately|Deferred' .claude/rules/effect/*.md` → none | requirement and procedure held only here |
| 157-159 | errors compared by encoded form, `assertSchemaEquals` | effect/test-writing.md:46-52 | agree (both unprobed, merged.md "Claims nobody verified") |

Named things exist: every symbol checked by `git grep -l <sym> -- '*.ts' ':!repos'` has ≥1 file
(assertSchemaEquals 25, recordSpawner 7, layerTerminalTest 3, layerS3BucketTest 4, createQueue 4,
PgClientTest 8, DatabaseClientTest 12, flipSqlError 7, StandTest 3, encodeRow 12, ApiRoutesLayer 2,
buildPorts 3, logSource 4, AppEnvKey 4, AlchemyStageKey 4, HtmlServerVite 2); files exist
(vitest.config.ts, runtime/app.e2e.stack.ts, runtime/common/app-env.ts, kernel/config/app-env.ts,
apps/api/api.layer.ts, apps/web/vite.config.ts, docs/research/alchemy-native-apps.md); the
scripts' commands start-app, test-e2e, refresh-llm-price, reset, deploy-app, create-worktree,
remove-worktree each have a `*.command.ts` under scripts/.

## 2. sdd.md (185 lines, 8 units)

Units reached by an anchor: 3 of 8 (Why each part, Roadmap and history, Evaluating the toolkit).
The whole file is offered by the always-loaded `.claude/CLAUDE.md:30` ("Why it is cut so").

| # | Unit (lines) | Reach | Kind | Also stated in, agree? | Verdict |
|---|---|---|---|---|---|
| S0 | Intro + diagram 1-20 | CLAUDE.md:30 (whole) | why | CLAUDE.md:28-31 (lab trigger, typo/version bump/doc fix exempt): agree | keep |
| S1 | Micro or macro 22-49 | none by anchor | requirement copy + why | table :30 micro "one session, nothing new another process reads, every choice settled" vs SKILL.md:76-79, which adds "at most ~400 changed lines", "no new dependency", "a signature the owner can write now": incomplete copy. :47-48 "its commit shown to you before its review" is merged.md A29. :40 "agents spend about 15× a chat's tokens": the cited page says "agents typically use about 4× more tokens than chat interactions" and "multi-agent systems use about 15× more tokens than chats" (WebFetch of the URL). `subagentPromptCacheTtl: "1h"` in settings: agree | fix (:40 wording; :47-48 per A29); merge the table into a link to SKILL.md › Micro or macro |
| S2 | Why each part 51-69 | SKILL.md:239 | why + measured results + history | SKILL.md:236-238 repeats the 1.9× evidence; commit c7f5c35cb9 body has "1.4–1.5×" where sdd.md:64 says "1.4×". :60 "~400 lines" = SKILL.md:44: agree | keep as why; fix the unsourced numbers (section 2a) |
| S3 | Minimal, right, hard 74-100 | none by anchor | requirement copy + why | :76-84 vs SKILL.md:60-70 (passes, `Later`, "Never deferred: a security hole, a loss of stored data, an irreversible contract"): agree nearly word for word | merge: keep "Where it comes from" and the risk paragraph; link SKILL for the rule |
| S4 | Roadmap and history 102-121 | CLAUDE.md:33 | fact/requirement | :106 "A finished ticket's folder is removed" vs `ls docs/tickets`: 2026-11-08-1505_lambda, 2026-11-16-1401_shared-files, 2026-11-29-1013_alchemy-move, 2026-12-13-1450_spend-limits remain (merged.md conflict, owner O7). :121 "deleted on merge" vs `git ls-remote --heads origin` → `chore/monorepo-setup`, `main` (kept by memory keep-monorepo-setup-branch; A30). Squash: pull-requests.md squash-merge-with-the-description and CLAUDE.md:32: agree | fix (A29/A30/O7, already in merged.md) |
| S5 | Plugin skills 123-131 | none by anchor | fact | implementer.md:6-7 `skills: mattpocock-skills:tdd`; SKILL.md:154 diagnosing-bugs, :236 writing-for-agents; settings turn off superpowers, pr-review-toolkit, code-simplifier, commit-commands, code-review-anthropics, context7: agree. :129-130 glossary/adr override = CLAUDE.md:36-38: agree | keep; cut the glossary copy (CLAUDE.md owns it) |
| S6 | Evaluating the toolkit 133-174 | toolkit.md:16, 40; decisions.md:2360 | procedure + why | :135-137 = toolkit.md toolkit-change-gated-by-make-check: agree. Replay starts: 9 shas all `git cat-file -t` → commit. R4 "shared-files at `L0.2`" has no sha, and `git log --all --oneline | grep -i shared-files` → 0 commits: R4 cannot start as written. R1's "+67 −10" reproduced (2a) | keep; fix R4's start point |
| S7 | Troubleshooting 176-185 | none | fact | :184 matches the docs' "To have path-scoped rules load for files in a sibling git worktree, start Claude Code in that worktree" | keep |

### 2a. The numbers in sdd.md

The brief says merged.md lists three sdd.md numbers that were not reproduced. merged.md (927
lines) names sdd.md only at :378, 391, 415-426, 444, 603-604 and 882, all about lines 47-48,
106, 121 and the file's size; `grep -E '1\.9|×|4,700|tokens|number'` over it finds none of
sdd.md's figures. I could not find that list, so every figure of sdd.md is traced below.
`git log -S'<figure>' -- docs/knowledge/sdd.md` gives the commit that wrote each.

Reproduced or sourced:

| Line | Figure | Source | Result |
|---|---|---|---|
| 160 | R1 "+67 −10" | `git show --numstat 0dada95759` | 54+8+5 = 67 added, 10 removed in code and tests; the 74-line plan.md left out. Holds |
| 57 | lambda lab "ten `[Q:ai]` lines" | `grep -c 'Q:ai' docs/tickets/2026-11-08-1505_lambda/lab.md` → 10 | holds ("four of them a stop's question" not checked) |
| 57 | Spec Kit "Maximum 3 [NEEDS CLARIFICATION]", "Make informed guesses" | WebFetch of the specify.md URL | holds |
| 57 | Scott Logic 2,577 lines, 3.5 h review, 689 lines of code | WebFetch of the article ("3.5 hrs review time") | holds |
| 62, 63 | R3 2 of 3; R2 3 of 3 against 0 of 3 | `git show 8172aa869c:docs/tickets/2026-11-18-2135_one-flow/lab.md` :186-190 | holds (folder later deleted; readable in history only) |
| 64 | R6/R7: 1 of 4, 0 of 6, 2 and 0, three 1 of 6; cost 1×, 1.4×, 1.9× | commit c7f5c35cb9 body table | holds, but the body says "1.4–1.5×"; two runs an arm |
| 40 | "about 15× a chat's tokens" | Anthropic page | 15× is multi-agent systems; a single agent is 4× |

Not reproducible from the repository: all written by 8172aa869c (#39, 2026-11-22), whose body and
tree hold none of them; `git grep` finds each only in sdd.md:

| Line | Figure | Note |
|---|---|---|
| 55 | "a full hand-off cost days of rework, about half thrown away; in the four labs since" | no source |
| 59 | "five lessons in four tickets" | no source |
| 61 | "38–65% of each lab's rounds are yours" | **contradicted for a later lab**: alchemy-move has 120 `(OWNER)` of 483 distinct round ids, 25% (`git log --all --format=%s` filtered on `(alchemy-move): L<n>.<m>`); the earlier labs' branches are not in this clone |
| 62 | "76–94% of Spec findings accepted in three ledgers" | the ledgers are probably the pre-#39 `plan.md` files (`git ls-tree -r 8172aa869c^ -- docs/tickets`: 20 plans; "standards" appears 101× in toolkit-quality, 46× sdd-stages, 36× lean-instructions, 33× client-publishing), counting method unknown |
| 64 | "51 of 93 Standards findings taken in plan Findings, 42 rejected" | same |
| 65 | "12 of 22 Design findings taken" | same |
| 66 | "about half of ~4,700 lines cut" on the observability branch | no branch or commit found |
| 69 | "one pair was recorded against at least nine of your stops" | no source |

Three likely candidates for the brief's "three numbers": 38–65%, 76–94% and 51 of 93, as the
three ratios of findings and rounds. That is my guess.

Effect on an agent: none of these figures binds; SKILL.md holds the procedure they justify. They
reach an agent only through SKILL.md:239, which a Rules reviewer may open, and the 25% against
"38–65%" is the one an agent could cite wrongly.

## 3. testing.md (198 lines, 8 units)

Reached as a whole by tests.md:16 (path tests); one unit by name from SKILL.md:66. Line 7: "Where
this page and a rule differ, the rule wins."

| # | Unit (lines) | Reach | Kind | Also stated in, agree? | Verdict |
|---|---|---|---|---|---|
| E0 | Intro 1-10 | whole-file | why, pointers | none | keep |
| E1 | Seams 12-40 | whole-file | why + lookup table; Remember bullets restate rules | tests.md rule-once-at-its-lowest-seam (:31-38): same order of seams: agree | keep |
| E2 | Choosing a double 42-87 | whole-file | why; a table keyed by the rule's question numbers (1)-(5) | test-doubles.md:16-34, items 1-5 in that order: agree; the table breaks if the rule reorders | keep |
| E3 | Where test support lives 89-102 | whole-file | fact + exemplar | `layerChatTest` in application/core/chat/__tests__/testing/chat.test-layer (imported at chat-aggregator.service.test.ts:24); naming-symbols.md:65 layerTest; test-doubles.md:40 layerNoDeps: agree | keep |
| E4 | Data 104-132 | whole-file | why (Object Mother, builder) | test-fixtures.md:22-25 fixture-variant-is-a-spread: agree | keep |
| E5 | What not to test 134-139 | whole-file | pointer | tests.md test-our-code | keep (6 lines) |
| E6 | How bugs are caught 141-169 | SKILL.md:66 (`hard` pass: "each with the test its kind of bug has in" this section) | **requirement**: bug kind → test kind; plus rule copies with links | bug-fix-lands-with-its-failing-test, e2e-proves-a-backend-or-a-flow, no-retry-of-a-failing-test: agree; "interrupt mid-flow → a held call interrupted" is in no rule (see 1a) | move the table to a rule (tests.md); keep the why |
| E7 | Sources 171-198 | whole-file | why | none | keep |

All 9 rule anchors and 3 decision anchors testing.md links exist (grep of `### <anchor>` and
`## <title>`).

## 4. observability.md (37 lines, 5 units)

No link from `.claude/**` or any `CLAUDE.md` (`git grep -n observability.md -- .claude '*CLAUDE.md'`
exit 1); README.md:278 alone. It reaches no agent unless one reads it whole.

| # | Unit | Kind | Check | Verdict |
|---|---|---|---|---|
| O0 | Intro 1-5 | why/glossary | none | keep |
| O1 | What a trace shows 7-17 | fact | span names match effect/functions.md:15 and design/handlers.md handler-span; `HttpMiddleware.logger` at runtime/apps/api.app.ts:83, apps/web/server/main.ts:25 | keep |
| O2 | Where to look 19-25 | fact | no exporter: `git grep -i -E 'otlp|exporter|Tracer' -- apps runtime kernel packages application` → none | keep |
| O3 | How it is wired 27-32 | fact + one boundary ("No module, service or repository holds telemetry code") | `git grep -i telemetry -- .claude '*CLAUDE.md' docs/knowledge/decisions.md docs/knowledge/architecture.md` → none; no `traceparent` in code | keep; the boundary binds no agent today (owner's call whether it should) |
| O4 | On AWS 34-37 | fact | roadmap.md:39 entry 9 `aws-deployment`, planned | keep |

## 5. What this means for the goal

- Requirements an agent cannot see from a rule today (each held only in a doc): tooling.md:110-112
  (extreme value / just past), :145-153 (interrupt case), :515-518 (tsconfig reference), :561-564
  (subtree lines in a PR body), :669 (no `--no-verify`), :676-677 (CI matrix line); testing.md
  :145-152 (bug kind → test, bound by SKILL.md:66); observability.md:29-30. An implementer and a
  reviewer reach these only if each opens the same doc, so they can disagree.
- Copies that agree today, each a second home that can drift: tooling.md :15-17 (CLAUDE.md:15-17),
  :283 (runtime/CLAUDE.md:25), :461-477 (workflow/tooling.md, layers-clients.md), :483-484 and :508
  (CLAUDE.md:18-19), :67-70, :81, :137-144, :157-159 (four test rules); sdd.md :3-6 (CLAUDE.md:28-31),
  :76-84 (SKILL.md:60-70), :129-130 (CLAUDE.md:36-38), :135-137 (toolkit.md); testing.md's rule
  restatements in E1, E4 and E6.
- Copies or facts that disagree: sdd.md:30 (incomplete micro criteria), :40 (15×), :47-48 (A29),
  :61 (25% against 38–65%), :106 (folders), :121 (branch), R4 start point; tooling.md:3-4.
- The 10 rule→doc links go under the cascade; after that, tooling.md › Tests and › Environment
  keep reach only through nested CLAUDE.md files (on demand) and nothing reaches testing.md but
  SKILL.md:66.

## Unverified

- The "three numbers" list the brief attributes to merged.md: not found.
- The 8 sdd.md figures written by #39 (2a): their ledgers' counting method unknown.
- "four of them a stop's question" (sdd.md:57); the observability branch's ~4,700 lines.
- Alchemy's `process <queue>` span name (observability.md:11): not found by grep.
- `"Finding facts is your job, never the user's"` (sdd.md:58) in mattpocock-skills:grilling.
- Whether spawned subagents load nested CLAUDE.md and path rules as the main session does.
- Troubleshooting rows (tooling.md:684-698, sdd.md:180-185) were not reproduced.
