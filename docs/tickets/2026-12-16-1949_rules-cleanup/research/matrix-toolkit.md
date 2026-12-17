# Matrix: the toolkit slice (L1, second phase)

Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup` at 0baa8dbf9a. Read-only. This is a
researcher's verdict per unit, on the four axes of the brief. The owner decides.

**Slice.** Every `###` block of `.claude/rules/workflow/*.md`, plus the non-`###` "The test" of
`claude-md.md`. Every bullet or paragraph of the seven `CLAUDE.md`. Every rail, move and Review
step of `.claude/skills/lab/SKILL.md`. Every paragraph of `.claude/agents/*.md`. That is 1,089
lines (`wc -l`) in 162 units.

**Axis 3 for this slice** asks what a tool, a `make` target or the harness already enforces. Where
a layer `CLAUDE.md` line describes code, the axis uses the code instead. Abbreviations:
- `nic`: not-in-code (a procedure, a why, or a forbidden alternative);
- `enf:<x>`: enforced by x;
- `shows`: the code or `git log` follows the line, with counts.

**Record.** Fates come from `history.md` and `hist/cites-dedup.json`, matched by file name, given
as fixed:rejected:Later. Churn counts commits on all 95 PR heads that touch the file
(`hist/prs.git`), split into all/OWNER/REVIEW.

**C-good.** The verdict table has no row for a unit of worth C whose text is good. I mark these
`keep` and tag them `C-good`. The owner may treat them as candidates to cut.

## .claude/rules/workflow/claude-md.md
Record: 8:0:2 · churn 6/1/0.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| The test (not a `###` block) | B | vague | nic | in file record | sharpen | "When in doubt, cut" reads as a licence to cut existing lines, against memory token-cuts-threshold. Say "don't write it"; make it a block. |
| one-author-per-fact | B | absolute-but-broken | nic | none | sharpen | The table has no row for skills, agents or memory. Toolkit's D1–D15 list 15 restated facts. Add the rows; the layer row conflicts with lesson-changes-a-rule (O3). |
| only-the-binding-constraint | B | good | nic | none | keep | SKILL.md:236-239 holds evidence, not dates, chains, tickets or tombstones; it is not broken. |
| requirement-is-a-traits-block | C | good | shows (every workflow rule) | none | keep | C-good. doc-lint does not check the shape (`grep Subject .misc/lint/*.mjs`: none). |
| size-limits | B | good | enf:doc-lint reads it | none | keep | `markdownlint-cli2.mjs:22-29` parses this exact line, so deleting it breaks the lint. Root and scripts `CLAUDE.md` are at 40/40. |

## .claude/rules/workflow/commit-scope.md (no `paths:`, every session)
Record: 0 by name. 10 findings were rejected as "pushed, no amend", and 4 `Later` lines remain (history.md:117,124-127). Churn 4/1/0.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| one-change-per-commit | B | several-requirements | nic; pre-commit runs typecheck+biome only (.husky/pre-commit) | owner override #8 (docs deferred, d256b1ee58) | sharpen | Split "one author" into its own block. This stays the one home, as it loads in every session; SKILL rail 5 points here (O4, O5). |
| body-says-what-and-why | C | no-boundary | nic | 10 rejected, 4 Later | sharpen | Add a line on where a pushed body's unrun fact is fixed: the next commit's body, never an amend. That ends the recorded no-amend rejections. |

## .claude/rules/workflow/commits.md (no `paths:`, every session)
Record: 4:0:0; history A7 is unsettled. Churn 4/0/0. Worth B where `main`'s squash history is permanent.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| commit-format | B | good | shows: 62/65 `main` subjects match; no commit-msg hook (`ls .husky`) | none | keep | The 2 that miss are #31 and #32, older commits. Body parts are not visible in `--oneline`, so a pointer would lose them. |
| subject-line | B | good | shows: 0/65 over 50 chars past the prefix | none | keep | Nothing checks it but review. |
| scope-of-the-subject | B | good | mixed: PR #119 `refactor(chat-layout)` used the slug | A7 unsettled; roadmap-memory C1 | owner | SKILL.md:85 says a micro takes the area; this line says the slug. See O1. |
| decision-paragraph | B | good | shows: 57/65 `main` bodies carry `Decision:` | none | keep | One requirement (when a `Decision:` is required); body-says covers only the facts inside it. |
| refs-paragraph | C | good | shows: 35/65 bodies | none | keep | C-good. The Subject already bounds it. Whether the folder outlives the lab is O7. |
| lab-round-id | C | good | shows (Rounds grep finds L0.1, L0.2) | none | merge -> .claude/skills/lab/SKILL.md#rounds | It is only a pointer, and round ids exist only inside a lab. |
| gitmoji-and-type | C | good | shows: 7 pairs used on `main`, all in the table | none | keep | C-good. A closed list with no other author. |

