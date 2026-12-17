# Audit: the toolkit (how an agent works)

Tree: /Users/v/lab/app-template, branch `docs/rules-cleanup` (HEAD 0baa8dbf9a, `L0.2 (OWNER)`).
Scope: `.claude/rules/workflow/*.md`, the seven `CLAUDE.md`, `.claude/skills/lab/{SKILL,stops}.md`,
`.claude/skills/review-brief/`, `.claude/agents/*.md`, `docs/knowledge/sdd.md`,
`docs/knowledge/tooling.md`, `.claude/settings.json`. Read-only; nothing in the tree was written.

Checked by command (≥ a third of units): every make target a unit names (`make help`: all 30
exist, incl. `review-rules`, `worktree`, `worktree-remove`, `doc-lint`, `vendor-*`); every agent
name (`ls .claude/agents`: implementer, researcher, reviewer, shaper); every rule file and rule id
linked from SKILL/agents/stops (`composition.md`, `minimal.md#deletion-test`,
`modules.md#rules-and-models-stay-in-modules`, `service-roles.md#service-named-by-its-role`,
`naming-symbols.md#test-layer-is-a-layer-test-static`, `layers.md#layer-variant-is-a-static`,
`rule-conflicts.md`, `name-and-body.md`); every decisions.md anchor the toolkit links
(`one-flow-sized-at-intake` :2314, `rounds-by-commit` :2279, `toolkit-changes-gated-by-make-check`
:2356, `instructions-name-patterns` :2200, `instructions-within-size-limits` :2249,
`scripts-as-one-cli` :2040); `testing.md:141 ## How bugs are caught`; `docs/tickets/_template/lab.md`;
`.github/PULL_REQUEST_TEMPLATE.md` and `_example.md`; `.claude/hooks/make-check.sh`; no
`.claude/commands/`; `rex` on PATH; the nine replay shas of sdd.md (all `git cat-file -t` →
commit); the Rounds `--grep` (finds `L0.1`, `L0.2` on this branch); `.husky/pre-commit`,
`pre-push`, root `package.json` scripts, CI matrix; the doc-lint size limit
(`.misc/lint/markdownlint-cli2.mjs:22-29` reads the numbers from `claude-md.md`); code symbols of
scripts/CLAUDE.md (`StagePolicy.ensureKind` 7 hits, `recordSpawner` 42, `Command.runWith` 7,
`fromDotEnvContents` 2, `killSignal` 1); `runtime/app.stack.ts:128-129` dynamic `import()`.

Verdict key: `hard`/`judg` = hard or judgement; bends = the text says where it bends.

## .claude/rules/workflow/claude-md.md (paths: `**/CLAUDE.md`, `.claude/**`, `docs/knowledge/**`)

| unit | verdict | hard/judg | bends? | evidence (≤25 words) |
|---|---|---|---|---|
| intro "caches what the code cannot say" | keep | judg | no | The one statement of what earns a line. |
| "The test, before writing any line" + what passes/fails | keep | judg | yes ("When in doubt, cut") | Not a `###` block, so `make review-rules` readers may skip it; still the core test. |
| one-author-per-fact (+ table) | rewrite | judg | no | Table has no row for skills/agents, yet SKILL.md and agent files hold procedure; lesson-changes-a-rule forbids CLAUDE.md, the table makes it a home (see Conflicts C9). |
| only-the-binding-constraint | keep | hard | no | Broken today by SKILL.md:236-239 (reviewer cost ratios) and sdd.md history; see C14. |
| requirement-is-a-traits-block | keep | hard | yes | All workflow rules follow it; SKILL/agents are exempt by silence. |
| size-limits | keep | hard | yes | Enforced by doc-lint, which reads its numbers from this line (`markdownlint-cli2.mjs:22-29`): deleting it breaks the lint. |

## .claude/rules/workflow/commit-scope.md (no `paths:`: loads in every session)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| one-change-per-commit | merge -> .claude/skills/lab/SKILL.md#rail-5 | hard | no | "one functionality … one author" ≈ rail 5 "A step lands as one commit … one author". See D1. Conflicts C3, C6. |
| body-says-what-and-why | keep | hard | yes (Decision: paragraph) | Said nowhere else; changes what a body may state. |

## .claude/rules/workflow/commits.md (no `paths:`)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| commit-format | keep | hard | no | Template; doubles commit-scope link only. |
| subject-line | keep | hard | no | Checked on `git log --oneline` (`L0.1 Start the lab`). |
| scope-of-the-subject | keep | hard | yes | Matches SKILL micro "area as its scope". |
| decision-paragraph | merge -> commit-scope.md#body-says-what-and-why | judg | no | "a Decision: paragraph, required whenever non-obvious" ≈ "A Decision: paragraph states the choice and its trade-off". |
| refs-paragraph | rewrite | hard | yes | Points at `docs/tickets/<folder>/`, which sdd.md:106 says is removed once finished; micro case left implicit. |
| lab-round-id | merge -> SKILL.md#rounds | hard | no | "opens its subject with its round: SKILL.md › Rounds" is a pointer only. |
| gitmoji-and-type | keep | hard | no | Closed table; no other author. |

## .claude/rules/workflow/instruction-patterns.md (paths as claude-md.md)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| pattern-not-instance | keep | judg | yes | Partly enforced: doc-lint fails a `.ts/.json` path in an instruction file (`markdownlint-cli2.mjs:45-51`); the rest is review. scripts/CLAUDE.md names `StagePolicy.ensureKind`, `recordSpawner` (instances). |
| link-the-owner | keep | judg | no | runtime/CLAUDE.md:10-14 lists the stack's static imports, which grep reproduces. |
| one-example-per-ambiguous-line | keep | judg | yes | Live. |

