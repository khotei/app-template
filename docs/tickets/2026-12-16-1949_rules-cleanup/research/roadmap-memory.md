# Audit: roadmap, session memory, owner's global rules

Topic of step L1 (learn) of lab `rules-cleanup`. Tree: /Users/v/lab/app-template at `0884ee3b16`
(`docs/rules-cleanup`). Read-only; nothing changed. Paths are relative to the tree unless absolute.
Memory = /Users/v/.claude/projects/-Users-v-lab-app-template/memory/ (39 files + `MEMORY.md`).

Columns: `hard/judgement` and `bends?` are filled only for units that instruct behaviour (memory
instructions, roadmap header lines); a roadmap entry or `Later` bullet is open work, marked `—`.

## A. docs/knowledge/roadmap.md (1448 lines)

Shape of the file: header and flow 1-47 (47 lines), ten ticket entries 49-545 (497), `Later`
546-1231 (686, 196 bullets), `Ideas to weigh` 1232-1448 (217).

### A.1 Header, flow, ticket entries

Lines per entry, goal/scope (Goal, Scope, Out of scope, Open questions, Status, Fallback, To weigh)
versus research and history (Facts, Inherits, Decided, Research, Rechecked, Paused, Cut, Options,
Workarounds, Waits), counted by top-level bullet with awk over 49-545:

| Entry | goal/scope | research/history | Facts older than 2026-11-16 |
|---|---|---|---|
| 7 web-app | 35 | 41 | Facts of the fallback (2026-10-17); Inherits (2026-10-29) |
| 9 aws-deployment | 12 | 46 | Inherits aws-local (2026-10-22), telemetry-minimal (2026-11-14) |
| 12 template-handoff | 8 | 0 | — |
| 16 shared-files | 12 | 14 | Inherits (2026-10-27, 2026-10-31) |
| 18 assistant-files | 19 | 30 | Facts and Facts on AWS (2026-10-29), Inherits (2026-11-02) |
| 33 security-hardening | 34 | 15 | — |
| 35 identity-cost | 31 | 45 | — |
| 37 dev-as-deploy | 18 | 35 | — |
| 38 bun-lint | 29 | 6 | — |
| 39 active-runs-hardening | 27 | 6 | — |
| **Total** | **225** | **238** | |

| unit | verdict | hard/judgement | bends? | evidence (≤25 words) |
|---|---|---|---|---|
| Header 7-12 ("lists open work alone", row and section deleted at close) | conflict <-> `.claude/skills/lab/SKILL.md` close (211) | hard | no | Header: "its row and its entry's section are deleted"; SKILL:211 "mark the slug's roadmap row done with a link to the folder". |
| How a ticket flows 14-32 | merge -> `docs/knowledge/sdd.md#roadmap-and-history`, SKILL `init`/`close`, `.claude/CLAUDE.md` squash line | hard | yes | Restates one-branch-one-PR (CLAUDE.md), facts re-check (SKILL:146 "a researcher re-checks its dated facts"). |
| Tickets table 36-47 | keep | — | — | Index of open entries; one row disagrees with its entry (18, below). |
| 7 `web-app` | rewrite | — | — | Open: `apps/web` still one page. 41 of 76 lines research; "Decided by the owner (2026-12-02)" is a decision, belongs in decisions.md. |
| 9 `aws-deployment` | rewrite | — | — | Open (never deployed). 46 of 58 lines inherited research; "done: `functionUrl: false`" is finished work inside it. |
| 12 `template-handoff` | keep | — | — | Pure goal/scope, 8 lines; nothing done (`make rename` absent from Makefile help, not checked further). |
| 16 `shared-files` | keep | — | — | Paused, lab folder exists; `FileRepository` exists `kernel/data/file/file.repository.ts:50`. Inherits >1 month old. |
| 18 `assistant-files` | rewrite | — | — | Table row 42 "paused: attachments removed"; entry 279 "Status. Planned." Facts 2026-10-29 (21 lines) over a month old. |
| 33 `security-hardening` | keep | — | — | All six holes still open: `message-queue.ts:160` `concurrency: 'unbounded'`; `api.main.ts:18` port only; `claude.yml` no `author_association`. Conflicts SKILL:68 (below). |
| 35 `identity-cost` | rewrite | — | — | 45 of 76 lines research/options; "Decided by the owner (2026-11-28)" allowances belong to decisions.md. |
| 37 `dev-as-deploy` | rewrite | — | — | Workaround table lists 11 rows; `git grep -n "WORKAROUND("` outside docs/repos prints 30 lines. Restates a grep (`instruction-patterns.md#link-the-owner`). |
| 38 `bun-lint` | rewrite | — | — | Lines 485-486 still offer oxlint "option C"; memory `bun-lint-ticket.md` forbids it. Goal restates decisions.md#guards-are-configuration. |
| 39 `active-runs-hardening` | rewrite | — | — | Scope 519-529 "A user's limit, exact", "The service's limit"; Cut 538-543 says both "wait for a measured overshoot". Self-contradictory. |
| `Later` header 548-552 | merge -> SKILL.md `Passes and Later` (66-70) | hard | no | SKILL: "Before the PR, each item is done, moved to the roadmap's Later, or dropped". |
| `Ideas to weigh` header 1234-1237 | rewrite | — | — | "`effect@4.0.6`"; catalog is `4.2.1` (`package.json:43`). |