## .claude/rules/workflow/instruction-patterns.md
Record: 6:0:0 · churn 3/0/0.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| pattern-not-instance | C | good | enf part: doc-lint refuses a `.ts`/`.json` path (`markdownlint-cli2.mjs:45-51`) | 6 fixed | keep | C-good. Broken by scripts/CLAUDE.md:31 (`StagePolicy.ensureKind`) and kernel/CLAUDE.md:7 (`MessageQueue.Class`). |
| link-the-owner | C | several-requirements | nic | none | merge -> .claude/rules/workflow/claude-md.md#one-author-per-fact | "Link, never restate" is that rule's Requirement. Broken at runtime/CLAUDE.md:10-14, a list `grep` reproduces. |
| one-example-per-ambiguous-line | C | good | nic | none | keep | C-good. Its "`+` line passes" is broken elsewhere: schemas.md:49 and where.md:46 use `=== undefined`, which lint refuses (libraries C1). |

## .claude/rules/workflow/pull-requests.md (`paths: .github/**`; an agent's PR work matches it only through the root CLAUDE.md pointer)
Record: never named (history.md:183) · churn 4/0/0.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| squash-merge-with-the-description | B | good | shows: every `main` commit since #31 is one squash | none | keep | The repo setting is not queried. Root CLAUDE.md:31 states the policy; this block gives the command. |
| pr-title | B | good | shows: the 9 squashes since 2026-12-04 match | none | keep | — |
| pr-body | B | good | shows: template sections in the squashes | none | keep | — |
| how-to-read | C | good | shows: 9/9 squashes since the rule (2ac13f6909, 2026-12-04) | none | keep | C-good. Memory push-each-commit-to-pr restates the refresh. |
| reviewer-only-block | B | good | shows: 0 leaked `<!--` since 2026-12-04; 6 before | none | keep | — |
| one-merge-at-a-time | B | good | nic (procedure) | none | keep | — |

## .claude/rules/workflow/tooling.md (`paths:` manifests, Makefile, .env, kernel/config, lint, tsconfig)
Record: 28:3:3, but the file name also matches docs/knowledge/tooling.md · churn 23/3/3.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| service-reads-its-settings | A | several-requirements | shows: `layerFromConfig` ×4, e.g. user-run-limit.ts:22; sweep #36 `real=false` | 3 OWNER rounds | owner | Its `paths:` never match `application/**`. It conflicts with layers-clients.md:12-14 (libraries C3); the code follows this line (llm.client.ts:50-54). See O2. |
| guard-change-seen-red | B | good | nic (procedure) | none | keep | The one home. SKILL rail 4's last sentence and implementer.md:35 repeat it. |

## .claude/rules/workflow/toolkit.md
Record: 1:0:0 · churn 6/1/1.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| dispute-settled-by-a-run | C | good | nic | none | keep | C-good. It answers the owner's "not argue with itself endlessly". |
| lesson-changes-a-rule | B | absolute-but-broken | nic | owner override #12 (2f8ce40565: a fact moved out of runtime/CLAUDE.md) | owner | "Never a `CLAUDE.md`" against the one-author-per-fact row "`<layer>/CLAUDE.md`" (toolkit C9). See O3. |
| procedures-are-skills | D | good | shows: no `.claude/commands`; 2 skills, no colon | none | delete | Nothing is left to decide. |
| tool-limits-on-the-agent | B | absolute-but-broken | contradicts: implementer has no `disallowedTools` (implementer.md:1-18) | none | sharpen | Its limits are prose (implementer.md:48-51), and the main session writes the shaper's output (SKILL.md:126). Say where prose limits are allowed; drop "skill persists". |
| toolkit-change-gated-by-make-check | C | good | nic | none | keep | The binding home. sdd.md:135-137 should link here (toolkit D2). |
| agent-model-fits-the-task | C | several-requirements | enf part: frontmatter opus/medium or high on 3 agents; implementer has none | memory explicit-model is stale ("sonnet" vs researcher.md:6 `opus`) | sharpen | Keep the table. Move the fable cap and the report's tokens line into a block of their own; the Purpose's "matched high" belongs in sdd.md. |

## .claude/CLAUDE.md (root, always loaded, 40/40)
Record: 2:0:0 · churn 29/1/3.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| title + description | C | good | — | — | keep | C-good; the only always-loaded statement of what the app is. |
| Map → architecture.md | C | good | — | — | keep | A pointer. |
| make bullet | B | absolute-but-broken | `make help`: the targets exist | none | sharpen | "Run everything through make" is broken by tooling.md:30-35 (vitest on one file; toolkit C15). Say "every target through make"; cut the inspector narration. |
| bun add `--catalog` | B | good | shows: 73/73 workspace dependencies use a named catalog; no check enforces it | none | keep | Always loaded, while `bun add` edits no file a rule's `paths:` would match. |
| read effect/core.md before naming an Effect API | B | good | nic | none | keep | core.md loads only on `*.ts`, and a plan opens none. |
| composition bullet | B | several-requirements | nic | owner override #11 (6683f79de6) | sharpen | Keep the trigger to read composition.md; the bold rule restates its unit-keeps-one-purpose. |
| update docs in the same commit | C | absolute-but-broken | nic | owner override #8 (d256b1ee58: docs deferred) | merge -> .claude/rules/workflow/commit-scope.md#one-change-per-commit | "Its tests and docs with it" already says it there. |
| lab bullet | B | good | nic | none | keep | The only trigger without `/lab`; cut the sdd.md:3-6 copy instead. |
| `main` through a squash-merged PR; branch `<type>/<slug>` | B | good | shows (65/65 first-parent commits) | none | keep | The only always-loaded line. pull-requests.md loads only on `.github/**`. |
| read pull-requests.md before a PR | B | good | nic | none | keep | The only way that rule loads. |
| glossary bullet | C | good | nic | none | keep | C-good. It overrides plugin skills; cut the sdd.md:128-131 copy. |
| decisions bullet | B | good | nic | none | keep | It asks to read the decision before rewriting it, which does not clash with decisions-are-situational. The clash is reviewer.md:55 (O12). |
| English | C | good | shows | none | keep | C-good. |

