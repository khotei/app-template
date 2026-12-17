# Matrix: memory-roadmap slice

Lab `rules-cleanup`, L1 phase 2. Researcher, 2026-12-16. Read-only. These are facts and proposed
verdicts; the owner decides. Tree `/Users/v/lab/app-template` (branch `docs/rules-cleanup`).
Memory folder: `/Users/v/.claude/projects/-Users-v-lab-app-template/memory/`.

Slice: 39 memory files and `MEMORY.md` (476 lines), and `docs/knowledge/roadmap.md` (1448 lines),
1924 lines in all (`wc -l`). Units: 40 memory units and 191 roadmap units, 231 in all. The roadmap
units are: 5 framing units, 10 ticket entries, 165 `Later` bullets, 1 `Ideas` header and
10 `Ideas` units (7 sections, with `Smaller fits` split into 3).

## How the axes read for this slice

- **worth**: A a bug, lost or wrong data, money, security, an irreversible act (a branch deletion,
  a public PR); B structure or the process's shape; C reading, consistency, the owner's time;
  D taste or nothing noticed.
- **text**: `good`, else the defect: `no-boundary`, `vague`, `several-requirements`, `bad-example`,
  `absolute-but-broken`, `stale`.
- **code**: for memory, axis 3 is read as the brief says: does a rule, the lab skill or the code
  already hold it. For open work (a roadmap entry or `Later` bullet), I add two values:
  - `live`: the defect it names is still in the code, checked at the cited `path:line` or by grep;
  - `gone`: the code no longer has it.
  
  `no-code` means the feature is not built. `not-in-code` means a plan, a decision or research.
- **record**: from `history.md`. Neither memory nor the roadmap is a rule file, so most units have
  `none`. Where the bullet itself records its source (Hunt shown, Design, judgement, the owner's
  word), I give that source.
- **Table gap**: the verdict table has no row for worth C with good text that the code does not
  show. I give such units `keep (C)` and count them under keep. The owner may treat them as
  low-priority.
- **merge -> rules-cleanup**: the roadmap header (`roadmap.md:551-552`) says "A ticket that takes
  an item moves it into its own `Later` and deletes it here". So a `Later` bullet that asks for a
  rule's text to change is input to this lab, and moves to
  `docs/tickets/2026-12-16-1949_rules-cleanup/lab.md` (`Later`).

## Memory (`/Users/v/.claude/projects/-Users-v-lab-app-template/memory/`)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| app-run-modes-decisions | C | several-requirements | not-in-code | none | sharpen | Cut ¶2 "Prefer Bun or Effect tools" (that is prefer-effect-native). Keep 0.35 s; decisions.md:1428 says only "grows noticeably". |
| approval-gate-purpose | B | good | not-in-code | none | keep | How to weigh a process change. SKILL.md has the `OWNER` round, but not this purpose. |
| architecture-goal-decades | B | stale | not-in-code | none | sharpen | Links `[[composition-over-folding]]` and `[[code-not-prose]]` point to no file. Drop them; keep the owner's quote. Overlaps decisions.md:11-13 (the Guild guide). |
| architecture-rules-not-biome | B | stale | not-in-code | none | merge -> docs/knowledge/decisions.md#guards-are-configuration | decisions.md:1905-1907 already says "a rule line … not a new Biome or GritQL guard (the owner, 2026-12-15)". The memory's "still names Biome" is stale. |
| ask-only-critical | A | no-boundary | not-in-code | none | sharpen | Add the boundary: commands and git on the working branch. A design fold or a lab move still waits (design C15, toolkit P5). Absorb the two memories below. |
| bun-lint-ticket | B | good | contradicts roadmap:485-486 | commit 9135a5a6bd `Decision:` "oxlint between is not taken" | merge -> docs/knowledge/roadmap.md#38-bun-lint | The record settles it: strike roadmap 485-486's oxlint clause, then drop this memory, as its own last line asks. |
| collect-upstream-issues | B | good | not-in-code | none | keep | No rule says it (`git grep -i upstream .claude/` finds only comments.md:41,44, the WORKAROUND label). |
| cross-audit-before-planning | B | good | not-in-code | none | keep | This lab's phase 2 applies it. Not in SKILL.md. |
| decisions-are-situational | B | several-requirements | not-in-code | history §3: 5 owner overrides (decisions-coverage) | sharpen | decisions.md:7-9 already holds the decisions part. Keep the stops and memory scope. Drop the dead `[[rules-as-patterns]]`. Then toolkit C12 dissolves. |
| define-concepts-precisely | C | good | not-in-code | none | keep (C) | The global style asks for a name and an example, not a primary source. Only this line asks for the source. |
| design-hierarchy-and-reach | C | good | no-code | none | keep (C) | For apps/web screens; the web has one page. Is read when roadmap 7 starts. |
| desk-panel-repo | B | good | not-in-code | none | keep | `/Users/v/lab/desk-panel` exists (`ls -ld`). "Ask before a remote" is a visible, irreversible act. |
| effect-structure-todo | B | good | not-in-code | none | merge -> docs/knowledge/roadmap.md#ideas-to-weigh | Open work lives in the roadmap (roadmap.md:7). The quoted decision holds: decisions.md:467-468 "Nothing of `application/` reaches the browser". |
| everything-provisioned-automatically | B | good | not-in-code | none | keep | Its boundary is "flag a hand step … state its cost". Known hand steps: CI secrets (roadmap:842), Docker Desktop (local-machine-state). |
| experiments-as-draft-prs | A | good | not-in-code | none | merge -> memory ask-only-critical | The owner's later and narrower word (2026-11-24) is the exception to "ask for opening a PR" (2026-11-18). The settings ask list still prompts (`settings.json:88`). |
| explicit-model-for-typed-agents | B | stale | not-in-code | none | merge -> .claude/rules/workflow/toolkit.md#agent-model-fits-the-task | The rule says "both passed on every spawn, as a typed agent's frontmatter wins". The memory says researcher uses `sonnet`; researcher.md:6 says `opus`. `[[no-fable-model]]` is dead. |
| flatten-effect-chains | B | good | live: code-sweep #45 real, 18 die : 1 throw | none | merge -> docs/knowledge/roadmap.md#16-shared-files | The throw is still at `kernel/data/file/file.repository.ts:23` (`getOrThrowWith`). Open work belongs in roadmap 16. |
| keep-monorepo-setup-branch | A | good | not-in-code | none | keep | `git ls-remote` shows `chore/monorepo-setup` at c0bc48f1b6. It is the exception to sdd.md:121 "deleted on merge" (toolkit C19), so sdd.md should name it. |
| library-claims-at-their-source | A | good | not-in-code | own record: owner "ok" 2026-12-14 | merge -> .claude/skills/lab/SKILL.md (rail 6, :52-55) | SKILL: "shown at its source in `repos/`, never at our call". A third wording (libraries C7). `[[no-fable-model]]` is dead. |
| local-machine-state | C | good | not-in-code | none | keep (C) | `~/.zshrc -> /Users/v/lab/terminal-stack/zsh/.zshrc` (`ls -l`). A fact about the machine, true. |
| minimal-means-simple-not-short | B | good | not-in-code | history §3C 1-4 and decisions-coverage spend-limits-10: the owner overrode minimal.md | merge -> .claude/rules/design/minimal.md#less-code-never-fewer-units | The owner's quote ("not about amount of code") settles it: the rule's "less code" takes this meaning, and the memory goes. |
| neighbour-before-signature | B | good | not-in-code | none | merge -> .claude/skills/lab/stops.md (question 2) | stops.md:10-11: "for every signature proposed, in a reply as in a Shape (the same verb's neighbour, `path:line`…)". |
| no-ask-list-commands-in-agents | A | good | not-in-code | none | merge -> memory reviewer-briefs-carry-safety | Typed agents carry it: implementer.md:50-51, researcher.md:15, shaper.md:27. reviewer-briefs-carry-safety covers the rest. |
| no-commits-while-agents-run | B | stale | not-in-code | none | sharpen | Drop the dead `[[hosting-direction-floci]]`. The rest stands: two L5.23 rounds on alchemy-move. |
| no-compile-time-tests | C | good | shows: 0 compile-time-only cases | none | merge -> .claude/rules/effect/tests.md#test-our-code | tests.md:25-26 "no case of `@ts-expect-error` lines alone". The 3 hits in schema-row-codec.test.ts:59,150,161 assert at runtime. The index line differs from the file. |
| no-guards-for-unseen-harm | B | good | not-in-code | none | keep | Toolkit C10: SKILL.md:278 "a toolkit one proposes a check" goes against it. The owner's brief ("no new hooks, guards") sides with this memory. |
| no-tool-blocking | B | no-boundary | not-in-code | none | sharpen | Add: a line about secrets or destructive commands is a safety line, not a tool steer. This resolves the clash with reviewer-briefs-carry-safety (key printed 2026-12-03). |
| one-commit-per-issue | B | good | not-in-code | none | keep | commit-scope.md#one-change-per-commit has no `Closes #N` and no "one after another". |
| pr-comments-signed-claude | C | good | not-in-code | none | owner | Global communication-style "Без эмодзи" against the `🤖 **Claude:**` prefix. See Owner 4. |
| prefer-effect-native | B | good | not-in-code | none | owner | Its "do not re-propose Effect SQL" against roadmap:1384-1385 "wants two versions built side by side". See Owner 2. |
| push-each-commit-to-pr | B | good | not-in-code | none | merge -> memory ask-only-critical | pull-requests.md:33 "refreshed on each push"; ask-only-critical already names "a plain `git push`". |
| research-reads-page-images | C | good | not-in-code | none | merge -> .claude/agents/researcher.md | researcher.md has no image line (`grep -i image` finds none). The agent that does web research is where the line acts. |
| reviewer-briefs-carry-safety | A | good | not-in-code | incidents 2026-12-02, 2026-12-03 | keep | Every other agent carries its safety lines; reviewer.md has none (grep). Option: put them in reviewer.md and keep the memory for `agent()` prompts. |
| rules-are-decisions-not-facts | B | several-requirements | not-in-code | none | sharpen | ¶1 equals toolkit.md#dispute-settled-by-a-run ("settled by the no-op experiment … never argued"): link it. Keep ¶2 (restate the departing part after "ok"). |
| shape-over-size | C | good | not-in-code | none | keep (C) | The roadmap breaks it: test-organisation "test-writing.md is at 80/80" (roadmap:879). |
| spend-limits-merged | D | stale | not-in-code | none | delete | `git for-each-ref` and `ls-remote` list no `feat/spend-limits`, though the memory says it was "not deleted". Keep one line, "lessons declined", if the owner wants it. |
| token-cuts-threshold | C | good | not-in-code | none | keep (C) | It has a boundary (cuts for correctness exempt). claude-md.md's "When in doubt, cut" is about a line failing the test, so the conflict is weak. |
| ui-trends-2027-research | C | good | not-in-code | none | merge -> docs/knowledge/roadmap.md#7-web-app | A reference for one ticket. Roadmap 7 is where it is read. |
| workflow-briefs-quote-owner | B | good | not-in-code | none | keep | SKILL.md:15-16 covers quoting for lab briefs. The workflow, refusal and "did nothing" checks are only here. |
| MEMORY.md (index) | C | stale | not-in-code | none | sharpen | Its lines for no-compile-time-tests and spend-limits-merged differ from the files' `description`. Rebuild it from the descriptions after the merges. |