### A.2 `Later` bullets

| unit | verdict | hard/judgement | bends? | evidence (≤25 words) |
|---|---|---|---|---|
| chat-assistant: e2e timeouts once (2026-11-27) | keep | — | — | One unreproduced flake; no run since. Delete if the owner treats a single unrepeated timeout as noise. |
| queue-events: Run left active, four causes | merge -> `docs/knowledge/database.md` Stuck Runs (327-338) | — | — | The four causes restated from database.md:329-337; keep only the deferral and ways out. |
| queue-events: `ChatState.isNew` read before write | keep | — | — | `ChatState.isNew` exists (`chat-state.test.ts:22`). |
| queue-events: `ChatInitialized` lost after commit | keep | — | — | Live, no test named. |
| queue-events: consume interrupt untested | keep | — | — | `message-queue.ts`, `queues.ts` exist. |
| reply-run: two asks race → 500 | merge (one item) with spend-limits "`ensureNoActiveRun` … before the transaction", test-organisation "retry race pins 500", 39 | — | — | Four places describe one race. |
| reply-run: retry of older message | keep | — | — | Claimed, not reproduced. |
| reply-run: `GET messages` 200 [] | keep | — | — | Live. |
| reply-run: no e2e of rival settlement | keep | — | — | Live. |
| reply-run: errors without context | rewrite | — | — | "the lab's step for it was skipped" is history. |
| design audit: `tdd` precedence unproven | delete | — | — | No way out, no check; implementer.md:33-34 already settles precedence ("which win where tdd differs"). |
| design audit: replays' anchor tags | keep | — | — | Verified item; replays run on owner's word. |
| design audit: `FileRepository.selectMany` no reader | merge -> 16 `shared-files` | — | — | `file.repository.ts:50`; its fate is that ticket's. |
| design audit: wrap as static on its class | conflict <-> `.claude/rules/design/composition.md` (47) | — | — | Item wants a wrap in its own file; rule's example: "a wrap, a static beside `layer`". |
| design audit: CI Claude review once per PR | delete | — | — | Title only, "not verified" since 2026-11-19. |
| design audit: Design pass reads review-rules; stops Q5 goes | keep | — | — | stops.md:22 Q5 still there. |
| design audit: imports plugin six loader forms | delete | — | — | Title only, not verified four weeks. |
| design audit: llm client `layerConfig` | keep | — | — | `kernel/llm/llm.client.ts:56` still `Layer.unwrap`. |
| design audit: `/lab` model-invocable | keep | — | — | SKILL.md:5 `disable-model-invocation: true` still. |
| design audit: lab skill rails `/cd`… | delete | — | — | Four nouns, no defect stated, not verified. |
| design audit: pattern rule loads on docs/knowledge | keep | — | — | `instruction-patterns.md:5` `docs/knowledge/**` still. |
| design audit: drop 5 parameter annotations | rewrite | — | — | Not verified; name the five or drop. |
| design audit: review-brief cites private style file | keep | — | — | `review-brief/SKILL.md:28` "by `communication-style.md`". |
| design audit: `sideEffects: false` | keep | — | — | `kernel/package.json:5`, `packages/package.json:5`. |
| design audit: tables of effects scaffolding | delete | — | — | Title only, not verified. |
| design audit: Makefile defaults housekeeping | delete | — | — | Title only, no defect named. |
| design audit: vitest held at 5.1.0 | keep | — | — | `package.json:26` `"vitest": "5.1.0"`. |
| design audit: non-blank text not in OpenAPI | keep | — | — | Live. |
| design audit: reply's start cannot tell dead worker | keep | — | — | Tension with database.md:338 "by age alone it could not tell a dead Run"; owner owns it. |
| design audit: link-check without fragments | keep | — | — | `Makefile:142-143`, no `--include-fragments`. |
| model-members: services override admits packages/schema | merge -> 38 `bun-lint` | — | — | A Biome guard's gap; 38 says "Later items that report a Biome guard's gap close with the guard". |
| model-members: README `to` vs `fields` | keep | — | — | Live, small. |
| pure-models: `setColumns` by hand | keep | — | — | `run.entity.ts` exists. |
| pure-models: domain imports `#testing` | merge -> 38 `bun-lint` | — | — | Biome gap, claimed only. |
| pure-models: Grit plugin lower-case alias | delete | — | — | "no code does either"; memory `no-guards-for-unseen-harm` and decisions#guards-are-configuration bar new guards. |
| pure-models: no pagination | merge -> 7 `web-app` | — | — | Already in 7's open questions (81-82) and 33's out of scope (309). |
| context-window ×6 | keep | — | — | Dated 2026-11-26, live; `chat-assistant.llm.ts` exists. |
| rules-traits: `reply` doc promises interrupt | keep | — | — | `chat-replier.service.ts:31`. |
| rules-traits: Drizzle `bulkUpdate` | keep | — | — | `llm-price-store.service.ts:58` `Effect.forEach`. |
| app-run-modes: visibility ×6 rule | keep | — | — | Awaits owner's decision. |
| pattern audit: two consume paths | keep | — | — | `queue-poll.ts`, `queues.ts` exist; waits upstream A13. |
| Effect Miami: `ErrorReporter.ignore` | keep | — | — | Trigger-gated. |
| Effect Miami: `LanguageModel` per output | keep | — | — | Trigger-gated. |
| Effect Miami: CI secrets by Alchemy | merge -> 9 `aws-deployment` | — | — | 9's scope: "CI deploying `pr-<n>`". |
| Effect Miami: traits by decision model | delete | — | — | Speculative; "no rule finding keeps coming back"; no trigger seen. |
| chat-layout: commit scope of a micro | keep (it is a conflict record, see Conflicts 1) | — | — | Still true: commits.md scope-of-the-subject vs SKILL.md:85. |
| test-organisation: reply-chat memory chats | keep | — | — | Live. |
| test-organisation: identity no `record<Entity>Writes` | keep | — | — | Live. |
| test-organisation: `selectMany` rows by hand | keep | — | — | Live. |
| test-organisation: read's where pushed by hand | merge -> test-organisation "reads recorded in each file's own Ref" | — | — | Both cite `chat-store.service.test.ts:129`, one shared read recorder. |
| test-organisation: `it.prop` typing | keep | — | — | Upstream candidate (memory collect-upstream-issues). |
| test-organisation: retry race pins 500 | merge -> reply-run race | — | — | Same race. |
| test-organisation: database.md:229 names asks only | keep | — | — | Doc fix. |
| test-organisation: retryAfter at 31 s only | keep | — | — | Live. |
| test-organisation: `summarise` no case | keep | — | — | Live. |
| test-organisation: test-writing.md 80/80 | delete | — | — | Restates `claude-md.md#size-limits` (doc-lint enforces); size-only Later line, which memory shape-over-size forbids. |
| test-organisation: `Struct.pick` returned `{}` | keep | — | — | Rule defect, `test-writing.md:48`; input for rules-cleanup. |
| test-organisation: recorders' `Ref` outside layer | keep | — | — | Live. |
| test-organisation: reads in each file's `Ref` | keep | — | — | Merged target of the above. |
| ddd-structure: argument types old order | keep | — | — | `chat-aggregator.service.ts:24` `AggregateChatWhere`; absorbs spend-limits "AggregateChatWhere duplicates ReplyChatWhere". |
| ddd-structure: scripts' service names | keep | — | — | Live. |
| ddd-structure: `record` vs span `billTo` | merge -> spend-limits Rules "functions.md variable-named-after-the-span" | — | — | That line says "as From ddd-structure lists": one defect twice. |
| ddd-structure: "Model entry" 55 lines | keep | — | — | Now 57 (`git grep -ic 'model entry'` outside repos, tickets). |
| ddd-structure: 33 names `apps/api/layer.ts` | rewrite | — | — | Half done: grep of roadmap finds `apps/api/layer.ts` only at 907; 33 now names `api.main.ts`. README part open. |
| ddd-structure: `LambdaWorker` naming | keep | — | — | Live. |
| ddd-structure: "the workers' handlers" | keep | — | — | `apps/workers/workers.layer.ts:22,29` still say it. |
| ddd-structure: `UserStore` exported by generic module | keep | — | — | `application/generic/user/index.ts:3`. |
| ddd-structure tests ×5 (describe, `<flow>`, partial calls, keys, G9) | keep | — | — | Counts not rechecked. G9 "proposed, never asked" is a rule proposal: input for rules-cleanup. |
| ddd-structure guards ×5 | merge -> 38 `bun-lint` | — | — | Header says they are for 38's move of guards into rules. |
| spend-limits Billing ×14 | keep | — | — | Merged today; symbols checked: `recordRequests`, `isWorthRetrying`, `decodeUnknownEffect` (meter:44-45), `layerNoDeps`. One conflicts (Conflicts 9). |
| spend-limits Prices ×13 | keep | — | — | `refresh-llm-price.command.ts`, `llm-price-page.client.ts` (`readModelRows`), `llm-price-refresher.service.ts` (`orDie`) exist. |
| spend-limits Limits: AppConfig research (1076-1088) | rewrite | — | — | 13 lines: research and owner's choice (a decision) inside a Later bullet; "The limits read per ask" (1089) is the same item. |
| spend-limits Limits: pointers to 39 and queue-events | merge -> those entries | — | — | Pointers only. |
| spend-limits Limits: rest ×8 | keep | — | — | `llm-usage-period-state.ts` `duration`, `llm-usage-global-budget.ts`, `user-run-limit.ts` exist. |
| spend-limits Chat code: `ensureNoActiveRun` before tx | merge -> reply-run race | — | — | Same race. |
| spend-limits Chat code: `AggregateChatWhere` dup | merge -> ddd-structure argument types | — | — | Cross-listed already. |
| spend-limits Chat code: rest ×9 | keep | — | — | `run.repository.ts:51` `select({ count: count() })`, `relations.ts` `newestRun`, `llm-usage-cost.ts` `estimate`. |
| spend-limits Rules and docs ×20 | keep (18), rewrite (2) | — | — | Rule defects: input for rules-cleanup. Rewrite: "decisions.md:240-241" and "roadmap.md:843" now point at other text (`sed -n 238,242p`; 843 is CI secrets). |
| spend-limits Tests ×8 | keep | — | — | Live. |
| spend-limits Commit bodies ×5 | delete | — | — | History only: "each pushed and never amended, so each stays"; binds nothing. |