## runtime/CLAUDE.md
Record: 12:7:2 · churn 91/26/20, the highest of the slice.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| intro | C | good | — | — | keep | C-good; pointers. |
| stack loads app code by dynamic `import()` | B | several-requirements | shows: app.stack.ts:128-129 | in file record | sharpen | Keep the why (re-plan on save). Cut the list of the static graph's imports (:10-14), which `grep` reproduces. |
| resources here, client layers on the class, no barrel, no other Lambda's class | B | several-requirements | shows: api.app.ts:1, workers.app.ts; sweep #81 `real=false` | in file record | sharpen | Split "where resources and layers live" from "what a Lambda's file imports". |
| know what a command reaches; floci; never `alchemy`; stop before destroying | A | several-requirements | nic; settings allow `Bash(make *)`, `rm *`, `git *` | in file record | sharpen | Split. The repo-wide "stop and ask before destroying" belongs in root CLAUDE.md. No guard proposed. |
| Lambda init → layer-variant-is-a-static | B | good | — | — | keep | Already a pointer. |
| no physical names | A | good | shows: 0 hits (grep of name props in runtime) | none | keep | Code cannot show the why: a changed logical id loses the data. |

## scripts/CLAUDE.md (40/40)
Record: 3:2:3 · churn 21/1/4.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| intro | C | several-requirements | shows (`git ls-files scripts`) | — | sharpen | Keep "make is the one entry; a target maps variables to flags". Cut the folder narration, which `ls` reproduces. |
| a command reads flags, calls a service; values in `<topic>.model.ts` | B | no-boundary | shows: stage/, worktree/; sweep #76 `real=false` | in file record | sharpen | scripts/llm-price/ has no model file (`git ls-files`). Add "where the command has values or refusals of its own". |
| imports kernel/config, packages, a lazy module service | B | good | shows: refresh-llm-price.command.ts:17-19; 0 `runtime` imports | in file record | keep | — |
| a setting from `Config` via `fromDotEnvContents` | B | good | shows 2/2: stage.service.ts:65, worktree.service.ts:51 | none | pointer | Replace by "as stage.service.ts:65". |
| a child that holds the terminal | B | good | shows 1/1: scripts-program.service.ts:79-80, the one spawn site | none | pointer | Replace by "every child runs through scripts-program.service.ts". |
| a refusal is a TaggedError with userMessage | C | good | shows: 13 userMessage overrides | none | pointer | Replace by "as worktree.model.ts:68". |
| a prompt only where a flag is missing; never `--wizard` | B | good | shows: scripts-confirm.ts:28-38 | none | keep | Code cannot show the forbidden alternative (`--wizard` exits 0 without a TTY). |
| a stage runs under its kind's commands | A | good | enf: stage-policy tests run in `make check` | none | pointer | Replace by "scripts/stage/stage-policy.ts"; the rest is narration. |
| `deploy-app --yes` | B | good | nic | none | merge -> docs/knowledge/tooling.md#run-and-debug | tooling.md:182-185 says the same. |
| a test through `Command.runWith` and `recordSpawner` | C | good | mixed: sweep #87 `real=true` (helper vs inline provide) | none | merge -> docs/knowledge/tooling.md#tests | The tooling.md:101 table row says the same. |

## packages/CLAUDE.md
Record: 3:0:0 · churn 54/0/6.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| intro (a package knows no app) | B | good | nic | — | keep | — |
| a web-imported package: no Bun APIs | B | good | no Biome ban found for packages/ui (biome.base.json overrides) | none | keep | Unverified whether tsconfig types refuse it. |
| Alchemy only by a file's subpath | B | good | shows: every packages/ and kernel/ import is deep; sweep #81 `real=false` | none | keep | The one home; kernel's copy merges here. |
| a file holds one role | C | good | sweep #75 `real=false` | none | keep | C-good. |
| a group in `<package>-<what>.ts` | C | good | mixed: sweep #43 `real=true` (class vs file name, 11:6) | none | keep | Already a pointer to naming-groups.md. |
| add a package | C | good | — | — | keep | A pointer. |

## application/CLAUDE.md
Record: 7:0:0 · churn 112/9/11.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| intro | C | good | — | — | keep | Pointers. |
| no I/O outside `adapters/` | A | several-requirements | enf: tsconfig.base.json:53-66 (Date, randomUUID, fetch, process.env) | in file record | sharpen | Cut the `make typecheck` list, which tsc prints. Keep the adapter and argument rule. |
| a module's `domain/` is pure | B | good | enf part: Biome override `application/*/*/domain/**` bans the kernel | none | keep | The "model declares again" half is not in code (design C14, weak). |
| one double per leaf | B | good | mixed: sweeps #10, #20, #96 `real=true` (recording forms) | none | keep | The sweep's mix is in the recording form, not in "one double". |
| `queues/` and `adapters/` connect a module | B | good | enf part: tsc refuses a queue unhandled or handled twice (handlers.md) | none | keep | — |