## Roadmap: framing and ticket entries (`docs/knowledge/roadmap.md`)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| Intro 1-5 | C | good | not-in-code | none | keep (C) | States the template's purpose. |
| Header 7-12 (lifecycle) | B | absolute-but-broken | contradicts: 3 finished folders stay; 33, 35 link spend-limits' | none | owner | "Row and section deleted" here; SKILL.md:211 "mark … done with a link"; sdd.md:106 removes the folder. See Owner 1. |
| How a ticket flows 14-32 | C | several-requirements | not-in-code | none | merge -> docs/knowledge/sdd.md#roadmap-and-history | It restates one-branch-one-PR and SKILL.md:146's facts re-check. Keep only "dependencies are the law" (28-30), in the header. |
| Tickets table 36-47 | C | good | not-in-code | none | keep (C) | The index. Row 42 disagrees with entry 18's Status (279). |
| 7 web-app | B | several-requirements | no-code | none | sharpen | Cut "Facts of the fallback (2026-10-17)": two months old, re-checked at init anyway. Goal, Scope and questions stay. |
| 9 aws-deployment | A | several-requirements | no-code | none | sharpen | 46 of 58 lines are inherited research. Keep each as a one-line requirement with its link. Drop the finished "(done: `functionUrl: false`)" (167). |
| 12 template-handoff | C | good | no-code | none | keep (C) | No `rename` target (`grep -n rename Makefile` finds only a comment at :72). |
| 16 shared-files | B | stale | no-code | none | sharpen | Status appears twice (row and 226). "Inherits … done 2026-11-02" is history. Keep the first questions; take flatten-effect-chains and selectMany in. |
| 18 assistant-files | B | stale | no-code | none | sharpen | Status "Planned." (279) against row 42 "paused". Facts are dated 2026-10-29 and 2026-11-21: mark them for re-check, or move them to docs/research. |
| 33 security-hardening | A | good | live: message-queue.ts:160 `'unbounded'`; api.main.ts:18 port only; claude.yml 0 `author_association` | none | owner | Good text. SKILL.md:68-69 "Never deferred: a security hole" against Status "Planned" since 2026-11-27. See Owner 3. |
| 35 identity-cost | A | several-requirements | no-code | none | sharpen | Move Facts (2026-11-27, 11-28, 24 lines) to docs/research/, as 33 does. Keep Decided, Options and questions: a ticket's own pre-decisions. |
| 37 dev-as-deploy | B | stale | shows: 32 `WORKAROUND(` sites, 9 with an issue (comments.md#workaround-is-labelled) | none | sharpen | The table lists 11 of 32 sites. Replace it with `git grep -n "WORKAROUND("` and the two "No code" rows. |
| 38 bun-lint | B | absolute-but-broken | not-in-code | commit 9135a5a6bd: "oxlint between is not taken" | sharpen | Strike 485-486 "until then oxlint … option C". The record settles it; then delete memory bun-lint-ticket. |
| 39 active-runs-hardening | A | several-requirements | no-code | the owner's "yes" 2026-12-16 (Cut, 538-543) | sharpen | Scope (519-535) against Cut: set Status "waits on a measured overshoot", and Scope becomes what it builds then. |
| Later header 548-552 | C | good | not-in-code | none | keep (C) | The item format (file, symbol, why left, ways out) and "a ticket moves it" are not in SKILL.md:66-70. |

## Roadmap: `Later`

### From `chat-assistant`, `queue-events`, `reply-run`

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| e2e timeouts once (2026-11-27) | C | good | not-in-code | none | keep (C) | One unreproduced flake, with a first look written. Delete if it is not seen again by the next ticket. |
| Run left active, four causes | A | several-requirements | live | the owner deferred it 2026-12-16 | sharpen | Its four causes restate database.md:327-338 (Stuck Runs). Link that section; keep the deferral and the ways out. |
| `ChatState.isNew` read before write | A | good | live (chat-state.test.ts:22 tests it; it is read outside the tx) | none | keep | A wrong title from the second message. |
| `ChatInitialized` lost after commit | A | good | live | none | keep | The chat is never titled. |
| consume interrupt untested | B | good | live (packages/aws/queue/queues.ts:168) | none | keep | A test gap over a probe's result. |
| two asks race → 500 | A | good | live (chat.e2e.ts:107 comment "bare 500") | none | keep | The one home for this race. Four others merge here: test-organisation ×2, spend-limits `ensureNoActiveRun`, and 39. |
| retry of older message | A | good | live (claimed) | Review claimed | keep | Breaks the invariant that the newest message holds the newest Run. |
| `GET messages` 200 [] | C | good | live | none | keep (C) | Transient; the next read answers 404. |
| no e2e of rival settlement | B | good | live | none | keep | A test gap. |
| errors without context | B | stale | live (llm-call.ts:20 `toLlmError` keeps `message`) | none | sharpen | Cut "the lab's step for it was skipped": that is history. |

### From the design audit of 2026-11-19

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| `tdd` precedence unproven | D | vague | not-in-code | none | delete | implementer.md:33-34 already says the rules "win where `tdd` differs"; nothing to check. |
| replays' anchor tags | C | good | live (`git tag -l`: only `book-v1`) | none | keep (C) | Replays run only on the owner's word (toolkit.md). |
| `FileRepository.selectMany` no reader | C | good | live | none | merge -> roadmap#16-shared-files | The bullet says 16 decides it. |
| wrap as a static vs own file | B | good | contradicts: code puts the wrap static beside `layer` (chat-messager.service.ts:132,174) | PR #124 merged the static form | delete | The code and composition.md:47 agree on a static. The owner merged that form on 2026-12-16. |
| CI Claude review once per PR | D | vague | not-in-code | none | delete | Title only, "not verified" for four weeks. |
| Design pass reads review-rules; Q5 goes | C | several-requirements | live (`make review-rules` Makefile:149; stops.md Q5) | none | merge -> rules-cleanup (L4) | Toolkit text: stops.md and the reviewer brief belong to this lab's L4. |
| imports plugin six loader forms | D | vague | not-in-code | none | merge -> roadmap#38-bun-lint | Dead forms in a Grit plugin that bun-lint removes. |
| llm client `layerConfig` | C | several-requirements | live (llm.client.ts:56 `Layer.unwrap`) | none | sharpen | Three asks in one line (client, AWS packages, rule bullet). Touches libraries C2 (llm.client.ts:50-54 reads its key). |
| `/lab` model-invocable | C | several-requirements | live (SKILL.md:5) | none | merge -> chore/lab-team-harness | The rules-cleanup No-gos give the lab's moves to `lab-team-harness`. |
| lab skill rails `/cd`… | D | vague | not-in-code | none | delete | Four nouns, no defect named, not verified. |
| pattern rule loads on docs/knowledge | C | good | live (instruction-patterns.md:5) | none | merge -> rules-cleanup (L3) | A rule's `paths:`. The bullet calls it the owner's call. |
| drop 5 parameter annotations | D | vague | not-in-code | none | delete | Not verified, sites not named; size-like cleanup. |
| review-brief cites private style file | C | good | live (review-brief/SKILL.md:28) | none | merge -> rules-cleanup (L4) | Toolkit file text. |
| `sideEffects: false` vs 27 KB clause | C | vague | live (kernel/package.json:5, packages/package.json:5) | none | sharpen | Name the decision and what the 27 KB measured, or drop. |
| tables of effects scaffolding | D | vague | not-in-code | none | delete | Title only, not verified. |
| Makefile defaults housekeeping | D | vague | not-in-code | none | delete | No defect named. |
| vitest held at 5.1.0 | B | good | live (package.json:26) | none | keep | A pin with its cause and the ways out. |
| non-blank text not in OpenAPI | B | good | live (claimed) | none | keep | The client accepts what the api refuses with 400. |
| reply's start cannot tell a dead worker | A | good | live | the owner's open choice (2026-11-21) | keep | It already says the owner holds it. Pair it with queue-events' "Run left active" when the owner picks. |
| link-check without fragments | C | good | live (Makefile:142-143, no `--include-fragments`) | none | keep (C) | A flag on an existing check, not a new guard. |

### From `model-members`, `pure-models`, `context-window`, `rules-traits`, `app-run-modes`, the pattern audit, Effect Miami, `chat-layout`

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| model-members: override admits packages/schema | B | good | not-in-code (no service decodes again) | the owner: no guard before the harm | merge -> roadmap#38-bun-lint | 38: "Later items that report a Biome guard's gap close with the guard". |
| model-members: README `to` vs `fields` | C | good | live (.misc/readme/build.py:457 `update(to, where)`) | none | merge -> spend-limits "README image" bullet | Both are edits to build.py, so one rebuild. |
| pure-models: `setColumns` by hand | B | good | live (run.entity.ts:21) | none | keep | A field added on one side alone is not refused. |
| pure-models: domain imports `#testing` | B | good | not-in-code (claimed) | Review claimed | merge -> roadmap#38-bun-lint | A Biome gap. |
| pure-models: Grit lower-case alias | D | good | no-code ("no code does either") | none | delete | The way out is a new guard pattern (decisions.md:1905-1907). |
| pure-models: no pagination | B | good | live | none | merge -> roadmap#7-web-app | Already 7's open question (81-82) and 33's out of scope (309). Re-point their anchor links. |
| context-window: window exceeded, user not told | B | good | live | none | keep | Product behaviour, with a way out. |
| context-window: reply + summary outlast the timeout | A | good | live | none | keep | A billed reply lost. |
| context-window: `fallbacks` two metadata parts | C | good | no-code (`git grep fallbacks` finds nothing in application or kernel) | none | keep (C) | Gated: it matters once `fallbacks` is on. |
| context-window: `</message>` unescaped | C | good | live (chat-assistant.llm.ts:67) | Review claimed | keep (C) | It reaches only the user's own chat. |
| context-window: first answer over the limit | D | good | not-in-code ("Unreachable while …") | none | delete | Unreachable by its own text. |
| context-window: summary headings and form of address | C | good | live | none | keep (C) | Seen on the provider. |
| rules-traits: `reply` doc promises an interrupt | C | good | live (chat-replier.service.ts:31; run-move.ts:51 `Cause.pretty`) | none | keep (C) | A doc against behaviour. |
| rules-traits: Drizzle `bulkUpdate` | C | good | live (llm-price-store.service.ts:58 `Effect.forEach`) | none | keep (C) | Gated: "once that loop costs". |
| app-run-modes: visibility ×6 | B | good | no-code (never deployed) | awaits the owner | merge -> roadmap#9-aws-deployment | Decided on the first deploy. |
| pattern audit: two consume paths | B | good | live (queue-poll.ts; queues.ts:168 `consumeQueueMessages`) | waits upstream A13 | keep | Its upstream cause is stated. |
| Effect Miami: `ErrorReporter.ignore` | C | good | no-code (no reporter) | none | merge -> roadmap#telemetry-readable-by-an-agent-and-on-aws | An error reporter comes with telemetry. |
| Effect Miami: `LanguageModel` per output | B | good | no-code (one provider) | none | keep | Gated. |
| Effect Miami: CI secrets by Alchemy | B | good | no-code | none | merge -> roadmap#9-aws-deployment | 9's scope: "CI deploying `pr-<n>`". |
| Effect Miami: traits by decision model | D | vague | not-in-code | none | delete | Speculative; "no rule finding keeps coming back". |
| chat-layout: commit scope of a micro | C | good | mixed (#119 used the slug; #122 `docs(lab)` the area) | history §3A #7: not settled | merge -> rules-cleanup (L3) | Both texts say area for a micro (commits.md "the lab's slug, else the area"; SKILL.md:85). Fix: commits.md names the micro. |

### From `test-organisation`

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| reply-chat memory chats `id.gte` | C | stale | live (chat-replier.service.test.ts:535, not :543) | none | sharpen | Cite the case name, not a drifting line. |
| identity no `record<Entity>Writes` | C | good | mixed: code-sweep #96 real (Ref + append 38 : push 18) | none | merge -> "reads recorded in each file's own `Ref`" | One recorder item. Exemplar chat-store.service.test.ts:127. |
| `selectMany` rows by hand | C | good | live (chat-replier.service.test.ts:82,91 `encodeRow` per row) | none | keep (C) | Small. |
| read's `where` pushed by hand | C | good | mixed: code-sweep #96 real | none | merge -> "reads recorded in each file's own `Ref`" | Same as above. |
| `it.prop` types as `unknown` | C | good | live | none | keep (C) | An upstream candidate (memory collect-upstream-issues). |
| retry race pins 500 | A | stale | live (the e2e line moved past :262) | none | merge -> reply-run "two asks race" | The same race. |
| database.md:229 names asks only | C | stale | live (the paragraph is now database.md:237) | none | merge -> reply-run "two asks race" | A doc of the same window. |
| retryAfter at 31 s only | C | stale | live (llm-call.test.ts:91 "past 30 s") | none | keep (C) | Fix the line reference. |
| `summarise` has no case | C | good | live (chat-assistant.llm.test.ts:177 describe) | none | keep (C) | Check whether :177 already covers it before acting. |
| test-writing.md 80/80 | D | good | shows (`wc -l` = 80; `make doc-lint` checks it) | none | delete | A size-only Later line, which memory shape-over-size forbids; doc-lint already enforces the limit. |
| `Struct.pick` returned `{}` | C | good | live (test-writing.md:48) | none | merge -> rules-cleanup (L3) | A bad example in a rule. |
| recorders' `Ref` outside a layer | C | good | live (chat-assistant.test-fake.ts:24) | none | keep (C) | — |
| reads recorded in each file's own `Ref` | C | good | mixed: code-sweep #96 real | none | keep (C) | The home of the two recorder bullets above. |

### From `ddd-structure`

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| argument types in the old word order | C | good | mixed: code-sweep #8 real=false (one style, each its own Pick) | none | keep (C) | Absorbs spend-limits "AggregateChatWhere duplicates ReplyChatWhere". |
| scripts' service names | C | good | mixed: code-sweep #78 real | none | keep (C) | scripts-program.service.ts:37, stage.service.ts:24, worktree.service.ts:55. |
| `record` vs span `billTo` | C | good | live (user-llm-usage-meter.service.ts:37) | history §3A #4: kept against the rule | merge -> spend-limits Rules "variable-named-after-the-span" | One defect written twice. |
| "Model entry" in 55 lines | C | stale | live (57 now, by `git grep -ic`) | none | sharpen | Give the grep, not a count. |
| 33 names `apps/api/layer.ts` | C | stale | gone for 33 (grep: only roadmap:907); the README part is live | none | sharpen | Keep only the README diagrams half. |
| `LambdaWorker` naming | C | good | live | none | keep (C) | — |
| "the workers' handlers" | C | good | live (workers.layer.ts:22,29) | none | keep (C) | A comment fix. |
| `UserStore` exported by a generic module | C | good | live (generic/user/index.ts:3) | none | merge -> rules-cleanup (L3) | Rule against code: design Conflicts 10 (module-entries vs domain-map). |
| one `describe` per method (18 + 5 files) | C | good | mixed: code-sweep #104 real (63:4), #13 real=false | none | merge -> rules-cleanup (L3) | test-file-reads-top-down needs its boundary: a case over several methods stays at file level. |
| 33 files with no `<flow>` | C | vague | contradicts (33 files, not recounted) | none | merge -> rules-cleanup (L3) | Rule against code: fit the rule, or keep one Later line. |
| partial calls as callbacks | C | good | mixed: code-sweep #57 real (3:2) | none | keep (C) | Exemplar: reply-to-message.handler.test.ts:22 `levels`. |
| test services' keys leave out `__tests__` | C | good | live (queues.test.ts:60,65) | none | keep (C) | — |
| G9 repository only in `*-store` | C | vague | not-in-code | none | merge -> rules-cleanup (L3) | A rule proposal "never asked". |
| guards: folder outside the tiers | B | good | live | none | merge -> roadmap#38-bun-lint | Its header names 38. |
| guards: dotted file past an entry | C | good | live (tsc refuses it) | none | merge -> roadmap#38-bun-lint | — |
| guards: `queues/index.ts`, facade barrel | B | good | live | none | merge -> roadmap#38-bun-lint | — |
| guards: `apps/e2e` imports another app | C | good | live | none | merge -> roadmap#38-bun-lint | — |
| guards: `apps/queues` entries | B | good | live | none | merge -> roadmap#38-bun-lint | — |

### From `spend-limits`: Billing (14), Prices (13)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| B1 billed 200 undecoded, no row | A | good | live (llm.client.ts:98) | Hunt, shown | keep | — |
| B2 `compaction` dies in meter | A | good | live (meter :45 `decodeUnknownEffect`) | Design, shown | keep | — |
| B3 price read fails, row lost | A | good | live (meter :71) | Design, shown | keep | — |
| B4 cut body retried 3×, unreported | A | good | live (llm-call.ts:37 `isWorthRetrying`) | Hunt probe | keep | — |
| B5 usage insert dies → title redelivered | A | several-requirements | live (meter :81; llm-call.ts:66) | Hunt, shown ×2 | sharpen | Split into two bullets: the insert's death, and the two-defect cause that `failAsLlmError` misses. |
| B6 report lost under a timeout | A | good | no-code (no caller times out) | none | keep | Gated. |
| B7 recorder blocks in `onExit` | A | good | live (llm.client.ts:84) | Hunt, shown | keep | — |
| B8 lower bound for an interrupted call | B | vague | not-in-code | none | sharpen | Say what goes wrong and the way out, as the header asks. |
| B9 `StructuredOutputError.usage` upstream | C | vague | not-in-code | none | sharpen | Memory collect-upstream-issues wants a draft beside it; add the draft. |
| B10 generated client passed unmetered | A | good | live (llm.client.ts:79-80), no caller | none | keep | — |
| B11 unmetered `AnthropicClient.layer` | A | bad-example | live (workers.layer.ts:40) | Hunt, shown | sharpen | Its way out, "a Biome ban", is barred by decisions.md:1905-1907. Make it a rule line, or merge into 38. |
| B12 `stopReason` null vs `Option` | C | good | live (llm-request-usage.ts:17) | judgement | keep (C) | — |
| B13 `create` returns an unread model | C | good | live (llm-usage-store.service.ts:26) | none | keep (C) | — |
| B14 the price fallback as its own unit | C | good | live (meter :71-79) | L2 review | keep (C) | — |
| P1 `updated_at` is when it was seen | C | good | live | none | keep (C) | — |
| P2 daily price run | A | good | no-code | none | keep | Stale prices mean wrong limits. |
| P3 deployed stage holds no price | A | good | no-code | Design, shown | merge -> P4 | One way out reaches a stage. |
| P4 `make llm-prices` reaches the tree's stage only | A | good | live (refresh-llm-price.command.ts:24) | the owner's way out, 2026-12-15 | keep | — |
| P5 NotFound without app.env | C | good | live (same :24) | none | keep (C) | — |
| P6 `$0 / MTok` stores a free model | A | good | live (llm-price-page.client.ts:25) | Rules | keep | No limit would ever stop that spend. |
| P7 columns read by position | A | good | live (:18-23) | none | keep | — |
| P8 the first row wins (5× price) | A | good | live (:105) | none | keep | — |
| P9 no `retryTransient` | C | good | live (:130) | judgement | keep (C) | — |
| P10 dollars to nanousd written twice | C | good | live (:71-74; llm-usage.util.ts:22) | Design | keep (C) | — |
| P11 refresh `orDie` | C | good | live (llm-price-refresher.service.ts:44) | judgement | keep (C) | — |
| P12 refresher closes the client layer | C | good | live (:55) | judgement | merge -> rules-cleanup (L3) | Asks for layers.md's Applicability. |
| P13 `read*` helpers are parses | C | good | live (:36-88) | judgement | keep (C) | — |

### From `spend-limits`: Limits (12), chat and usage code (11)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| L1 owner not told when the budget trips | B | vague | no-code | none | sharpen | Add the symbol and the way out. |
| L2 weekly limit | C | good | live (llm-usage-period-state.ts:7) | Design | keep (C) | A product idea. |
| L3 `GET /usage/calls` | C | vague | no-code | none | sharpen | Title only: say who needs it. |
| L4 cache writes split 5 m / 1 h | C | vague | no-code | none | sharpen | Title only. |
| L5 summed by `createdAt`, stamped by period | A | several-requirements | live (user-llm-usage-calculator.service.ts:28-32) | Design, Hunt, claimed | sharpen | Cut the second sentence (L6/L7 history). |
| L6 one usage check facade | B | good | live (chat-messager.service.ts:141 `ensureBelowLimits` in chat) | the owner, 2026-12-16 | keep | — |
| L7 the global budget's own brand | B | good | live (llm-usage-global-budget.ts:18-20) | the owner, 2026-12-16 | keep | — |
| L8 toggle union in three copies | C | good | live (api.layer.ts:62-66) | Design | keep (C) | — |
| L9 AppConfig research and choice (13 lines) | B | several-requirements | no-code | the owner: "AWS AppConfig write it for later" | sharpen | Move the research to docs/research/. Keep the owner's choice and one way-out line. |
| L10 limits read per ask | C | vague | no-code | Design, speculative | merge -> L9 | The same item. |
| L11 pointer to 39 | C | good | not-in-code | none | merge -> roadmap#39-active-runs-hardening | Only a pointer. |
| L12 pointer to queue-events | C | good | not-in-code | none | merge -> queue-events "Run left active" | That bullet already says it. |
| C1 `ensureNoActiveRun` before the tx | A | good | live (chat-aggregator.service.ts:80) | none | merge -> reply-run "two asks race" | The same race. |
| C2 `LlmError` crosses the facades | B | good | live (chat-replier.service.ts:21,36) | none | keep | — |
| C3 `AggregateChatWhere` duplicate | C | good | live | none | merge -> ddd-structure "argument types" | Already cross-listed. |
| C4 span names in failed Run text | D | good | live (accepted) | none | delete | "Accepted, as text for operators": it binds nothing. |
| C5 `layerNoDeps` exported | B | good | live (chat-messager.service.ts:129) | Hunt | keep | A Messager without limits can be built inside chat. |
| C6 `RunEntitySelectWhere` keyed by `userId` | B | good | live (run.entity.ts:12-16) | none | keep | An unordered `.limit(1)`. |
| C7 `db.$count` | C | good | live (run.repository.ts:51) | none | keep (C) | — |
| C8 relations per module | B | good | live (kernel/data/relations.ts:8-22) | none | keep | Chat's nesting sits in the kernel. |
| C9 `LlmUsageCost.estimate` verb | C | good | live (llm-usage-cost.ts:24) | judgement | keep (C) | — |
| C10 `LlmUsage` fields without `FieldExcept` | B | good | live (llm-usage.model.ts:25-46) | judgement | keep | A field written once can be updated. |
| C11 older than the lab (4 items) | C | several-requirements | live (llm-call.ts:14,20,22; chat-assistant.llm.ts:159; api.layer.ts:49) | history §3A #8 (`ApiLeavesLayer`) | sharpen | Four defects in one bullet: split them, or move the verb ones to rules-cleanup. |

### From `spend-limits`: Rules and docs (20), Tests (8), Commit bodies (5)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| R1 service-roles creating-check | B | good | contradicts the rule (chat-messager.service.ts:132-170) | history §3C #6, decisions C2 | merge -> rules-cleanup (L2/L3) | The owner chose the Messager's wrap in L5.1. |
| R2 one-controller-per-aggregate | B | good | contradicts (chat.handler.ts:14) | history §3C #7 | merge -> rules-cleanup (L3) | — |
| R3 layers.md wrap-only Applicabilities | C | good | live | L5 | merge -> rules-cleanup (L3) | — |
| R4 composition.md example's span name | C | bad-example | not-in-code | L5 | merge -> rules-cleanup (L3) | composition.md:53. |
| R5 errors-flat-and-declared, the owner's "2. A" | B | good | contradicts (chat-messager.service.ts:44-52) | history §3A #5, decisions C9 | merge -> rules-cleanup (L3) | The owner chose; the text is not written yet. |
| R6 naming-verbs `count` | C | good | live | L5 | merge -> rules-cleanup (L3) | — |
| R7 one-shape-per-entity / rows: a count | C | good | live (run.repository.ts:24) | L5 | merge -> rules-cleanup (L3) | — |
| R8 `<Model><Method>Where` | C | good | live (run-store.service.ts:23) | L5 | merge -> rules-cleanup (L3) | — |
| R9 constant-names vs lint and tsc | C | good | contradicts (2 e2e files) | history §3A #3 | merge -> rules-cleanup (L3) | — |
| R10 variable-named-after-the-span | C | good | live (meter :37) | history §3A #4 | merge -> rules-cleanup (L3) | Absorbs the ddd-structure twin. |
| R11 domain-rules Subject "a service's method" | C | stale | not-in-code | L5 | merge -> rules-cleanup (L3) | domain-rules.md:36-37. |
| R12 composing.md exception lacks an example | C | good | not-in-code | L5 | merge -> rules-cleanup (L3) | composing.md:30-32. |
| R13 application/CLAUDE.md `Config` line | B | good | contradicts (`layerFromConfig` in services/) | L4.3 | merge -> rules-cleanup (L4) | application/CLAUDE.md:7-12. |
| R14 decisions, domain-map, architecture, database lines | B | several-requirements | contradicts | history §3C #8 (docs deferred) | merge -> rules-cleanup (L2) | Five docs in one bullet. |
| R15 glossary: Run limit, Active Run | C | good | live (glossary.md:111; no "Run limit" entry) | none | merge -> rules-cleanup (L2) | — |
| R16 decisions.md:240-241 `{ id, userId }` | C | stale | gone (`grep 'id, userId' decisions.md`: no hit) | none | delete | decisions.md:240 is now error-classes; roadmap:843 is now CI secrets. |
| R17 README image | C | good | live (.misc/readme/build.py:456,407,412) | none | keep (C) | The home of model-members' README bullet. |
| R18 overrides' message "no use case" | C | good | live (biome.base.json:347) | none | merge -> roadmap#38-bun-lint | — |
| R19 facade guard judges the path | B | good | live (biome.base.json:153,562,662) | Hunt, shown | merge -> roadmap#38-bun-lint | — |
| R20 replays for L4's rule edits | C | good | not-in-code | the owner, 2026-12-15 | merge -> rules-cleanup | Ask about the replays at this lab's close (toolkit.md#toolkit-change-gated-by-make-check). |
| T1 interrupted e2e template rebuild | B | good | live (e2e.test-setup.ts:42-46) | none | keep | Every later run stops until a hand drop. |
| T2 assistant test moves `TestClock` | C | good | live | judgement | keep (C) | — |
| T3 metered client's test, callbacks and clock | C | good | live | judgement | keep (C) | — |
| T4 meter test asserts literal costs | C | good | live | judgement | keep (C) | — |
| T5 `LlmPricePageClient.read` untested | B | good | live (:132-137) | none | keep | The URL and a non-200 dying are untested. |
| T6 refresher test asserts store's set | C | good | live | judgement | keep (C) | — |
| T7 `UserRunLimit.layerFromConfig` cases | C | good | live | none | keep (C) | — |
| T8 `NanousdFromUsd` no own test | C | good | live (llm-usage.util.ts:22) | judgement | keep (C) | — |
| Commit bodies ×5 (L2.2, L3.1, L4.1, L4.4, L5.1) | D | good | not-in-code | history §3A #11: no-amend, rejected 10× | delete | History: "pushed and never amended, so each stays". |

## Roadmap: `Ideas to weigh`

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| Ideas header 1234-1237 | C | stale | not-in-code | none | sharpen | Keep sentence 1. Cut "Raised on 2026-11-02 … `effect@4.0.6`" (the catalog is 4.2.1, package.json:43). |
| The toolkit after `toolkit-quality` | B | stale | live (reviewer.md:28-29 hunt line) | run 3 of toolkit-quality | sharpen | Cut L3: memory no-tool-blocking and SKILL.md:278 say it. Keep R4 and its no-op check. |
| Post-edit type diagnostics | C | good | not-in-code (`"diagnostics": false` .misc/claude/…/marketplace.json:15) | none | keep (C) | Blocked upstream; its revisit trigger is named. |
| Queue on SQS or in Postgres | B | good | not-in-code | none | keep | For 9. |
| Workflow on top of the queue | D | good | not-in-code | none | delete | "Brings nothing until a multi-step flow exists"; the facts are in repos/effect. |
| Authentication with Jose | B | stale | not-in-code | none | sharpen | Cut "The move to 4.1.x it once needed is done". 35's open question links it. |
| Telemetry readable by an agent and on AWS | B | good | not-in-code (98 `Effect.fn('` lines, checked) | none | keep | For 9. Takes Effect Miami's `ErrorReporter` bullet. |
| Effect SQL and `Model.Class` in place of Drizzle | B | good | not-in-code | none | owner | Against memory prefer-effect-native. See Owner 2. |
| Smaller fits: `Sse` | C | good | not-in-code | none | merge -> roadmap#7-web-app | 7 links it (126). |
| Smaller fits: `Zip`, `Xml` | C | good | not-in-code | none | merge -> roadmap#18-assistant-files | 18 links it (277). |
| Smaller fits: `effect/workers` | C | good | not-in-code | none | merge -> roadmap#18-assistant-files | The same conversion. |

## Counts

Each row above counts once, with the commit-bodies row as 1. That gives 227 rows over 231 units;
the four commit bodies beyond the first are counted with their row. The counts come from parsing
this file's verdict column.

| verdict | memory (40) | roadmap rows (187) | all rows (227) |
|---|---|---|---|
| keep (A/B, and `keep (C)`) | 15 (5 of them C) | 83 (46 of them C) | 98 |
| sharpen | 8 | 28 | 36 |
| pointer | 0 | 0 | 0 |
| merge | 14 | 58 | 72 |
| delete | 1 | 15 (the commit-bodies row holds 5 units) | 16 |
| owner | 2 | 3 | 5 |

No unit is a clean `pointer`. The roadmap is open work, and the code cannot show open work. The
nearest is entry 37, where the code's 32 `WORKAROUND(` labels could replace the table; it is
counted as sharpen.

Lines after, estimated:
- Roadmap 1448 → about 1080:
  - about 40 `Later` bullets move into this lab or into other entries;
  - 13 rows are deleted;
  - the research inside 7, 9, 35, 37 and L9 moves to `docs/research/`;
  - the flow section and the `Workflow` idea go.
- Memory 476 → about 280: 14 files merged or deleted, and `MEMORY.md` shrinks with them.
- Total 1924 → about 1360.

## Owner decisions

### Owner 1. What happens to a ticket's roadmap row and folder at close

- **Side A.** roadmap.md:11: "At the lab's close, its row and its entry's section are deleted, so
  the PR's squash carries the removal; a done ticket is found by its PR."
- **Side B.** SKILL.md:211: "mark the slug's roadmap row done with a link to the folder and cut
  its entry's section".
- **Side C.** sdd.md:106 and decisions.md:13-14: "A finished ticket's folder is removed from
  `docs/tickets/`."
- **The tree today.** `ls docs/tickets` lists three merged tickets' folders: `lambda`,
  `alchemy-move` and `spend-limits`. Entries 33 and 35 link `2026-12-13-1450_spend-limits/` (306,
  356). Entry 39 links its research (523), and 37 the alchemy-move folder (448). No `done` row is
  in the table, so the code side follows A for rows and none of the three for folders.
- **Recommendation.** A, with C. At close, the row and the section go, and the folder goes. A
  research file an open entry still needs moves to `docs/research/` first. SKILL.md:211 is
  rewritten to match. Today's three folders follow the same rule, after 33, 35, 37 and 39 are
  re-pointed.
- **Question.** At close, are the row, the section and the folder all deleted, with any
  still-needed research moved to `docs/research/` first?

### Owner 2. Effect SQL: compare it, or never raise it again

- **Side A.** Memory prefer-effect-native: "The owner's exception: Drizzle stays over
  `effect/sql`, decided after a spike; do not re-propose Effect SQL for the data layer."
- **Side B.** roadmap.md:1384-1385: "the owner kept Drizzle as it is, and wants two versions
  built side by side to review before deciding again".
- **The code.** It runs on Drizzle 1.0.0-rc.6 over `@effect/sql-pg`. The trial PR #52 is closed
  (roadmap:1401).
- **Recommendation.** Keep the Idea. Narrow the memory to "do not propose Effect SQL outside that
  side-by-side comparison". Both lines are the owner's, and only the roadmap names a next step.
- **Question.** Is the side-by-side comparison still wanted, with the memory narrowed to allow
  only that?

### Owner 3. security-hardening (33) waits while "never deferred"

- **Side A.** SKILL.md:68-69: "Never deferred: a security hole, a loss of stored data, an
  irreversible contract."
- **Side B.** Entry 33's own Goal says "[sdd.md] defers no security hole", yet its Status has been
  "Planned" since 2026-11-27.
- **The code.** Three holes are still in the code today:
  - `packages/aws/queue/message-queue.ts:160` runs `concurrency: 'unbounded'`;
  - `apps/api/api.main.ts:18` gives the server only a port;
  - `.github/workflows/claude.yml` has 0 `author_association` conditions.
- **Recommendation.** Start 33 right after rules-cleanup, before 7 and 39. The record does not
  settle it: the SKILL line governs a lab's `Later`, not the roadmap's order.
- **Question.** Is security-hardening the next ticket after rules-cleanup?

### Owner 4. The emoji in a GitHub comment's prefix

- **Side A.** The global `communication-style.md` › Оформление: "Без эмодзи."
- **Side B.** Memory pr-comments-signed-claude: every comment "opens with the line
  `🤖 **Claude:**`".
- **The code.** None; this is about posting.
- **Recommendation.** Keep the prefix and add a boundary to the memory: the global style governs
  messages to the owner, and the prefix is a marker for other readers on GitHub. The owner asked
  only "Leave comments as claude"; the emoji was the agent's choice.
- **Question.** Does the `🤖 **Claude:**` prefix stay, as an exception to "Без эмодзи"?

Not owner questions, because the record settles them:
- **bun-lint and oxlint.** Commit 9135a5a6bd's `Decision:` says "oxlint between is not taken".
- **Entry 39, Scope against Cut.** The owner's "yes" of 2026-12-16 settles it.
- **Draft PRs.** The owner's later and narrower word of 2026-11-24 makes them the exception.
- **minimal.** The owner's quote of 2026-11-23 says what the word means.
- **Wrap placement.** PR #124 merged the static form.

## Where I differ from the first inventory (`roadmap-memory.md`)

1. **Memory ask-only-critical.** First: a conflict with SKILL.md:80-81 and :58. Mine: sharpen. The
   skill's waits are for decisions (a plan, a lab move); the memory lists commands. A boundary
   ends the clash, and it also covers design C15 (a fold).
2. **Memory bun-lint-ticket.** First: a conflict. Mine: merge into 38. Commit 9135a5a6bd's
   `Decision:` ("oxlint between is not taken") settles it in the memory's favour.
3. **Memory experiments-as-draft-prs.** First: a conflict. Mine: merge into ask-only-critical, as
   the owner's later and narrower exception. The settings ask on `gh pr create*`
   (settings.json:88) still prompts, which is the owner's approval anyway.
4. **Memory minimal-means-simple-not-short.** First: a conflict; the design matrix says owner.
   Mine: merge into minimal.md.
   - The owner's own words of 2026-11-23 define the word.
   - History §3C (rows 1-4) and decisions-coverage spend-limits-10 show the owner overriding
     minimal.md four times.
5. **Memory no-tool-blocking.** First: a conflict. Mine: sharpen with a boundary. A safety line
   aimed at `.env` leaks (two agents printed the key, 2026-12-03) is not a tool steer.
6. **Memory decisions-are-situational.** First: merge plus conflict with reviewer.md:55. Mine:
   sharpen. decisions.md:7-9 already says "it is no rule for another context", so reviewer.md:55
   concerns a decision inside its own situation.
7. **Memory token-cuts-threshold.** First: a conflict with claude-md.md. Mine: keep (C). The
   memory has its own boundary, and "When in doubt, cut" judges whether a line passes the test,
   not token savings.
8. **Memory explicit-model-for-typed-agents.** First: delete. Mine: merge into
   toolkit.md#agent-model-fits-the-task, which holds the same requirement. Same outcome.
9. **Memory no-commits-while-agents-run.** First: keep. Mine: sharpen, for its dead
   `[[hosting-direction-floci]]` link.
10. **Memory research-reads-page-images.** First: keep. Mine: merge into
    `.claude/agents/researcher.md`, the agent that does web research.
11. **Memory rules-are-decisions-not-facts.** First: merge. Mine: sharpen. Its second paragraph
    (restate after "ok") is said nowhere else.
12. **Entry 33.** First: keep. Mine: owner (Owner 3). The text is good, but the SKILL line and
    the entry's Status pull apart.
13. **Later header.** First: merge into SKILL.md. Mine: keep (C). Its item format and "a ticket
    that takes an item moves it" are not in SKILL.md:66-70.
14. **Design audit, wrap placement.** First: a conflict with composition.md:47. Mine: delete. The
    code does what composition.md asks (chat-messager.service.ts:132,174), merged by the owner in
    PR #124.
15. **Design audit, five toolkit bullets, and the `chat-layout` commit scope.** The five are the
    Design pass/Q5, the pattern rule's `paths:`, review-brief, `/lab` invocation and G9. First:
    keep. Mine: merge into this lab, or into `lab-team-harness`, as the roadmap header's "a ticket
    that takes an item moves it" says. The commit-scope bullet is no real conflict: both texts say
    "area" for a micro, and #119 deviated.
16. **spend-limits "decisions.md:240-241".** First: rewrite. Mine: delete. `grep 'id, userId'
    decisions.md` finds nothing, so the claim is already gone from decisions.md.
17. **spend-limits Rules and docs (20 bullets).** First: keep 18, rewrite 2. Mine: 16 merge into
    rules-cleanup, 2 merge into 38, 1 keep (C), 1 delete. They are this lab's input.
18. **context-window "first answer over the limit".** First: keep. Mine: delete. Its own text
    says it is unreachable.
19. **Effect Miami `ErrorReporter.ignore`.** First: keep. Mine: merge into the telemetry Idea.
20. **test-organisation, three recorder bullets.** First: keep two and merge one. Mine: one home,
    "reads recorded in each file's own `Ref`". code-sweep #96 is verified real, with Ref plus
    append in 38 places and push in 18.
21. **ddd-structure describe, `<flow>` and `UserStore` bullets.** First: keep. Mine: merge into
    rules-cleanup (L3). Each is rule against code, and code-sweep #104 (real, 63:4) and #13
    (real=false) give the code's side.
22. **Ideas › Authentication with Jose.** First: keep. Mine: sharpen, to cut its history clause.

Other inventories' Conflicts that touch this slice:
- **design C11.** minimal vs memory: see 4.
- **design C15.** A fold vs ask-only-critical: see 1.
- **libraries C7.** library-claims is a third wording: merged.
- **toolkit C10.** The lesson-as-check line vs no-guards-for-unseen-harm. I keep the memory; the
  owner's brief bars new guards, so SKILL.md:278 is the line to change (toolkit's slice).
- **toolkit C11.** Owner 1.
- **toolkit C12 and P7.** See 6.
- **toolkit C16.** See 3.
- **toolkit C17.** reviewer-briefs-carry-safety: the option of putting the lines into reviewer.md
  removes the clash with "nothing else".
- **toolkit C19.** keep-monorepo-setup-branch is kept; sdd.md:121 should name it. spend-limits-merged
  is deleted.
- **decisions C2 and C9.** These are roadmap rows R1 and R5: merge into rules-cleanup, the owner's
  choices already made.

## Checked

Every command was read-only and run from `/Users/v/lab/app-template` unless named:

- `wc -l` over the memory folder and roadmap.md. Then `cat` of every memory file, and a full read
  of roadmap.md 1-1448.
- Memory links and index:
  - each `[[link]]` tested with `[ -e ]`: 6 missing, namely composition-over-folding,
    code-not-prose, hosting-direction-floci, minimal-native-test-code, no-fable-model and
    rules-as-patterns;
  - `MEMORY.md` lines compared with each file's `description`.
- Branches and commits:
  - `git cat-file -t 9135a5a6bd` and `git show -s` of its body: "oxlint between is not taken";
  - `git for-each-ref | grep spend-limits|monorepo` finds only `origin/chore/monorepo-setup`;
    `git ls-remote origin` agrees.
- Agent files: `grep '^model'` (researcher, reviewer and shaper are all `opus`); `grep` for the
  safety lines (implementer.md:50-52, shaper.md:27, researcher.md:15, none in reviewer.md); and
  `grep -i image .claude/agents/researcher.md` (none).
- Settings and rules:
  - `.claude/settings.json` ask list (`gh pr create*` at :88);
  - pull-requests.md:31-35;
  - stops.md:1-30;
  - tests.md:20-26;
  - minimal.md:10-16;
  - reviewer.md:50-58;
  - SKILL.md:50-90, 140-215, 270-285;
  - decisions.md:1-20, 1903-1915, 238-242, 465-469, 970-982;
  - sdd.md:100-125;
  - comments.md:36-48.
- Compile-time tests: `git grep -c '@ts-expect-error' -- '*.test.ts'` found 3 hits in
  schema-row-codec.test.ts, all read: each asserts behaviour at runtime.
- Roadmap symbols:
  - `git grep` for `'unbounded'` (message-queue.ts:160) and `BunHttpServer` (api.main.ts:18);
  - `grep -c author_association .github/workflows/claude.yml` = 0;
  - `ls apps/api/layer.ts apps/workers/layer.ts`: both missing;
  - `grep layer.ts roadmap.md`;
  - the workers.layer.ts comment, `UserStore` at user/index.ts:3, `Layer.unwrap` at
    llm.client.ts:56;
  - the instruction-patterns `paths:`, the review-brief:28 citation, `sideEffects`, the vitest
    pin, the lychee flags (Makefile:141-143);
  - `git tag -l` (only `book-v1`), implementer.md `tdd`, SKILL.md:5 `disable-model-invocation`,
    `make review-rules` (Makefile:149).
- Counts:
  - `git grep -n 'WORKAROUND('` gave 33 lines, 32 of them code sites; a label tally gives 23
    `no issue` and 9 with an issue;
  - `git grep -ic 'model entry'` sums to 57;
  - `git grep -c "Effect.fn('"` over application, kernel and apps gives 98.
- Line references: `sed -n` on 40 spend-limits paths, all of which still show the named symbol
  (merged today), and on the test-organisation lines, which drifted: e2e 262, database.md 229 →
  237, replier test 543 → 535, llm-call test 65 → 91.
- Drifted claims and other spot checks:
  - `grep 'id, userId' decisions.md`: no hit;
  - glossary `Run limit` absent;
  - the wrap form at chat-messager.service.ts:132,174;
  - `git log -- composition.md`;
  - build.py:457 `update(to, where)`;
  - scripts' service classes;
  - `consumeQueueMessages` at queues.ts:168;
  - `git grep fallbacks` (no hit).
- In the audit folder:
  - `code-sweep.json`, read with `python3 -I`: items 8, 13, 21, 45, 57, 78, 96 and 104, with their
    `verified` entries;
  - `history.md` read whole;
  - the Conflicts sections of `design.md`, `libraries.md`, `toolkit.md` and `decisions.md`;
  - `roadmap-memory.md` read whole;
  - the rules-cleanup `lab.md`.

Not checked:
- the context-window and the pure-models `#testing` claims (they are marked "claimed" by their
  own text);
- the counts of 18 and 33 test files in ddd-structure;
- whether `chat-assistant.llm.test.ts:177` already covers `summarise` through `LlmCall.ask`;
- apps/web's page count, taken from the first inventory.