### A.3 `Ideas to weigh`

| unit | verdict | hard/judgement | bends? | evidence (≤25 words) |
|---|---|---|---|---|
| The toolkit after `toolkit-quality` | rewrite | — | — | Lesson L3 ("check of the output, never a hook") is memory `no-tool-blocking.md` already; R4 open. Older than a month. |
| Post-edit type diagnostics | keep | — | — | Facts 2026-11-03, over a month: flag. |
| Queue on SQS or in Postgres | keep | — | — | For 9; decisions#events-as-queue-messages. |
| Workflow on top of the queue | delete | — | — | It says "Workflow brings nothing until a multi-step flow exists"; facts recoverable from repos/effect. |
| Authentication with Jose | keep | — | — | For 35; "The move to 4.1.x it once needed is done" is history. |
| Telemetry readable by an agent and on AWS | keep | — | — | For 9. |
| Effect SQL and `Model.Class` in place of Drizzle | conflict <-> memory `prefer-effect-native.md` | — | — | See Conflicts 6. |
| Smaller fits: `Sse` | merge -> 7 `web-app` | — | — | 7 already links it (126). |
| Smaller fits: `Zip`, `Xml` | merge -> 18 `assistant-files` | — | — | 18 already links it (277). |
| Smaller fits: `effect/workers` | merge -> 18 `assistant-files` | — | — | Same conversion. |