## apps/CLAUDE.md
Record: 9:1:2 · churn 110/14/14.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| intro | C | good | — | — | keep | C-good. |
| an app's layers are one class `<App>App` | B | good | shows: sweeps #51, #52 `real=false`; TS2307 refuses Alchemy | in file record | keep | — |
| a web feature that asks the api takes `{ server: false }` | B | good | shows 1/1: health-panel.ts:67 | none | keep | Code cannot show the why (the server never builds `ApiClient`). |
| apps never import each other | B | good | shows: 0 cross imports | none | keep | — |
| the web declares no workspace but `packages`; snapshot; memo | A | good | nic | none | keep | Otherwise a deploy silently keeps the old web. |
| API contract in `rest-api` (long) | B | several-requirements | enf part: typecheck sentence; sweep #59 `real=false` | in file record | sharpen | Split the wire-shape rules from the folder rules; cut the restated typecheck sentence (:33-34). Decisions C4 touches `buildApi<Model>`. |
| `apps/e2e` is a test app | C | good | — | none | keep | C-good. |

## kernel/CLAUDE.md
Record: 5:1:0 · churn 58/6/5.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| intro | C | several-requirements | — | — | sharpen | Its instances (`S3Bucket`, `MessageQueue.Class`, `RDS.Connect`) break pattern-not-instance. Cut it to what the kernel is. |
| a client any app could use goes to `packages/*` | B | good | nic | none | keep | — |
| Alchemy only by subpath | B | good | shows | none | merge -> packages/CLAUDE.md | Duplicate D10, near word for word; the next bullet already links packages/CLAUDE.md. |
| a kernel part groups as a package does | C | good | — | — | keep | A pointer. |
| app numbers and errors stay in the kernel | B | good | nic | none | keep | — |
| the migrations live here | B | good | shows | none | keep | — |
| how the data layer gets a client | C | good | — | — | keep | A pointer. |
| the data layer speaks its own types | B | good | enf part: Biome `kernel/data/**` override | none | keep | — |
| the data layer imports no queue | B | good | nic | none | keep | — |