## .claude/rules/workflow/pull-requests.md (paths: `.github/**`)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| intro (template, example) | keep | — | — | Both files exist (`ls .github`). |
| squash-merge-with-the-description | keep | hard | no | Also root CLAUDE.md "main changes only through a squash-merged PR" and sdd.md:121 (D7). Repo setting unverified. |
| pr-title | keep | hard | no | — |
| pr-body | keep | hard | no | — |
| how-to-read | keep | judg | no | Memory `push-each-commit-to-pr` repeats "refresh its How to read". Never auto-loaded: a PR touches no `.github/**` file; root CLAUDE.md's pointer is the only trigger. |
| reviewer-only-block | keep | hard | no | — |
| one-merge-at-a-time | keep | hard | no | — |

## .claude/rules/workflow/tooling.md (paths: package.json, Makefile, .env*, kernel/config/**, biome.json, .misc/lint/**, tsconfig)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| service-reads-its-settings | rewrite | judg | yes | A code rule about services' `Config`, but its `paths:` never match `application/**` where services live (loadcount: chat-store.service.ts loads no workflow/tooling.md); mixes 5 requirements; restated in tooling.md › Environment › Reading settings. |
| guard-change-seen-red | keep | hard | no | Overlaps SKILL rail 4 "A check is first seen failing" and implementer "proves it red"; this one alone says "per ban … every override". |
| closing pointer to docs/knowledge/tooling.md | keep | — | — | — |

## .claude/rules/workflow/toolkit.md (paths as claude-md.md)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| dispute-settled-by-a-run | keep | hard | no | Method lives in sdd.md:168-171. |
| lesson-changes-a-rule | conflict <-> SKILL.md#lessons, claude-md.md#one-author-per-fact | judg | no | See C9, C10. |
| procedures-are-skills | delete | hard | no | `.claude/commands` absent; only two skills, no colon names; nothing to decide today. |
| tool-limits-on-the-agent | rewrite | hard | no | implementer.md limits (no push, no gh, no lab.md) are prose, not `disallowedTools`; "its skill persist its output" — shaper/reviewer output persisted by the main session, not a skill. |
| toolkit-change-gated-by-make-check | merge -> docs/knowledge/sdd.md#evaluating-the-toolkit | hard | no | "ask the owner whether to run the replays … naming their cost" = sdd.md:135-137 "the replays … run on the owner's word, which the agent asks for". |
| agent-model-fits-the-task | keep | judg | yes | The one author of model/effort; agent frontmatter (reviewer/researcher opus medium, shaper opus high, implementer none) agrees once passed. Memory `explicit-model-for-typed-agents` says researcher.md sets `sonnet`: stale (researcher.md:6 `opus`). |

## /Users/v/lab/app-template/.claude/CLAUDE.md (root, always loaded, 40/40 lines)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| title + one-line description | keep | — | — | — |
| Map → architecture.md | keep | — | — | Link exists. |
| `make <target>` / `make check` before report / test & run targets | keep | hard | no | Targets exist. Conflicts mildly with tooling.md:30-35 (vitest directly), C15. |
| add a dependency with `bun add --catalog` | merge -> docs/knowledge/tooling.md#add-a-dependency | hard | no | Same command at tooling.md:508; the line already links it. Keep only the "never a version in a workspace" ban if anything. |
| read effect/core.md before naming an Effect/Drizzle API | keep | hard | no | core.md loads on `**/*.ts` only; a plan reads no `.ts`. |
| composition: read design/composition.md | keep | judg | no | Same reason. |
| update docs/knowledge and .claude in the same commit | merge -> commit-scope.md#one-change-per-commit | hard | no | "its tests and docs with it" ≈ "in the commit that changes what they describe". |
| change of substance runs through the lab | keep | judg | yes | Only trigger for a request without `/lab`; also sdd.md:3-6 restates the cut (D6). |
| main changes only through a squash-merged PR | merge -> pull-requests.md#squash-merge-with-the-description | hard | no | Plus sdd.md:121; three copies (D7). |
| read pull-requests.md before a PR | keep | hard | no | Only way the rule loads (its `paths:` is `.github/**`). |
| glossary is glossary.md; never GLOSSARY.md/CONTEXT.md/docs/adr | merge -> docs/knowledge/sdd.md#the-plugin-skills | hard | no | sdd.md:128-131 "never GLOSSARY.md or docs/adr/" — keep here, cut sdd copy. |
| decisions are decisions.md; read the decision before changing a boundary | conflict <-> memory decisions-are-situational | judg | no | See C12. |
| code, docs and rules in English | keep | hard | no | — |