### A.4 What breaks the header's "lists open work alone"

- Finished work inside entries: 9 "(done: `functionUrl: false`)" (167); 16 "Inherits from `modular-monolith` (… done 2026-11-02)"; 39 "Cut" paragraph (538-543); 33's research "saved with this entry, not built in `spend-limits`" (322).
- History only: `Later › From spend-limits › Commit bodies` (1219-1230); "Rechecked on … 4.1.5" (18); ddd-structure's half-done `apps/api/layer.ts` line; "Raised on 2026-11-03 by `lean-instructions` S23" (1267).
- Decisions, not work: "Decided by the owner" in 7, 35, 37; 38's "held by `.claude/rules/` and review, as the owner decided" (= decisions.md#guards-are-configuration); 39's reversal of a decision.
- Research notes: 238 of 463 entry lines (table above); `Ideas to weigh` (217 lines) is by its own header "not decided".
- Finished tickets' folders still linked: 33 and 35 link `docs/tickets/2026-12-13-1450_spend-limits/` (merged as `e059c1c526`); 37 relies on `2026-11-29-1013_alchemy-move/research/` (merged #97). `docs/tickets/2026-11-08-1505_lambda/` (merged #28) also remains.

## B. Session memory (39 files + index)

Kind: I = standing instruction, F = project fact, R = record of finished work, P = reference.