## .claude/skills/lab/SKILL.md
Record: 3 fixed by name. SKILL.md:118 already answered spend-limits-6. Churn 66/11/17.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| header (orchestration) | B | good | nic | none | keep | — |
| rail 1: the owner's edits first | A | good | nic | none | keep | The owner's work is at stake. "Ask whose" is in mild tension with memory ask-only-critical (roadmap-memory C2). |
| rail 2: no by default | B | good | nic | none | keep | Design C12 reconciles minimal and stops.md here. Hunt and Intent disputes (P2, P6) arise in reviewer.md. |
| rail 3: stop | B | good | nic | none | keep | — |
| rail 4: red, then green | B | good | nic | none | keep | The last sentence repeats guard-change-seen-red. |
| rail 5: one step, one commit | B | absolute-but-broken | nic | none | owner | :44 "tests apart" against :76 and implementer.md:35 "code and tests" (O4). The lab.md lines clash too (O5). Then cut to a pointer to commit-scope. |
| rail 6: facts yours, decisions the owner's | B | good | nic | none | keep | Memory library-claims-at-their-source restates it. |
| rail 7: done is visible | B | good | nic | none | keep | — |
| rail 8: on the owner's word | B | good | enf part: settings ask `gh pr create*` | none | owner | "Each move starts on it" against memory ask-only-critical (roadmap-memory C2, C4). See O6. |
| Passes and `Later` | B | absolute-but-broken | nic | none | sharpen | "Never deferred: a security hole" is broken by roadmap 33, Planned since 2026-11-27 (roadmap-memory C10). Say where a hole found outside a lab goes. |
| Micro | B | several-requirements | nic | A7 | sharpen | Cut the subject and fix-body format to a pointer to Rounds (toolkit D3). Its scope clause is O1. |
| Macro | C | good | — | none | keep | C-good. |
| Every move 1: pick the lab | B | good | nic | none | keep | Wrong-tree rules otherwise load. |
| Every move 2: "Rail 1." | D | good | — | none | delete | Rail 1 already says "before you write anything". |
| Every move 3: read lab.md | B | good | nic | none | keep | — |
| Every move 4: markers grep | C | bad-example | run: 1 false hit, docs/knowledge/roadmap.md:527 (`[D]` in prose) | none | sharpen | Add `':!docs/knowledge/roadmap.md'` to the pathspec, or anchor the marker. |
| Every move 5: shaper drafts, Shape review | B | several-requirements | nic | none | merge -> .claude/agents/shaper.md | 18 lines, ~10 requirements. Move the Shape's content to its author; keep "a shaper drafts it, Rules and Design review the draft". Conflicts C1, C2, C7. |
| Every move 6: one chat line per write | C | good | nic | none | keep | C-good. |
| The file | B | good | shows: `_template/lab.md` exists | none | keep | — |
| init | B | good | nic | none | owner | "Status becomes a link to the folder" against sdd.md:106 "folder removed"; 4 folders remain (toolkit C11). See O7. |
| step | B | several-requirements | nic | spend-limits: 11 questions put to the owner | sharpen | The question budget is split over step, shaper, Every move 5 and Review 5 (P5). State it once. |
| your move, or none | C | good | nic | none | keep | C-good. |
| research | B | good | nic | none | keep | — |
| implement | B | absolute-but-broken | pre-commit runs `make typecheck` on any commit (.husky/pre-commit) | none | sharpen | A Rules pass on the commit, then `review` (C5, see O8). The learn-step draft commit fails the hook when red (C6). |
| run | B | absolute-but-broken | nic | none | owner | :195-197 runs steps unattended as a workflow; :222-224 says reviewers "never inside a Workflow" (C8). See O9. |
| review (pointer) | D | good | — | none | delete | A pointer to the section below only. |
| close | B | absolute-but-broken | worktree-remove refuses uncommitted work (worktree.model.ts:68) | none | sharpen | A red draft can be committed neither green nor with `--no-verify`. Say how a red draft is dropped. The folder link is O7. |
| Review header: one round | B | absolute-but-broken | nic | none | owner | "No pass runs again", yet a Shape review, a commit Rules pass, `review L<n>` and `review all` follow (C5). See O8. |
| Review 1 | C | good | — | none | keep | C-good. |
| Review 2: the range | B | good | nic | none | keep | — |
| Review 3: dispatch | A | absolute-but-broken | nic | memory: a reviewer deleted a lab tree on 2026-12-02 | sharpen | "And nothing else" leaves no room for the safety lines (C17). Put the safety lines in reviewer.md, so a brief needs none. |
| Review 3: Intent sources | B | good | nic | none | keep | — |
| Review 3: Hunt sources | B | good | nic | none | keep | — |
| Review 3: Rules split | B | several-requirements | nic | none | sharpen | Move the evidence sentence (:236-239, "1.9×") to sdd.md › Why each part. |
| Review 3: Design sources | B | good | nic | none | keep | — |
| Review 4: decide | B | absolute-but-broken | nic | 50/121 rejections "does not apply" (history.md:111) | owner | A hard finding whose fix changes the shape fits two bullets. On a Shape, every finding changes the shape (P1, C2). See O10. |
| Review 4: fixes in one REVIEW commit, no new test helper | B | good | nic | none | keep | — |
| Review 5: report | B | good | nic | none | keep | No question cap (P5), a decision left to the owner. |
| Rounds: the id | B | good | shows: `git log` L0.1, L0.2 | none | keep | The one home; commits.md's lab-round-id merges here. |
| Rounds: the search | C | good | run: finds L0.1, L0.2 | none | keep | C-good. |
| Lessons | B | absolute-but-broken | nic | none | sharpen | "A toolkit one proposes a check" against memories no-guards-for-unseen-harm and architecture-rules-not-biome (C10). Say: a rule line, a check only as an option with its cost. |

## .claude/agents/implementer.md
Record: 0 · churn 63/4/3.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| frontmatter | B | stale | enf: hooks call make-check.sh | none | sharpen | "Spawned by /lab run" is stale: `implement` and micro spawn it too (SKILL.md:81, :178). |
| intro | C | good | — | — | keep | C-good. |
| The step, whole | B | good | nic | none | keep | — |
| The least behaviour, in composed units | B | good | nic | none | keep | The agent never reads SKILL.md, so its own copy of rail 2 is its only source. |
| Test first | B | absolute-but-broken | nic | none | owner | "~400 changed lines of code and tests" against rail 5's "tests apart" (O4). |
| One commit for the step | B | several-requirements | enf part: the hook runs `make check` at handback | none | owner | It makes the step's one commit but may not touch lab.md, while rail 5 puts lab.md lines in that commit (C4, O5). |
| Leftovers | B | good | nic | none | keep | Said nowhere else. |
| Yours is the code | A | good | prose only; settings allow `git *`, `gh *` | none | keep | See tool-limits-on-the-agent. |
| Secrets stay unread | A | good | nic | memory: an agent printed a key on 2026-12-03 | keep | — |
| The gate | C | good | enf: make-check.sh:22-26 prints the same instruction when red | none | delete | It restates what the hook says at the moment it applies. |
| Rules arrive by path | B | good | nic (harness fact) | none | keep | "After a Write, too late" is unverified. |
| Report | C | good | — | none | keep | C-good. |

## .claude/agents/researcher.md
Record: 0 · churn 26/1/2.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| frontmatter (opus, medium, no Edit/Write) | B | good | enf: `disallowedTools` | memory explicit-model is stale about it | keep | — |
| intro | C | good | — | — | keep | C-good. |
| read-only, but for a temp directory | A | good | enf part: no Edit/Write; Bash open | none | keep | — |
| primary sources in order | B | good | nic | none | keep | — |
| facts, not decisions | B | good | nic | none | keep | — |
| Report | C | good | — | none | keep | C-good. |