## Layer CLAUDE.md files (code rules; verdicts here only on toolkit form, content belongs to the architecture audit)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| runtime/CLAUDE.md intro | keep | — | — | Links exist. |
| runtime: stack loads app code by dynamic import | rewrite | judg | no | Confirmed `runtime/app.stack.ts:128-129`; second half lists the static graph's imports, which grep reproduces (link-the-owner). |
| runtime: resources declared here, client layers on its class | keep | hard | no | — |
| runtime: know what a command reaches; never call alchemy; stop before destroy | conflict <-> .claude/settings.json allow `Bash(make *)` | hard | yes | See C13. |
| runtime: Lambda init builds on `<App>App.layer` (pointer) | keep | — | — | Pointer only. |
| runtime: no physical names | keep | hard | no | — |
| scripts/CLAUDE.md intro | keep | — | — | `scripts/stage/`, `scripts/worktree/` exist. |
| scripts: command reads flags, calls a service; values in `<topic>.model.ts` | rewrite | hard | no | `scripts/worktree/` and `scripts/llm-price/` hold no `*.model.ts` (`ls`). |
| scripts: imports kernel/config, packages, lazy module service | keep | hard | yes | — |
| scripts: setting from kernel Config via `fromDotEnvContents` | keep | hard | no | 2 hits. |
| scripts: child holding the terminal | keep | hard | no | `killSignal` 1 hit. |
| scripts: refusal is a TaggedError with userMessage | keep | hard | no | — |
| scripts: prompt only where a flag is missing | keep | hard | no | — |
| scripts: a stage runs under its kind's commands | keep | hard | no | `StagePolicy.ensureKind` 7 hits; names an instance (pattern-not-instance). |
| scripts: `deploy-app --yes` | merge -> docs/knowledge/tooling.md#run-and-debug | hard | no | tooling.md:182-185 says the same of `YES=1`. |
| scripts: test through `Command.runWith`, `recordSpawner` | merge -> docs/knowledge/tooling.md#tests | hard | no | tooling.md:101 table row says the same. |
| packages/CLAUDE.md (intro + 5 bullets) | keep (5), merge 1 | hard | no | "Alchemy only by a file's subpath" duplicates kernel/CLAUDE.md:14-16 almost word for word (D10). |
| application/CLAUDE.md (intro + 4) | keep | hard | yes | Code rules; not re-checked here. |
| apps/CLAUDE.md (intro + 6) | keep | hard | yes | `server: false` 1 hit, `httpApiStatus` 10. Typecheck ban sentence restates `make typecheck`. |
| kernel/CLAUDE.md (intro + 9) | keep (8), merge 1 | hard | yes | Alchemy-subpath bullet = packages/CLAUDE.md:9-13. |

## .claude/skills/lab/SKILL.md

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| header: who does what, model by toolkit.md, knowledge passes through you | keep | judg | yes | Links toolkit.md#agent-model-fits-the-task (exists). |
| rail 1 owner's edits first | keep | hard | no | — |
| rail 2 no by default | keep | judg | yes | Restated in implementer.md:27-32 (D4). Source of disputes with Hunt (P2). |
| rail 3 stop | keep | judg | no | — |
| rail 4 red then green | keep | hard | yes | `it.effect.fails` over `Effect.die` live per effect/tests.md (other topic). |
| rail 5 one step one commit one author | conflict <-> implementer.md (~400 incl. tests; never edit lab.md) | hard | no | C3, C4. Also restates commit-scope (D1). "never amended or squashed" reads against squash-merge; rewrite wording. |
| rail 6 facts yours, decisions the owner's | keep | judg | no | Memory `library-claims-at-their-source` restates it. |
| rail 7 done is visible | keep | hard | no | — |
| rail 8 on the owner's word | conflict <-> memory experiments-as-draft-prs | hard | no | C16. |
| Passes and `Later` | merge -> docs/knowledge/sdd.md#minimal-right-hard | judg | yes | sdd.md:76-84 restates passes, Later and "never deferred" nearly word for word (D5). Keep here, cut sdd copy. |
| Micro | rewrite | judg | yes | Mixes sizing, commit format (duplicates commits.md/Rounds), and report; "~400 lines of code and tests" vs rail 5 "tests apart" (C3). |
| Macro | keep | hard | no | — |
| Every move 1 pick the lab / worktree session | keep | hard | yes | `rex` exists; dup of sdd Troubleshooting row 5. |
| Every move 2 rail 1 | delete | — | — | A pointer to rail 1 only. |
| Every move 3 read lab.md | keep | hard | no | — |
| Every move 4 markers grep | keep | hard | no | — |
| Every move 5 shaper drafts, Shape review | conflict <-> shaper.md, rule-conflicts.md, reviewer.md Rules | judg | yes | C1, C2, C7. Also too many requirements in one item: rewrite. |
| Every move 6 one chat line per write | keep | hard | no | — |
| The file | keep | hard | no | Template exists. |
| init | keep | hard | yes | `make worktree NAME KEEP` exists. "status becomes a link to the folder" vs sdd "folder removed" (C11). |
| step | rewrite | judg | yes | ≤3 questions, Assumed lines, first-of-kind to owner: question budget split over step, shaper, Every move 5, Review 5 (P-list). |
| your move, or none | keep | hard | no | — |
| research | keep | judg | yes | — |
| implement | conflict <-> Review header "no pass runs again" | hard | no | C5: Rules pass on the commit, then `review L<n>` re-runs Rules. Learn-step draft commit vs pre-commit hook (C6). |
| run | conflict <-> Review 3 "never inside a Workflow" | hard | yes | C8. |
| review (pointer) | delete | — | — | Pointer to the section below only. |
| close | conflict <-> sdd.md#roadmap-and-history | hard | no | C11 (roadmap row links a folder sdd says is removed), C6 (draft commit). |
| Review header: one round per step or branch | conflict <-> implement, Every move 5 | hard | no | C5. |
| Review 1 | keep | hard | no | — |
| Review 2 range | keep | hard | no | Duplicated in review-brief step 1 (D8). |
| Review 3 dispatch + "and nothing else" | conflict <-> memory reviewer-briefs-carry-safety | hard | no | C17. |
| Review 3 Intent sources | keep | hard | no | — |
| Review 3 Hunt sources | keep | hard | no | — |
| Review 3 Rules (3 reviewers by folder) + evidence sentence | rewrite | hard | no | Last sentence ("Only the design reviewer alone named… 1.9×") is history, duplicated in sdd.md:64 (only-the-binding-constraint). |
| Review 3 Design sources | keep | hard | no | Only place that hands architecture.md and decisions.md to a reviewer. |
| Review 4 decide (bullets) | conflict <-> itself and reviewer.md | hard | no | P1, P3, P4: hard→fix vs shape-change→[D:ai]; judgement→Later by construction. |
| Review 4 fixes in one REVIEW commit; no new helpers | keep | hard | no | Matches reviewer.md:73-76. |
| Review 5 report | keep | hard | no | Each [D:ai] is a question; no cap (P5). |
| Rounds id | merge -> commits.md#lab-round-id | hard | no | Two homes for round-id format; micro's `Fixes "<subject>"` lives in Micro and implementer too (D3). |
| Rounds search | keep | hard | no | Verified: finds `L0.1`, `L0.2` (OWNER). |
| Lessons | conflict <-> memory no-guards-for-unseen-harm, toolkit.md#lesson-changes-a-rule | judg | no | C10. |