| unit | verdict | hard/judgement | bends? | evidence (≤25 words) |
|---|---|---|---|---|
| app-run-modes-decisions (I+F) | rewrite | judgement | no | Two requirements: reload 0.35 s (in no rule; decisions.md:1428 only "grows noticeably") and "Prefer Bun or Effect tools" (= prefer-effect-native). |
| approval-gate-purpose (I) | keep | judgement | no | Owner's purpose of rail 5; `OWNER` round already SKILL.md:24. |
| architecture-goal-decades (F, user) | rewrite | judgement | no | Links `[[composition-over-folding]]`, `[[code-not-prose]]`: no such files. Overlaps decisions.md:11-13 (the Guild guide). |
| architecture-rules-not-biome (I) | merge -> `docs/knowledge/decisions.md#guards-are-configuration` | hard | yes | Memory: "never into a new Biome or GritQL guard (owner, 2026-12-15)"; decision: "not a new Biome or GritQL guard (the owner, 2026-12-15)". |
| ask-only-critical (I) | conflict <-> SKILL.md micro (80-81), rail 8 (58) | hard | yes | See Conflicts 2. |
| bun-lint-ticket (F) | conflict <-> roadmap#38-bun-lint (485-486) | hard | no | Memory: "no oxlint interim … Do not propose oxlint again"; roadmap: "until then oxlint with the same config". Commit 9135a5a6bd exists. |
| collect-upstream-issues (I) | keep | judgement | no | No rule says it (`git grep -i upstream .claude/skills .claude/rules` hits only comments.md WORKAROUND). |
| cross-audit-before-planning (I) | keep | judgement | no | In no rule or skill. |
| decisions-are-situational (I) | merge -> decisions.md header (7-9); conflict <-> `.claude/agents/reviewer.md` (55) | judgement | yes | decisions.md: "it is no rule for another context". Link `[[rules-as-patterns]]`: no such file. See Conflicts 3. |
| define-concepts-precisely (I) | keep | judgement | no | In no rule. |
| design-hierarchy-and-reach (I) | keep | judgement | no | For `apps/web` UI; in no rule; fits entry 7. |
| desk-panel-repo (P) | keep | hard | no | `/Users/v/lab/desk-panel` exists. |
| effect-structure-todo (F, open work) | merge -> roadmap `Ideas to weigh` | — | — | Open work belongs in the roadmap (roadmap.md:7). Quote holds: decisions.md:467-468 "Nothing of `application/` reaches the browser". |
| everything-provisioned-automatically (I) | keep | judgement | no | No rule or runtime/CLAUDE.md line says it (grep "by hand", "provision"). |
| experiments-as-draft-prs (I) | conflict <-> ask-only-critical; SKILL.md rail 8; settings ask `gh pr create*` | hard | yes | See Conflicts 4. |
| explicit-model-for-typed-agents (I) | delete | hard | no | = toolkit.md#agent-model-fits-the-task "both passed on every spawn, as a typed agent's frontmatter wins". Stale: researcher.md:6 `model: opus`, not sonnet. |
| flatten-effect-chains (F, open work) | merge -> roadmap 16 `shared-files` | — | — | Throw still at `kernel/data/file/file.repository.ts:23` (`getOrThrowWith`); open work belongs in roadmap. |
| keep-monorepo-setup-branch (I) | keep | hard | no | `git ls-remote` shows `chore/monorepo-setup` at `c0bc48f1b6…`. |
| library-claims-at-their-source (I) | merge -> SKILL.md rail 6 (52-55) | hard | no | Memory: "checked at the library's own source in repos/"; SKILL: "shown at its source in `repos/`, never at our call". Link `[[no-fable-model]]` missing. |
| local-machine-state (P) | keep | hard | no | `~/.zshrc -> /Users/v/lab/terminal-stack/zsh/.zshrc`. |
| minimal-means-simple-not-short (I) | conflict <-> `.claude/rules/design/minimal.md#less-code-never-fewer-units` | judgement | no | See Conflicts 7. |
| neighbour-before-signature (I) | merge -> `.claude/skills/lab/stops.md` question 2 | hard | no | stops.md:10-11 "for every signature proposed, in a reply as in a Shape (the same verb's neighbour, `path:line`…)". |
| no-ask-list-commands-in-agents (I) | merge -> memory reviewer-briefs-carry-safety | hard | no | Typed agents carry it: implementer.md:50-51, researcher.md:15, shaper.md:27; settings.json:91-92 ask list. |
| no-commits-while-agents-run (I) | keep | hard | no | In no rule. Link `[[hosting-direction-floci]]` missing. |
| no-compile-time-tests (I) | merge -> `.claude/rules/effect/tests.md#test-our-code` | hard | no | tests.md:25-26 "what a type guarantees (no case of `@ts-expect-error` lines alone)". Link `[[minimal-native-test-code]]` missing. |
| no-guards-for-unseen-harm (I) | keep | judgement | yes | Overlaps decisions#guards-are-configuration; spend-limits Later 998-1001 proposes a Biome ban for unseen harm. |
| no-tool-blocking (I) | conflict <-> memory reviewer-briefs-carry-safety | hard | yes | See Conflicts 5. |
| one-commit-per-issue (I) | keep | hard | no | In no rule; consistent with commit-scope.md. |
| pr-comments-signed-claude (I) | conflict <-> global communication-style "Без эмодзи" | hard | no | See part C. |
| prefer-effect-native (I) | conflict <-> roadmap `Ideas › Effect SQL` | judgement | yes | See Conflicts 6. |
| push-each-commit-to-pr (I) | merge -> ask-only-critical + `.claude/rules/workflow/pull-requests.md#how-to-read` | hard | yes | Rule: "refreshed on each push"; ask-only-critical: "a plain `git push` of a working branch" unasked. |
| research-reads-page-images (I) | keep | hard | no | In no rule or agent file (researcher.md silent). |
| reviewer-briefs-carry-safety (I) | keep | hard | no | reviewer.md has no safety line (read whole, 78 lines) yet keeps Bash. Absorbs no-ask-list-commands-in-agents. |
| rules-are-decisions-not-facts (I) | merge -> memory decisions-are-situational; overlaps toolkit.md#dispute-settled-by-a-run | judgement | no | toolkit.md: "settled by the no-op experiment… never argued"; memory: "object only with a run". |
| shape-over-size (I) | keep | judgement | yes | Breached by roadmap test-organisation "test-writing.md is at 80/80" (880). |
| spend-limits-merged (R) | delete (keep one line: lessons declined) | hard | no | Record of merge e059c1c526. Stale: `git for-each-ref` finds no `feat/spend-limits`, local or remote. |
| token-cuts-threshold (I) | conflict <-> `.claude/rules/workflow/claude-md.md` "When in doubt, cut." | judgement | yes | See Conflicts 8. |
| ui-trends-2027-research (P) | merge -> roadmap 7 `web-app` (or `docs/research/`) | — | — | Reference for one ticket. |
| workflow-briefs-quote-owner (I) | keep | hard | no | Partly SKILL.md:15-16 "the owner's words quoted"; the workflow and refusal parts are not there. |
| MEMORY.md (index) | rewrite | — | — | Index lines differ from files' `description` (spend-limits-merged, no-compile-time-tests); six `[[links]]` in files point at missing files. |