## .claude/agents/reviewer.md
Record: 1:0:0 · churn 64/3/3.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| frontmatter | B | good | enf: no Edit/Write/Agent/Workflow; Bash open | none | keep | — |
| intro | A | no-boundary | nic | memory reviewer-briefs-carry-safety (2026-12-02 incident) | sharpen | Add the safety lines here (no destroy commands, no secrets, `git ls-files \| xargs grep`), so every brief carries them. |
| Intent | B | no-boundary | nic | rejections tagged intent: 13 (history.md:121) | sharpen | "What the diff does that nothing asks for" flags new composed units that rail 2 accepts (P6). Exempt a wrap or a composed unit serving an asked behaviour. |
| Hunt | B | good | nic | hunt: 11 rejected | keep | The deferral (P2) is SKILL's, not this line's. |
| Rules | B | absolute-but-broken | nic | rules: 30 rejected | sharpen | "None on the shape" (:34) against its own :13 and SKILL.md:122 (C7). Say: on a draft Shape, cite rows; never a design candidate. |
| Design | B | several-requirements | nic | design: 5 rejected | owner | "Re-opened only on real friction" (:55) against SKILL.md:253 and memory decisions-are-situational (C12). See O12. |
| Each finding | B | good | nic | none | keep | — |
| hard vs judgement | B | good | nic | 15 judgement `Later` lines in spend-limits | keep | Deferred by construction (P3), but the definition itself is sound. |
| tests: prefer removal | B | good | nic | none | keep | The reviewer does not read SKILL.md's Review 4, which is the main session's copy. |

## .claude/agents/shaper.md
Record: 0 · churn 1/0/0.

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| frontmatter (opus, high) | B | good | enf: `disallowedTools` | none | keep | — |
| intro | C | good | — | — | keep | C-good. |
| What a Shape holds | B | good | nic | none | keep | The author of Shapes; SKILL Every move 5 merges here (the reverse of the first audit). |
| Read before you draft | B | good | nic | none | keep | Takes SKILL's copy. |
| Facts by a run (+ safety) | A | good | nic | none | keep | — |
| Decisions are the owner's | B | absolute-but-broken | nic | 5/121 rejections were "two rules pull apart" | owner | Three answers for one conflict: `[Q:ai]` here, SKILL.md:118-119 and rule-conflicts.md (C1). See O11. |
| Report | C | good | — | none | keep | C-good. |

## Counts

162 units:

| Verdict | Count |
|---|---|
| keep | 105, of which 39 are C-good |
| sharpen | 29 |
| pointer | 4 |
| merge | 7 |
| delete | 4 |
| owner | 13 units, 12 questions |

Lines today: 1,089. If every verdict were applied, the slice would hold about 1,005 lines, an
estimate summed by hand. Sharpening adds about 15 lines: the boundaries and reviewer.md's safety
lines.

## Where my verdict differs from the first inventory (toolkit.md)

1. **commit-scope › one-change-per-commit.** First: merge into SKILL rail 5. Mine: keep it as the
   one home, sharpened, and cut rail 5 to a pointer. The rule has no `paths:`, so it loads in every
   session and binds micro and non-lab commits too.
2. **implementer › least behaviour** and **reviewer › tests: prefer removal.** First: merge into
   SKILL. Mine: keep. A spawned agent does not load SKILL.md (`disable-model-invocation: true`),
   so its definition is its only source.
3. **root CLAUDE.md › `main` through a squash-merged PR.** First: merge into pull-requests.md.
   Mine: keep. pull-requests.md has `paths: .github/**`, so it loads on no PR work, and the
   `<type>/<slug>` branch rule lives only here.
4. **commits.md › decision-paragraph.** First: merge into body-says. Mine: keep. It is the one
   line requiring a `Decision:`; body-says only rules the facts inside it.
5. **SKILL Every move 5 against shaper.md.** First: shaper merges into SKILL. Mine: the reverse.
   The shaper authors Shapes, and Every move 5 is 18 lines of ~10 requirements.
6. **workflow/tooling.md › service-reads-its-settings.** First: rewrite. Mine: owner, from
   libraries C3. The code (llm.client.ts:50-54) follows this line against
   layers-clients.md:12-14.
7. **toolkit › toolkit-change-gated-by-make-check.** First: merge into sdd.md. Mine: keep. The rule
   binds; sdd.md:135-137 explains and should link to it.
8. **implementer › The gate.** First: keep. Mine: delete. make-check.sh:22-26 returns the same
   instruction when red.
9. **scripts/CLAUDE.md:21-34, four bullets.** First: keep. Mine: pointer. The code shows each one
   consistently:
   - stage.service.ts:65;
   - scripts-program.service.ts:79-80;
   - worktree.model.ts:68;
   - stage-policy.ts with its tests.
10. **application/CLAUDE.md › no I/O.** First: keep. Mine: sharpen. Its typecheck sentence
    restates tsconfig.base.json:53-66.
11. **commits.md › refs-paragraph.** First: rewrite. Mine: keep. Its Subject already bounds it,
    and the folder question is O7.
12. **SKILL › Passes and `Later`.** First: keep. Mine: sharpen. Its absolute "never deferred: a
    security hole" is broken by roadmap 33 (roadmap-memory C10).