## .claude/skills/lab/stops.md (stop pairs belong to the memory/stops audit; toolkit view only)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| intro | keep | — | yes | — |
| The questions 1-9 | keep | judg | no | Links verified (minimal.md#deletion-test, modules.md#rules-and-models-stay-in-modules). Status vs memory `decisions-are-situational` (C12). |
| four stop pairs | keep (owner decides; other topic) | judg | no | — |

## .claude/skills/review-brief/ (SKILL.md, example.md)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| intro (prepares, judges no code) | keep | judg | no | — |
| step 1 range | merge -> SKILL.md#review (step 2) | hard | no | "from the parent of the step's oldest round … else git merge-base main HEAD" copied (D8). |
| step 2 intent | keep | hard | no | — |
| step 3 facts | keep | hard | no | — |
| step 4 write (10 sections) | keep | judg | no | Names `communication-style.md`, which is not in the repo (user-global `~/.claude/rules/`): works only on this machine. |
| step 5 check before posting | keep | hard | no | — |
| example.md | keep | — | — | Neutral `Order`, as pattern-not-instance asks. |

## .claude/agents/implementer.md

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| frontmatter (tdd skill, Stop + PreToolUse SubagentHandback hooks) | keep | hard | no | Hook script exists; no `model`/`effort` (inherits unless passed). Description "Spawned by /lab run" stale: also `implement`, micro. |
| intro | keep | — | — | — |
| The step, whole | keep | hard | yes | — |
| The least behaviour, in composed units | merge -> SKILL.md#rail-2 | judg | no | "No timeout, cap, retry or guard that the goal does not name" = rail 2 (D4). |
| Test first | conflict <-> SKILL.md rail 5 | hard | no | "~400 changed lines of code and tests" vs rail 5 "~400 lines of code, tests apart" (C3). |
| One commit for the step | conflict <-> SKILL.md rail 5 | hard | no | Implementer commits and may not edit lab.md; rail 5 wants lab.md lines in that commit (C4). |
| Leftovers | keep | hard | no | Said nowhere else. |
| Yours is the code | keep | hard | no | — |
| Secrets stay unread | keep | hard | no | — |
| The gate | keep | hard | no | Matches make-check.sh comments. |
| Rules arrive by path | keep | judg | no | — |
| Report | keep | hard | no | No model/effort/tokens line, which toolkit.md asks of "a step's report" (main session's). |

## .claude/agents/researcher.md

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| frontmatter opus/medium, no Edit/Write/Agent | keep | hard | no | — |
| intro | keep | — | — | — |
| read-only but temp dir | keep | hard | yes | — |
| primary sources in order | keep | hard | no | — |
| facts not decisions | keep | judg | no | — |
| Report | keep | hard | no | — |

## .claude/agents/reviewer.md

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| frontmatter opus/medium; no Edit/Write/Agent/Workflow | keep | hard | no | Has Bash; carries no safety line (memory `reviewer-briefs-carry-safety` says so). |
| intro (fresh context, rejected findings) | keep | hard | yes | — |
| Intent | keep | judg | no | "what the diff does that nothing asks for" vs rail 2's "a unit that wraps … adds no behaviour" (P6). |
| Hunt | keep | judg | no | Source of P2. |
| Rules | conflict <-> SKILL.md Every move 5 | hard | yes | "none on the shape" while Every move 5 runs the Rules pass on a draft Shape (C7). name-and-body clause produces `judgement` findings deferred by construction (P3). |
| Design | rewrite | judg | yes | 5 requirements in one bullet; "recorded decision re-opened only on real friction" vs Review 4 "a cost the docs already record is no reason to drop it" (C12/P7). |
| Each finding (format) | keep | hard | no | — |
| hard vs judgement definition | keep | hard | no | — |
| tests: prefer removal | merge -> SKILL.md#review step 4 | hard | no | "never propose a new test helper" ≈ Review 4 "a fix that adds a test helper … replaced by a plainer test". |

## .claude/agents/shaper.md

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| frontmatter opus/high | keep | hard | no | — |
| intro | keep | — | — | — |
| What a Shape holds | merge -> SKILL.md Every move 5 + step | hard | no | Lists the same items; "at most three [Q:ai]" ≈ step "at most three questions". |
| Read before you draft | merge -> SKILL.md Every move 5 | hard | no | "reads stops.md whole, the rules of make review-rules PATHS=…" twice. |
| Facts by a run | keep | hard | yes | Safety lines live here. |
| Decisions are the owner's | conflict <-> SKILL.md Every move 5, design/rule-conflicts.md | judg | no | C1. |
| Report | keep | hard | no | — |

## docs/knowledge/sdd.md

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| intro + flow diagram | keep | — | — | Says the skill binds, this page explains. |
| Micro or macro (table, orchestration, cache TTL, pair vs run) | rewrite | — | — | "you pair on it, its commit shown to you before its review" vs SKILL `implement`: Rules pass first, then diff (C18). `subagentPromptCacheTtl: "1h"` present in settings.json. |
| Why each part (table) | rewrite | — | — | Mostly history (ledgers, "the old Spec", "the old verifier", replays); binds nothing; its Rules-pass row duplicates SKILL.md:236-239. |
| Minimal, right, hard | merge -> SKILL.md#passes-and-later | — | — | D5. Sources list is human rationale: keep that part. |
| Roadmap and history | delete (stale parts) | — | — | "A finished ticket's folder is removed" but `docs/tickets/` holds alchemy-move (merged 341ef8c23a) and spend-limits (merged e059c1c526); "deleted on merge" vs kept branches (C11, C19). `S<n>` sentence is history. |
| The plugin skills | keep | — | — | Plugins off in settings.json confirmed; overrides duplicate root CLAUDE.md (D9). |
| Evaluating the toolkit | keep | — | — | Replay shas verified; first paragraph duplicates toolkit.md rule (D2). |
| Troubleshooting | keep | — | — | — |

## docs/knowledge/tooling.md (sections)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| intro | keep | — | — | — |
| Commands | keep | — | — | `check:` recipe confirms Docker need; root scripts only `prepare`; api `dev` script confirmed. |
| Tests | rewrite | — | — | Large overlap with effect/tests.md and decisions.md › Tests in their folders (links both, then restates folder rules); other topic. |
| Run and debug | keep | — | — | Targets exist; the `deploy-app --yes` text repeated in scripts/CLAUDE.md. |
| Worktrees | keep | — | — | `make worktree`/`worktree-remove` semantics match `make help`. |
| Environment | rewrite | — | — | "Reading settings" bullet (:461-477) restates workflow/tooling.md#service-reads-its-settings. |
| Catalogs / Add a dependency / Add a workspace / Add a package / Upgrade versions | keep | — | — | vendor targets exist. |
| TypeScript | keep | — | — | — |
| Claude Code's LSP | keep | — | — | `tsgo-lsp@app-template` enabled, `typescript-lsp` off in settings.json. |
| Claude Code's Postgres MCP | keep | — | — | `mcp__postgres` allowed in settings. |
| The libraries' agent files | keep | — | — | `claudeMdExcludes: ["**/node_modules/**"]` present. |
| Git hooks and CI | keep | — | — | `.husky/pre-commit`, `pre-push`, CI matrix verified. |
| Troubleshooting | keep | — | — | — |

## .claude/settings.json (listed; no secret printed)

| unit | verdict | hard/judg | bends? | evidence |
|---|---|---|---|---|
| hooks | — | — | — | None in settings.json. The only hook is implementer.md's frontmatter (`Stop`, `PreToolUse` on `SubagentHandback`) → `.claude/hooks/make-check.sh`. |
| permissions.allow (61 entries) | conflict <-> runtime/CLAUDE.md, memory reviewer-briefs-carry-safety | hard | no | Allows without a prompt `make *` (incl. `make reset`, `make worktree-remove YES=1`, `make app-deploy STAGE=prod YES=1`), `rm *`, `git *` (incl. `git checkout --`, `git restore`, `git stash drop`), `perl *`, `python3 *`, `curl *`, `claude -p *`, `mcp__postgres`. C13. |
| permissions.ask (24) | keep | hard | no | Force/delete pushes, push to main, `gh pr create`, `gh pr merge`, `gh repo create`, `git reset --hard`, `git clean`, `git stash clear`. |
| permissions.deny (11) | keep | hard | no | sudo, npm install family, yarn, pnpm. |
| extraKnownMarketplaces / enabledPlugins | keep | — | — | Matches tooling.md › LSP and sdd › plugin skills. |
| worktree.baseRef head | keep | — | — | Undocumented in the corpus. |
| subagentPromptCacheTtl 1h | keep | — | — | Documented sdd.md:43-46. |
| claudeMdExcludes, disableClaudeAiConnectors | keep | — | — | First documented in tooling.md:656; second nowhere. |
| .claude/settings.local.json | — | — | — | Untracked, 3 allow entries (keys only read). |

## Verdict counts

Rows: 179 (layer CLAUDE.md files partly grouped; 2 informational settings rows not counted).
keep 126 (2 of them grouped rows that also hold one merge bullet) · merge 17 (+2 bullets inside the
grouped rows = 19) · rewrite 14 · delete 4 · conflict 18. The conflict section lists 19 conflicts;
several span units outside the topic (memory, design rules).

## Conflicts

**C1. When two rules pull apart: ask, ask only for stops, or decide alone.**
- `.claude/agents/shaper.md:29-30`: "Where two rules or stops pull apart, name both and the trade-off, and put it as a `[Q:ai]`."
- `.claude/skills/lab/SKILL.md:117-119`: "it becomes a `[Q:ai]` only when the fix changes a deployed contract or two stops pull apart."
- `.claude/rules/design/rule-conflicts.md` two-rules-pull-apart: "apply the one whose loss does concrete harm, and when neither does, leave the code … when both losses are concrete … ask."
- Situation: a Shape row where `naming-verbs.md` and `minimal.md` pull apart and neither loss is concrete. Shaper: `[Q:ai]` to the owner. SKILL: fix it, `[N:ai]`. rule-conflicts: leave the code, write a `Decision:`.

**C2. Shape-review findings: every one is a `[D:ai]`.**
- `SKILL.md:124-125` (Every move 5): each Shape-review finding "is decided as **Review** step 4 says".
- `SKILL.md:250-252` (Review 4): "its fix changes the shape (a signature, a module, a type, what a test asserts) … a `[D:ai]`".
- Situation: every finding on a draft Shape changes the shape, so each one becomes an owner decision. That defeats the "at most three questions" of `SKILL.md:158-161` and `shaper.md:20`.

**C3. The ~400-line step limit: with or without tests.**
- `SKILL.md:44-45` (rail 5): "A step past ~400 lines of code, tests apart, splits into steps".
- `implementer.md:35-36`: "A step past ~400 changed lines of code and tests comes back with a proposed split"; `SKILL.md:76-77` (Micro): "at most ~400 changed lines of code and tests".
- Situation: 300 lines of code plus 200 of tests. Rail 5: one step. Implementer: come back with a split.

**C4. lab.md lines inside the step's one commit, which the implementer makes and may not touch.**
- `SKILL.md:41-43`: "A step lands as one commit: … its tests, docs and `lab.md` lines with it".
- `implementer.md:48`: "Never edit `lab.md`"; `implementer.md:37-43`: the implementer makes that one commit.
- Situation: after `run`, Output, `[D:ai]` and `Later` lines land in `lab.md` only in a second commit by the main session. That breaks "one step, one commit" (or forces an amend, which rail 5 forbids once seen).

**C5. How often a step's review runs.**
- `SKILL.md:216`: "One round per step or branch … no pass runs again unless the owner asks."
- `SKILL.md:122-125` (Rules + Design on the Shape), `SKILL.md:180-182` (`implement`: Rules pass on the commit), `SKILL.md:199` (close needs "its review settled"), `SKILL.md:209` (`review all` at lab close), `sdd.md:34` ("once per step, then once over the branch").
- Situation: one macro step through `implement` gets the Rules pass on its Shape, the Rules pass on its commit, then `review L<n>` (Rules again), then `review all`. That is three Rules passes over overlapping code.

**C6. The learn step's draft commit against the hooks.**
- `SKILL.md:205-206`: "its draft committed on `wt/<name>`, as the removal refuses uncommitted work".
- `commit-scope.md` one-change-per-commit: every commit "whole and green under `make check`"; `tooling.md:666-669`: `pre-commit` runs `make typecheck` and "Never skip a hook with `--no-verify`".
- Situation: a throwaway draft that does not typecheck can be committed neither green nor with `--no-verify`, so the worktree cannot be removed as written.

**C7. The Rules reviewer is told "none on the shape", yet it reviews Shapes.**
- `reviewer.md:34`: "No finding without a line to cite, and none on the shape."
- `SKILL.md:122-124`: "the draft gets the Rules and Design passes of **Review**, on the draft".
- Situation: a Shape row names a service `OrderManager` against `service-roles.md`. That is a finding "on the shape", so one line forbids it and the other asks for it.

**C8. Unattended `run` needs reviewers in a Workflow; Review forbids that.**
- `SKILL.md:195-197`: "Several settled steps run unattended … as a workflow that gives each step to an `implementer` this way", where "this way" includes "Then `review`" (:193).
- `SKILL.md:222-224`: reviewers are "each started by the Agent tool, never inside a Workflow".
- `toolkit.md` agent-model also lists "a workflow's `agent()`" and "a reviewer of any pass (… audit too)".

**C9. Where a lesson about one layer goes.**
- `toolkit.md` lesson-changes-a-rule: a lesson "changes a skill, a rule or a check, never a `CLAUDE.md`".
- `claude-md.md` one-author-per-fact table: "Binding constraints of one layer or workspace | `<layer>/CLAUDE.md`".
- Situation: a lab learns "a script never imports `runtime`" (a layer constraint). The table homes it in `scripts/CLAUDE.md`, and the lesson rule forbids writing it there.

**C10. A toolkit lesson becomes a check, or never a guard.**
- `SKILL.md:278-279`: "a toolkit one proposes a check, or a line that replaces one it names".
- Memory `no-guards-for-unseen-harm`: "propose a one-line rule fix, not a hook or guard script"; memory `architecture-rules-not-biome`: "never a new Biome or GritQL guard".
- Situation: a lesson on a recurring import mistake. SKILL proposes a check; memory forbids it.

**C11. The ticket folder after the lab.**
- `SKILL.md:146-147, 211`: the roadmap status "becomes a link to the folder" and at close it is marked done "with a link to the folder".
- `sdd.md:106`: "A finished ticket's folder is removed from `docs/tickets/`".
- Today: `ls docs/tickets` still holds `2026-11-29-1013_alchemy-move` (merged 341ef8c23a) and `2026-12-13-1450_spend-limits` (merged e059c1c526). So the sdd rule is not followed; and if it were, the roadmap links would break.

**C12. Recorded decisions and stops: binding or situational.**
- `.claude/CLAUDE.md:37-40`: "read that decision first … the change rewrites it"; `reviewer.md:54-55`: "a recorded decision is re-opened only on real friction"; `SKILL.md:115-117`: the Shape heads with the `Decisions:` that bind it; shaper and Design read `stops.md` whole.
- Memory `decisions-are-situational`: "not a rule for every change; never cite one from another context as the reason for a choice".
- `SKILL.md:253`: "a cost the code or docs already record is no reason to drop it".
- Situation: a Design candidate goes against a decision made for another module. The reviewer must not raise it; the main session must not drop it on the recorded cost; memory says the decision does not apply.

**C13. Prose forbids destructive commands; the allow list runs them without a prompt.**
- `runtime/CLAUDE.md:27-28`: "Stop and ask the owner before a command destroys, recreates or wipes what you did not create"; memory `reviewer-briefs-carry-safety` (a Hunt reviewer "ran a worktree-remove … and deleted the lab tree").
- `.claude/settings.json` allow: `Bash(make *)`, `Bash(rm *)`, `Bash(git *)`.
- Situation: `make worktree-remove DIR=… YES=1`, `make reset` or `git checkout -- .` run with no permission prompt, in any agent. Only prose stands in the way. (Fact only, no proposal.)

**C14. History in instruction files.**
- `claude-md.md` only-the-binding-constraint: "no dates, superseded chains, ticket numbers or tombstones".
- `SKILL.md:236-239`: "Only the design reviewer alone named … at 1.9× one reviewer's cost"; `toolkit.md` agent-model Purpose: "at medium effort a review against written lines matched high".
- Situation: an instruction file under `.claude/**` that the rule's `paths:` covers carries evidence and history.

**C15. "Run everything through make" against direct commands.**
- `.claude/CLAUDE.md:13`: "Run everything through `make <target>`".
- `tooling.md:30-35`: "One unit file … through vitest itself: `bun --bun vitest run --project unit …`"; `SKILL.md:95` `rex session new`; `sdd.md:150, 169` `claude -p`.
- Situation: an agent runs one test. CLAUDE.md says to use make, which has no single-file target; tooling.md says to call vitest.

**C16. Opening a PR unasked.**
- `SKILL.md:58` (rail 8): "a PR and a merge wait for it [the owner's word]"; memory `ask-only-critical`: "Ask only for … opening a PR"; settings `ask`: `gh pr create*`.
- Memory `experiments-as-draft-prs`: "may be pushed and opened as a draft PR unasked".

**C17. Reviewer briefs: "nothing else", but safety lines in every brief.**
- `SKILL.md:223-225`: each brief names its pass, the range, sources, limit and rejected findings, "and nothing else".
- Memory `reviewer-briefs-carry-safety`: "Every spawned agent's brief, reviewers … included, carries the safety lines"; memory `workflow-briefs-quote-owner`: open every brief with the owner's words.
- `reviewer.md` has no safety line of its own, but it has Bash.

**C18. Pairing on a step: what the owner sees before review.**
- `sdd.md:47-48`: "you pair on it, its commit shown to you before its review".
- `SKILL.md:179-182` (`implement`): "then the Rules pass of **Review** on that commit … then show the diff and wait for the word".

**C19. Branches after merge.**
- `sdd.md:121`: "Branches are cut from `main` and deleted on merge".
- Memory `keep-monorepo-setup-branch` ("Never delete branch chore/monorepo-setup"; `origin/chore/monorepo-setup` exists) and memory `spend-limits-merged` ("The branch `feat/spend-limits` … not deleted"). `git branch -a` shows no `feat/spend-limits`, so that memory is stale too.

## Where the review loop makes a dispute by construction (question 2)

- **P1. Hard → fix, or shape change → owner** (`SKILL.md:249` vs `:250-252`). A `hard` rule finding whose fix renames a method or changes a signature fits both bullets, and the order is not stated.
- **P2. Hunt raises, the main session defers.** `reviewer.md:26-30` asks for each absorbed error (a default, a fallback, a retry) and the failure it hides. `SKILL.md:26-27` (rail 2) says no retry or guard, and to delete the cause first. `SKILL.md:257` says "the feature runs without it: a `Later` line", and the minimal pass defers edge cases (`SKILL.md:62-68`). In a minimal pass, Hunt findings land in `Later` by construction.
- **P3. `judgement` findings are deferred by construction.** `reviewer.md:36-37` says to report a rule line that name-and-body refuses as `judgement`. `reviewer.md:70-71` defines `judgement` as "rests on a reading of the line". `SKILL.md:249` turns every `judgement` finding into "a `Later` line, or rejected". `sdd.md:64` records 42 of 93 Standards findings rejected.
- **P4. Design's non-Strong candidates.** `reviewer.md:50-54` asks for up to five candidates. `SKILL.md:253-254` sends every `Worth exploring` and `Speculative` one to `Later`, and every `Strong` one becomes an owner `[D:ai]`. No candidate is fixed by the main session alone.
- **P5. Unbounded owner questions after code.** `SKILL.md:262-263` (Review 5) asks a question for each `[D:ai]` block. The only cap (three) is before code (`SKILL.md:158-161`). Close adds a question per open `Later` item, the lessons, and the replay offer of `toolkit.md` toolkit-change-gated. Memory `ask-only-critical` says ask only for the irreversible.
- **P6. Intent flags what nothing asked; composition makes new units.** `reviewer.md:21-22` says "what the diff does that nothing asks for". `SKILL.md:28-30` (rail 2) says a unit that wraps or composes adds no behaviour. A new wrapping unit gets flagged by Intent and rejected by rail 2.
- **P7. Recorded decisions** (see C12): `reviewer.md:54-55` says don't raise. `SKILL.md:253` says don't drop a candidate on a recorded cost. Memory `decisions-are-situational` says don't cite a decision outside its situation.
- **P8. The word limit against "name each file".** `SKILL.md:225` sets 400 words. `reviewer.md:31-33` says to read each rule whole and name each file with its findings, `none` or `inconclusive`. For the spend-limits range the design reviewer gets 20 files, 1,121 lines (see below).
- **P9. writing-for-agents against workflow rules.** `reviewer.md:34-36` asks the reviewer to judge by the plugin skill, "where it and a rule … disagree, the rule wins". The reviewer raises findings the main session must reject by rule.

## What loads when (question 1)

Method: `paths:` read by `.misc/lint/rule-filters.mjs`'s own `filtersOf`, matched with `Bun.Glob` as
the script does (script: /private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/loadcount.mjs). The rules corpus is 51 files, 2,942 lines. 2 files (`workflow/commit-scope.md` 22 lines, `workflow/commits.md` 71 lines) have no `paths:` and load in every session: 93 lines.

| An agent reads | rule files | rule lines | plus CLAUDE.md | plus user rules |
|---|---|---|---|---|
| `application/core/chat/services/chat/chat-store.service.ts` | 40 (2 + 38) | 2,284 | root 40 + application 28 | 116 |
| `application/core/chat/domain/chat/chat-policy.ts` | 37 | 2,113 | 68 | 116 |
| `application/core/chat/__tests__/domain/chat/chat-policy.test.ts` (one test) | 39 (incl. all 5 test rules and every `application/**` design rule) | 2,282 | 68 | 116 |
| `docs/knowledge/architecture.md` | 5 (claude-md, instruction-patterns, toolkit + 2) | 272 | 40 | 116 |
| `apps/api/api.layer.ts` | 29 | 1,645 | 40 + apps 38 | 116 |
| `kernel/config/app-env.ts` | 29 | 1,660 | 40 + kernel 32 | 116 |
| `runtime/app.stack.ts` | 25 | 1,431 | 40 + runtime 33 | 116 |
| `scripts/main.ts` | 24 | 1,364 | 40 + scripts 40 | 116 |
| `Makefile` | 4 | 184 | 40 | 116 |

So one `.ts` file under `application/` brings in about 2,100–2,300 rule lines, about 2,450–2,500 lines in all.

**`make review-rules BASE=e059c1c526~1`** (the spend-limits squash, 488 files changed, plus the 2 lab commits since): it lists 50 of 51 rule files (all but `workflow/pull-requests.md`), **2,890 lines**. Split as Review 3 says:
- design reviewer: 20 files, 1,121 lines;
- effect + alchemy + drizzle reviewer: 24 files, 1,451 lines;
- workflow reviewer: 6 files, 318 lines, plus the touched `CLAUDE.md` files, which the main session adds by hand.

Other ranges: `1cecad3ec6` (#121, 51 files) 49 files / 2,823 lines; `7c08e51ef2` (#118) 49 / 2,823; `573ea67eb6` 50 / 2,890; a docs-only range (`5f9cd3ee13`, `45ad2c1736`) 5 / 272. Any range that touches one `application/` `.ts` file plus a test gets nearly the whole corpus.

**`make review-rules` never lists** (it reads only `.claude/rules/`, `rule-filters.mjs:35-46`), though these hold binding lines:
- all seven `CLAUDE.md` (229 lines; Review 3 adds the touched workspaces' by hand, the root one is not named);
- `docs/knowledge/decisions.md` (2,380 lines; Design only, "those that bind");
- `docs/knowledge/architecture.md` (619; Design only);
- `docs/knowledge/testing.md` (198; linked from rail 4 and close, given to no reviewer);
- `docs/knowledge/glossary.md` (686);
- `.claude/skills/lab/SKILL.md` (279) and `stops.md` (92; Design only);
- `.claude/agents/*.md` (211);
- `docs/knowledge/sdd.md` (185), `docs/knowledge/tooling.md` (698; the Purpose of `workflow/tooling.md` points there);
- the user-global rules `~/.claude/rules/*.md` (116) and the memory files.

## Duplicates across files

- **D1. What one commit holds:** `commit-scope.md` one-change-per-commit; `SKILL.md:41-49` rail 5; `implementer.md:37-43`; `sdd.md:60`; root `CLAUDE.md:24` ("in the commit that changes what they describe"); memory `one-commit-per-issue`. Five copies, two disagreeing on tests (C3).
- **D2. Replays gated by make check:** `toolkit.md` toolkit-change-gated-by-make-check = `sdd.md:135-137` = decisions.md › Toolkit changes gated by `make check`.
- **D3. Round ids and fix bodies:** `commits.md` lab-round-id, `SKILL.md:265-270` Rounds, `SKILL.md:85-87` (micro `Fixes "<subject>"`), `implementer.md:40-43`.
- **D4. No timeout/cap/retry/guard; delete first:** `SKILL.md:25-30` rail 2, `implementer.md:27-32`, `sdd.md:66`.
- **D5. Passes and Later:** `SKILL.md:60-70` and `sdd.md:76-84`, nearly word for word ("Never deferred: a security hole, a loss of stored data, an irreversible contract").
- **D6. What needs the lab:** root `CLAUDE.md:25-30` and `sdd.md:3-5` ("A typo, a version bump or a doc fix needs none").
- **D7. Squash merge only:** root `CLAUDE.md:31-33`, `pull-requests.md` squash-merge, `sdd.md:104-105, 121`.
- **D8. The review range:** `SKILL.md:219-221` and `review-brief/SKILL.md:15-18`.
- **D9. Glossary / decisions overrides:** root `CLAUDE.md:35-36` and `sdd.md:128-131`.
- **D10. Alchemy by file subpath:** `packages/CLAUDE.md:9-13` and `kernel/CLAUDE.md:14-16`.
- **D11. What a Shape holds and what the shaper reads:** `SKILL.md:108-126, 155-161` and `shaper.md:16-23`.
- **D12. Config read in the service's layer:** `workflow/tooling.md` service-reads-its-settings and `docs/knowledge/tooling.md:461-477`.
- **D13. A check seen red:** `SKILL.md:39-40`, `implementer.md:34-35`, `workflow/tooling.md` guard-change-seen-red, `sdd.md:59`.
- **D14. Model passed explicitly:** `toolkit.md` agent-model ("both passed on every spawn, as a typed agent's frontmatter wins otherwise") and memory `explicit-model-for-typed-agents`. The memory's claim that researcher.md sets `sonnet` is stale.
- **D15. Facts by researcher, library claims at source:** `SKILL.md:50-55` rail 6 and memories `library-claims-at-their-source`, `define-concepts-precisely`.

Share I would delete or merge: about 200 of about 2,200 topic lines (≈9%; estimated by summing the units marked merge/delete, not counted line by line). Most of it is in sdd.md history, the commit-scope/rail 5/implementer copies, the root CLAUDE.md copies, and the Passes copy. The larger cost is not the size but the 19 conflicts and the review-rules load (2,900 lines per feature range).

## Unverified

- That Claude Code loads `paths:`-scoped rules and nested `CLAUDE.md` in spawned subagents the same way as in the main session (assumed for the load table).
- That `SubagentHandback` is the tool name a PreToolUse hook sees in auto mode (stated by `make-check.sh` comments; not run).
- That the precedence `ask` over `allow` holds for `Bash(git *)` against `Bash(git reset --hard*)` (Claude Code docs; not run here).
- The GitHub repo setting "Allow squash merging, default message title and description" (`pull-requests.md`); not queried.
- Whether `shared-files` and `lambda` tickets are finished (roadmap says shared-files paused), so whether they too break sdd.md:106.
- The layer CLAUDE.md bullets' code claims beyond the symbols grepped; left to the architecture audit.
- Line-share estimate (≈9%) is a hand sum, not a measured count.