## C. The owner's global rules (/Users/v/lab/terminal-stack/claude/rules/)

Only where a project line contradicts them:

1. **Emoji.** communication-style.md › Оформление: "Без эмодзи." ↔ memory `pr-comments-signed-claude.md`: every comment "opens with the line `🤖 **Claude:**`". Situation: a PR comment posted by Claude. The global line governs messages to the owner; whether it covers GitHub posts is the owner's call.
2. **Worktree names.** worktrees.md: "`<ticket>-<step>-<topic>` … the folder and the branch alike" ↔ SKILL.md:143 `git worktree add -b <type>/<slug> .claude/worktrees/<slug>` and SKILL.md:176 `-b wt/<name> .claude/worktrees/<name>`. A lab's step tree is named by slug or free name, and the branch carries a prefix the folder lacks.
3. **Yes-questions.** communication-style.md › Решения: a numbered question "такой, чтобы «да» принимало рекомендацию («Делаю A?»)" ↔ memory `ask-only-critical.md`: "Never wait idle on a question the owner would answer yes." Situation: a reversible choice with a clear recommendation: the global format asks, the memory says act. Weak tension, not a hard contradiction.
4. **Agent reports' format.** All four agent files: "without the status block the owner's style asks for". A deliberate exception (reports go to the main session), not a contradiction; listed for completeness.

No other project line contradicts them: CLAUDE.md "Code, docs and rules are written in English" covers files, not chat; `make worktree-remove` "Destroy a worktree's stage" (Makefile:61) matches "stop a worktree's containers before removing it".

## Conflicts