13. **only-the-binding-constraint.** First: broken by SKILL.md:236-239. Mine: not broken, since
    "1.9×" is evidence, not a date, chain, ticket or tombstone. I still move that sentence, under
    Review 3 › Rules split.

**Cross-audit items that touch my units:**
- roadmap-memory C1 → O1; C2, C4 → O6; C3 → O12; C8 → The test; C9 → Lessons; C10 → Passes;
  C11 → O7.
- libraries C1 → one-example-per-ambiguous-line; C3 → O2.
- design C7 and decisions C6 (name-and-body against rule-conflicts) → reviewer › Rules cites both
  files, with O11 for how to settle them.
- design C12 → rail 2 (it reconciles them).

## Owner decisions

Each block gives the two sides, what the code or record shows, my recommendation, and a question
where "yes" takes the recommendation.

**O1. A micro's commit scope.**
- commits.md:28-29: "the lab's slug (`monorepo-setup`), else the area".
- SKILL.md:85: "A subject carries the area as its scope".
- Record: PR #119 (7c08e51ef2) used the slug, `refactor(chat-layout)`. The question has been open
  on the roadmap since then (history A7).
- Recommendation: the slug always, as `git log` finds a micro by its branch's slug. SKILL Micro
  drops its scope clause.
- **Do I make the slug the scope of every lab commit, micro included?**

**O2. Who reads a client's key.**
- workflow/tooling.md:16-20: "a service reads the setting it owns from `Config` in its own layer …
  one that several layers … read is a `Config` of `@app-template/kernel/config`".
- effect/layers-clients.md:12-14: "a client of ours takes its settings as options, or as `Config`
  values its caller names …, never a key of its own".
- Code: `LlmClient.layerClientFromConfig` reads `anthropicApiKey` (kernel/llm/llm.client.ts:50-54,
  kernel/config/config.ts:11).
- Recommendation: add to layers-clients.md an Applicability "a kernel part's client reads its key
  from kernel/config". Also give service-reads-its-settings `paths:` that reach `application/**`
  and `kernel/**`.
- **Do I write that exception and widen the `paths:`?**

**O3. Where a lesson about one layer goes.**
- toolkit.md:21: "changes a skill, a rule or a check, never a `CLAUDE.md`".
- claude-md.md:37: "Binding constraints of one layer or workspace | `<layer>/CLAUDE.md`".
- Record: owner override #12 (2f8ce40565) moved a fact out of runtime/CLAUDE.md into layers.md.
  Root and scripts `CLAUDE.md` are at 40/40.
- Recommendation: keep "never a `CLAUDE.md`" for lessons. Narrow the table row to "constraints
  that hold for the whole layer and fit its 40 lines".
- **Do I keep the lessons ban and narrow the table row?**

**O4. The ~400-line step limit.**
- SKILL.md:44: "~400 lines of code, tests apart".
- SKILL.md:76 and implementer.md:35: "~400 changed lines of code and tests".
- Code: no step-size check exists.
- Recommendation: "code and tests", the reading two of three lines give and the diff a reviewer
  reads.
- **Do I make all three say "code and tests"?**

**O5. The lab.md lines in a step's one commit.**
- SKILL.md:41-43: "its tests, docs and `lab.md` lines with it".
- implementer.md:48: "Never edit `lab.md`", while the implementer makes that commit
  (implementer.md:37-43).
- Recommendation: rail 5 drops "`lab.md` lines". The main session writes them in the step's close
  round, which close already commits (SKILL.md:203-205).
- **Do I move lab.md lines to the close round?**

**O6. Waiting for the word inside a lab.**
- SKILL.md:58: "Each move starts on it; a PR and a merge wait for it".
- Memory ask-only-critical: "Do not stop for a yes/no on reversible work … commits on the working
  branch".
- Memory approval-gate-purpose: the owner reads each step.
- Recommendation: each step starts on your word. Inside a step, reversible moves (a commit, a
  review round, a push to an open PR) run unasked.
- **Do I write rail 8 so?**

**O7. A finished ticket's folder.**
- SKILL.md:146-147, :211: the roadmap row becomes "a link to the folder".
- docs/knowledge/sdd.md:106: "A finished ticket's folder is removed from `docs/tickets/`".
- Tree: `ls docs/tickets` still holds alchemy-move (merged 341ef8c23a), spend-limits (e059c1c526),
  lambda and shared-files.
- Recommendation: keep folders, as practice does, and cut sdd.md:106. Then roadmap links and
  `Refs:` stay valid.
- **Do I keep finished folders and cut the removal line?**

**O8. How many review rounds a step gets.**
- SKILL.md:216: "One round per step or branch … no pass runs again unless the owner asks".
- SKILL.md:122-125 (Shape review), :180-182 (`implement`: a Rules pass on the commit), and `review
  L<n>`, `review all`.
- Owner, 2026-12-16: "implement, run audits, then argue with them again".
- Recommendation: keep the Shape review (before code) and one `review L<n>` after code. Drop
  `implement`'s separate Rules pass.
- **Do I drop that pass?**

**O9. Reviewers in an unattended run.**
- SKILL.md:195-197: settled steps run "as a workflow that gives each step to an `implementer` this
  way", and "this way" includes `review`.