1. **Commit scope of a micro.** `.claude/rules/workflow/commits.md#scope-of-the-subject`: "the lab's slug (`monorepo-setup`), else the area" ↔ `.claude/skills/lab/SKILL.md:85`: "A subject carries the area as its scope". Situation: a micro on branch `refactor/chat-layout`: its slug or `chat`? PR #119 used the slug (roadmap.md:852-855 records it, still open).
2. **Asking before reversible work.** memory `ask-only-critical.md`: "Do not stop for a yes/no on reversible work: … local git, commits on the working branch" ↔ SKILL.md:80-81 (micro): "say the plan in at most five lines … and wait for the go"; SKILL.md:58 rail 8: "Each move starts on it"; SKILL.md:22-23 rail 1 "ask whose the changes are". Situation: a micro change; the memory says commit, the skill says wait.
3. **Do decisions bind?** memory `decisions-are-situational.md`: "a decision, stop pair or memory is a precedent … and never decides alone" ↔ `.claude/agents/reviewer.md:55`: "a recorded decision is re-opened only on real friction"; also `decisions.md:3` "The architecture decisions that bind the code today" and `.claude/CLAUDE.md` "read that decision first". Situation: a Design reviewer meets a candidate that departs from a decision taken for another flow: the reviewer drops it, the memory says the decision does not decide. Also `shaper.md:22` must "answer [stops.md] questions" while the memory calls stop pairs precedents.
4. **Opening a PR unasked.** memory `experiments-as-draft-prs.md`: "may be pushed and opened as a draft PR without asking" ↔ memory `ask-only-critical.md`: "Ask only for … opening a PR"; SKILL.md:58 "a PR and a merge wait for it"; `.claude/settings.json:88` ask `Bash(gh pr create*)`. Situation: a spike variant in its own worktree; the permission prompt fires whatever the memory says.
5. **Steering tools.** memory `no-tool-blocking.md`: "Never add a hook, brief line or rule that refuses or steers which built-in tool an agent uses (Bash `cat`/`sed`/`grep` vs Read/Grep" ↔ memory `reviewer-briefs-carry-safety.md`: "search with `git ls-files | xargs grep`, never a recursive grep over the tree". Situation: writing a reviewer brief; one memory demands the line, the other forbids it (the reason, `.env` leaks, is security).
6. **Effect SQL.** memory `prefer-effect-native.md`: "Drizzle stays over `effect/sql` … do not re-propose Effect SQL for the data layer" ↔ roadmap.md:1384-1385: "the owner kept Drizzle as it is, and wants two versions built side by side to review before deciding again". Situation: a data-layer Shape; the roadmap invites the comparison, the memory forbids raising it.
7. **What "minimal" counts.** memory `minimal-means-simple-not-short.md`: "never call a longer but plainer form a cost" ↔ `.claude/rules/design/minimal.md#less-code-never-fewer-units`: "less code in each unit and no dead code". Situation: inside one unit, a longer but plainer body versus a shorter chained one: the rule's Requirement favours less code, the memory plainness.
8. **Cutting instruction lines.** memory `token-cuts-threshold.md`: "Cut … only when the cut saves at least ~20% of the load it targets" ↔ `claude-md.md` (The test): "When in doubt, cut." Situation: a doubtful line in a rule that saves 2% of its load. The memory exempts cuts for correctness or one-author-per-fact, which narrows but does not close it.
9. **New Biome guards.** decisions.md#guards-are-configuration and memory `architecture-rules-not-biome.md`: "not a new Biome or GritQL guard" ↔ roadmap.md:998-1001 (spend-limits Later): "a Biome ban on `AnthropicClient` outside `kernel/llm` would refuse it", and roadmap.md:731-733 (model-members) "with an `importNamePattern`". Situation: picking up these Later lines; their way out is a guard the decision bans.
10. **Security holes deferred.** SKILL.md:68-69: "Never deferred: a security hole, a loss of stored data" ↔ roadmap 33 `security-hardening`, Status "Planned", holes found 2026-11-27 and verified open today (`message-queue.ts:160`, `api.main.ts:18`, `claude.yml`). The entry itself cites "sdd.md defers no security hole".
11. **Ticket close and folders.** roadmap.md:11 "its row and its entry's section are deleted" ↔ SKILL.md:211 "mark the slug's roadmap row done with a link to the folder and cut its entry's section" ↔ sdd.md:106 and decisions.md:13-14 "a finished ticket's folder is removed from `docs/tickets/`". Situation: a lab's close; three files give three outcomes, and the finished folders `lambda`, `alchemy-move`, `spend-limits` remain, linked from 33, 35, 37, 39.
12. **Roadmap 39 against itself.** Scope 519-529 asks the exact user's limit and the service's limit; the Cut 538-543 defers both. Situation: `/lab init active-runs-hardening` seeds an Intent of two halves that disagree.
13. **Roadmap 18 against its row.** roadmap.md:42 "paused: attachments removed, to be rethought" ↔ roadmap.md:279 "**Status.** Planned."
14. **Roadmap 38 against memory.** See bun-lint-ticket above.
15. **Wrap placement.** roadmap.md:664-666 (design audit, verified): "a wrap in a file of its own, `<model>-<variant>.service.ts`" ↔ `composition.md:47`: "a wrap, a static beside `layer`". Open since 2026-11-19.