- SKILL.md:222-224: reviewers are "each started by the Agent tool, never inside a Workflow".
- Recommendation: the workflow only implements. The main session then runs each step's `review`
  by the Agent tool.
- **Do I write `run` so?**

**O10. A finding that is hard and changes the shape.**
- SKILL.md:249: "a rule finding marked `hard`: fix it".
- SKILL.md:250-252: "its fix changes the shape (a signature, a module, a type …) … a `[D:ai]`".
- On a draft Shape, every finding changes the shape (C2).
- Record: 50 of 121 rejections were "does not apply here".
- Recommendation: the bullets apply in written order, so the first match decides. On a draft
  Shape, the shaper fixes the finding as an `[N:ai]`; a `[D:ai]` is only for a deployed contract
  or your own line.
- **Do I write that order and the Shape case?**

**O11. Two rules pulling apart, at the Shape.**
- shaper.md:29-30: "name both and the trade-off, and put it as a `[Q:ai]`".
- SKILL.md:118-119: "a `[Q:ai]` only when the fix changes a deployed contract or two stops pull
  apart".
- design/rule-conflicts.md: "apply the one whose loss does concrete harm, and when neither does,
  leave the code … when both losses are concrete … ask".
- Record: 5 of 121 rejections were two-rule pulls.
- Recommendation: rule-conflicts.md decides. shaper.md and SKILL point to it.
- **Do I make shaper.md and SKILL point to rule-conflicts.md?**

**O12. A recorded decision in a Design review.**
- reviewer.md:55: "a recorded decision is re-opened only on real friction".
- SKILL.md:253: "a cost the code or docs already record is no reason to drop it".
- Memory decisions-are-situational (owner, 2026-12-16): "cite a past decision only when its
  situation is the same".
- Recommendation: replace reviewer.md:55 with "name the decision a candidate departs from and
  whether its situation matches this diff; raise it either way".
- **Do I make that replacement?**

## Checked (commands run; all read-only in the tree)

- `wc -l` of the 19 slice files: 1,089 lines.
- `cat -n` of each slice file.
- `ls .husky`: pre-commit holds `make typecheck` and biome on the staged files; pre-push holds
  `make test`. There is no commit-msg hook.
- `grep -n` in `.misc/lint/markdownlint-cli2.mjs`: limits are read from claude-md.md (:20-29).
  There is no traits-shape check.
- `make help`: all targets named by the slice exist.
- Over `git log --first-parent main`:
  - 62/65 subjects match `:code: type(scope):`;
  - 0 are over 50 chars past the prefix;
  - 35/65 bodies have `Refs:`, 57/65 have `Decision:`;
  - 9/9 PR squashes since 2026-12-04 carry How to read, with 0 leaked `<!--` (6 before).
- The gitmoji/type pairs used on `main`: 7, all in the table.
- Named catalogs over `git ls-files '*package.json' ':!repos'`: 73/73 named, 0 bare versions.
- tsconfig.base.json:30-66 holds the ambient ban on `application/**`, `apps/rest-api/**` and
  `apps/queues/**`.
- biome.base.json overrides with import bans, parsed with `python3 -I`.
- `git ls-files scripts`; `git grep` for `killSignal`, `Prompt.run`, `fromDotEnvContents`,
  `userMessage` and the lazy `import(` in scripts.
- `git grep` in runtime and apps:
  - `import(` (app.stack.ts:128-129);
  - the barrel `@alchemy.run/aws`;
  - `ALCHEMY_FLOCI_IMAGE`;
  - physical names (0);
  - `server: false`;
  - cross-app imports (0).
- `git grep` of `Config.*(` and `layerFromConfig`; read of kernel/llm/llm.client.ts:44-58 and
  layers-clients.md:8-20.
- `ls .claude/commands` (absent) and `.claude/skills`; agent frontmatter `grep`; settings
  allow/ask parsed with `python3 -I`, keys only.
- The SKILL markers grep (1 false hit, docs/knowledge/roadmap.md:527).
- The Rounds `--grep` for L0 (finds L0.1, L0.2); `ls docs/tickets`; the testing.md and sdd.md
  headings.
- scripts/worktree: `grep uncommitted` (worktree.model.ts:68); `.claude/hooks/make-check.sh`
  read whole.
- The code-sweep.json items 36, 51, 52, 53, 59, 76, 81 and 94, with their `verified` entries.
- The Conflicts sections of design.md, libraries.md, decisions.md and roadmap-memory.md.
- 9 memory files read: experiments-as-draft-prs, ask-only-critical, reviewer-briefs-carry-safety,
  decisions-are-situational, no-guards-for-unseen-harm, token-cuts-threshold,
  explicit-model-for-typed-agents, one-commit-per-issue, push-each-commit-to-pr.
- `hist/cites-dedup.json`: fates per slice file by regex. The churn per file comes from
  `git --git-dir=hist/prs.git log --all --no-merges -- <file>`.

**Unverified:**
- Whether a nested subagent loads skills (I assume it does not).
- Whether `disallowedTools` accepts `Bash(git push:*)`.
- Whether tsconfig refuses Bun APIs in packages/ui.
- Whether web.app.ts counts as "a Lambda's file" for the barrel ban.
- implementer's "after a Write, too late".
- The GitHub squash setting.