## Duplicates across files

- Guards to rules: decisions.md#guards-are-configuration ("a new kind of architecture constraint is a rule line") = memory architecture-rules-not-biome = roadmap 38 Goal ("held by `.claude/rules/` and review, as the owner decided on 2026-12-15") = ddd-structure Later guards header.
- Library claims at source: SKILL.md:52-55 = memory library-claims-at-their-source.
- Model on typed-agent spawn: toolkit.md#agent-model-fits-the-task = memory explicit-model-for-typed-agents.
- Neighbour before signature: stops.md:10-11 = memory neighbour-before-signature (= SKILL.md:112-114 for a Shape).
- Compile-time tests: tests.md:25-26 = memory no-compile-time-tests.
- Safety lines: implementer.md:50-51, researcher.md:15, shaper.md:27 = memory no-ask-list-commands-in-agents ⊂ memory reviewer-briefs-carry-safety.
- Push and How to read: pull-requests.md#how-to-read = memory push-each-commit-to-pr = memory ask-only-critical (plain push).
- Run over argument: toolkit.md#dispute-settled-by-a-run ≈ memory rules-are-decisions-not-facts ≈ memory decisions-are-situational ≈ decisions.md:7-9.
- Ticket flow: roadmap.md:14-32 = sdd.md#roadmap-and-history = SKILL `init`/`close` = CLAUDE.md squash line.
- Later's definition: roadmap.md:548-552 = SKILL.md:66-70.
- Facts re-check at init: roadmap.md:31-32 = SKILL.md:146.
- One race, four entries: roadmap reply-run (618-627), spend-limits Chat code (1099-1101), test-organisation (873-874), entry 39.
- One naming defect twice: ddd-structure (894-900, 903-904) = spend-limits (1105-1107, 1162-1165).
- Stuck Runs: roadmap queue-events (569-588) = database.md:327-338.
- Pagination: roadmap pure-models (754-756) = 7's open questions (81-82) = 33's out of scope (309).
- dev-as-deploy's workaround table = `git grep -n "WORKAROUND("` (rule `comments.md` owns the label), and lists 11 of 30 sites.

## Counts

Roadmap (A, 190 units, grouped rows expanded): keep 132, merge 25, rewrite 15, delete 15, conflict 3 (header; wrap placement; Effect SQL). Entries 18, 38 and 39 carry conflicts too but are counted as rewrite. Memory (B, 40 units): keep 16, merge 10, rewrite 3, delete 2, conflict 9.

Share of lines to delete or merge: roadmap about 135 of 1448 lines (9%) by the verdicts above; about 25% if the research and history inside entries (238 lines) moves out as A.4 suggests. Memory: 12 of 39 files (31%) deleted or merged.

Staleness checked by command (about half the units): every path in entries 7, 9, 33, 37 and in queue-events, reply-run, design audit, ddd-structure, spend-limits (46 paths by `[ -e ]`, 2 missing: `apps/api/layer.ts`, `apps/workers/layer.ts`, both reported stale by the roadmap itself); symbols by `git grep` (`unbounded`, `BunHttpServer`, `author_association`, `layerNoDeps`, `ensureNoActiveRun`, `AggregateChatWhere`, `recordRequests`, `count()`, `NanousdFromUsd`, `selectMany`, the file throw, `sideEffects`, vitest pin, lychee flags, `WORKAROUND(` count, "model entry" count); memory: branches, desk-panel, `.zshrc`, commit 9135a5a6bd, researcher model, link targets, reviewer.md safety lines.

## Unverified

- template-handoff: whether any of its scope exists (`make rename` not looked for).
- The design-audit items marked "not verified" that I gave `delete` (CI review once per PR, imports plugin, tables of effects, Makefile defaults, lab rails): I did not check them; the verdict rests on their being title-only for four weeks.
- ddd-structure's counts (18 files one `describe`, 33 files without `<flow>`) and test-organisation line refs (`:543`, `:98`, `:65`, `:214`) were not recounted.
- spend-limits "decisions.md:240-241" item: the line moved; whether the claim (retry takes `{ id, userId }`) is fixed elsewhere I did not trace.
- Facts dated within a month were not re-researched, as the brief says.
- Whether `.claude/settings.json`'s ask on `gh pr create*` fires for `--draft` (pattern `gh pr create*` suggests yes).
