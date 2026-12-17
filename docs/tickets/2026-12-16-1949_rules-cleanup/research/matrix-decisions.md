# Matrix: docs/knowledge/decisions.md (lab rules-cleanup, L1 second phase)

Slice: every section of `/Users/v/lab/app-template/docs/knowledge/decisions.md` (2380 lines, 51
`###` sections plus the preamble :1-21 = 52 units). Facts and proposed verdicts; the owner decides.
Read whole on branch `docs/rules-cleanup`. Line numbers are of decisions.md unless a path is given.

How to read the columns:
- **worth** A bug/data/security/irreversible contract, B structure, C reading, D taste.
- **text** `good` or the defect.
- **code** shows / mixed / contradicts / no-code / not-in-code, with path:line and counts.
- **record** findings from history that name the section (fixed:rejected), owner overrides, and
  `msgs N` = commit messages on all 95 PR heads that name the section's current title (a lower
  bound: titles changed). File level: decisions.md is touched by 599 non-merge commits across the
  PR heads (94 `(REVIEW)`, 117 `(OWNER)`), 30 on `main`; review records name it 26 times fixed,
  0 rejected, 1 kept-against.
- **verdict** by the brief's table. The recurring `sharpen` fix, called **S** below: "statement to
  one line linking its rule; drop code narration and Guarded-by rows architecture.md holds; keep
  Why, Rejected, Cost". The reason for S over the first inventory's `merge`: claude-md.md's
  one-author table makes decisions.md the home of "why a boundary holds, what guards it, what its
  reversal breaks", so a why moved into an 80-line rule breaks that table and the size limit.
- Headings must stay where lint messages cite them by name (`git grep -o -F` in `.misc/lint`):
  A module's layers 35, The data at the centre 20, Module contracts 13, Guards are configuration
  10, The API contract in rest-api 3, One kernel 2, Imports through subpaths 2, Independent apps 1.

## docs/knowledge/decisions.md

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| Preamble :1-21 | C | absolute-but-broken | contradicts | toolkit C11/C12, roadmap C3/C11 | sharpen | :8-9 "no history, dates" vs 41 dates in 25 sections; :13-14 tickets removed vs 4 finished folders in docs/tickets. Cut both or comply. |
| Modules by capability :25 | B | good | shows | msgs 9; none | keep | identity imports user, 0 user→identity imports (`git grep` empty). Why (secret apart from id) not in code. |
| Subdomains :55 | B | good | shows | msgs 7; none | keep | Folders core/chat, supporting/usage, generic/{user,identity} match the table; domain-map.md:18 links here, no copy. Drop the two dated quotes. |
| Modules by subdomain type :87 | B | vague | shows | msgs 4; none | sharpen | "review alert" (:89-90,:117) vs module-imports.md:31 "critical finding, kept only with a decision": say the latter; 18 lines of guide quotes to links. 0 edges against stability today. |
| Use cases above the modules :135 | B | several-requirements | no-code | msgs 13; use case reversed 3× (history §4); askChat 6683f79de6 later removed a8a68cbd3d | owner | :147-150 module's events sit in its Messager vs use-cases.md:12 "one service's call with the event… after it" is a use case. Q1. |
| Use cases as services :195 | B | stale | no-code | msgs 6; owner E3 accepted 2026-12-04 | sharpen | Rejected cites HttpRouter.ts:1343-1373 (serve is now :1422) and HttpApiBuilder.ts:222-232 (moved): fix or drop the line cites. |
| Errors flat and declared :235 | A | absolute-but-broken | shows (1 break) | msgs 4; owner "2. A" L5.1 d256b1ee58, unwritten | sharpen | "exactly the errors its body raises" broken by inner ChatMessager (chat-messager.service.ts:44-52); add the owner's wrap Applicability to error-classes.md, link it. |
| Module contracts :269 | B | several-requirements | shows | msgs 27; fixed 1 (86853d2b57); surface rewritten 6 rounds (history §4) | sharpen | S. Entries: 30 imports through entries / 0 deep (code-chat #24). Keep coupling why; Guarded-by repeats architecture.md rows. |
| A module's layers :335 | B | several-requirements | shows | msgs 23; fixed 1 (a0cab94636) | sharpen | S. Kind folders 38/0, `#chat/` aliases 219/0 (code-chat #1,#4). Keep "repository is no port" why; heading cited 35× by lint. |
| Layers by model folder :404 | C | good | shows | msgs 4; none | pointer | Code 38/0 (code-chat #1) and modules.md#layer-folders-by-entry-and-model state it; one line naming `application/core/chat/services/`. |
| The API contract in rest-api :438 | A | several-requirements | shows | fixed 3 (d7432930b8, 8729b5c13a, b4d04f66ba); title renamed | sharpen | S; 171→~60 lines. Statement repeats apps/CLAUDE.md:26-34. Keep Cost gotchas: misspelt `httpApiStatus` → 500, `Model.Sensitive`. |
| A failed Run keeps its text :609 | B | good | shows | msgs 1; none | keep | 19 lines; error-classes.md#failed-record-keeps-its-text links here for its why; `RunFailure` in kernel/data/chat/run.table.ts. |
| Records open, rules called :628 | B | good | shows | msgs 8; none | keep | One of three departures (:18-21); rule-called-never-copied (modules.md:72) links here; no module imports another's `data/`. |
| Composition: wrap or compose :656 | B | several-requirements | shows | msgs 5; owner overrode composition/minimal 5× (history C#1-4,#11) | sharpen | Drop "Minimal means… never fewer units" (:663; minimal.md owns it, memory disputes) and layerNoDeps paragraph (layers.md); keep why. |
| Services named by role :714 | B | stale | contradicts | fixed 2 (f80b93624e, 675021359d); owner override L5.1 d256b1ee58 (history C#6,#7) | owner | :723-726 check in Aggregator in-transaction vs chat-messager.service.ts:131-160 wrap before flow; :754 controller ask vs chat.handler.ts:57-61. Q2. |
| Rules as pure functions :765 | B | absolute-but-broken | shows | msgs 15; none | sharpen | :771-773 "every exported function… any folder" broken by 8 `record*` test fakes, 4 runtime templates; add naming-groups.md's boundary. Domain 13 classes/0 loose. |
| Utils apart from models :814 | C | bad-example | mixed | msgs 5; `.util` vs folder settled "1 a" (history A#1) | merge -> .claude/rules/design/naming.md#files | `isBlank` re-done inline at chat-assistant.llm.ts:160 (sweep #4 real); llm-usage.util.ts holds module-wide primitives (sweep #32 real). |
| Models with variants :848 | A | several-requirements | shows | msgs 13; none | sharpen | S. RowCodec create 3/3 (code-chat #14). Keep Rejected and two Cost gotchas: `Overrideable` read at runtime; no test fixes an id. |
| A Run's guarded moves :925 | A | several-requirements | shows | msgs 5; none | sharpen | Home of the Run story: absorb :1847's unique Rejected; cut narration. `runs.update(x, yield* RunMove.m(x))` 3/3 (chat-aggregator.service.ts:73,118,145). |
| One kernel :1024 | B | good | shows | msgs 12; lint cites 2 | keep | Rejected (package per part; ResourceName in kernel → tsc -b cycle) is what a reader would fix back; not in code. |
| The language model in the kernel :1057 | B | several-requirements | shows | msgs 13; fixed 2 (13576279ac, ef48740cd5) | sharpen | S: 30-line statement narrates LlmCall/ChatAssistant; 0 inbound anchor links. Keep Rejected (one-adapter port, assistant per output). |
| The data at the centre :1147 | B | good | not-in-code | msgs 5; lint cites 20 | keep | A departure from the guide no rule states; irreversible data shape (foreign keys across modules). |
| Entity names :1174 | C | several-requirements | mixed | msgs 8; none | merge -> .claude/rules/design/naming.md#files | user.entity.ts:7 builds its schema, no UserColumns (sweep #24,#38 real); `.entity.e2e.ts` for table files (#40 real). 0 inbound links. |
| Checks kept in the tables :1210 | A | good | shows | msgs 3; none | keep | run-store.service.test.ts:78 compares the two `activeRunStatuses`; database stays a guard against any writer. application/CLAUDE.md:16-17 repeats one line. |
| Guards in the write, no lock :1244 | A | good | shows | msgs 5; none | keep | 20 lines; guarded writes die on none 4/0 (code-kernel-data #6); Rejected `FOR UPDATE` is what a reader adds back. |
| One way to open a transaction :1264 | A | good | shows | born of fixed a0cab94636 | keep | `Transaction` imported by 3 services only (chat-aggregator, user-store, llm-price-refresher); SqlClient.ts:674-675 cite holds in effect@4.2.1. |
| A where's two forms :1301 | B | absolute-but-broken | mixed | msgs 9; PR #58 closed | sharpen | "key required (`Keyed`)": 7 Keyed vs 2 SetRequired (llm-price.entity.ts:13 no reason; llm-usage.entity.ts:17 reason); sweep #39,#41 real. Add the boundary. |
| State from the newest Run :1323 | B | good | shows | msgs 0; none | keep | `ChatState.build` at apps/api/chat/chat.mapper.ts:9; no `chats.status`. Rejected column is the drift a reader would add. |
| Clients from the context :1349 | B | good | shows | msgs 18; fixed 1 (936439f275) | keep | `<App>App` layer/layerProcess 2/0 (code-processes C16); sweep #52 not real. Drop dated Sources. |
| One class per client, every host's layer :1381 | B | several-requirements | shows | msgs 3; fixed 1 (1642a4be67) | sharpen | Second paragraph (Alchemy imports point down) repeats architecture.md rows; keep one-class why. 8 Alchemy imports outside runtime, all subpath bindings. |
| A tree's stage runs the apps by mode :1431 | B | good | shows | msgs 2; memory app-run-modes-decisions | keep | `appsByShape` runtime/app.stack.ts:147; one stack keeps one state. Reload figures not rerun. |
| The processes' settings in an env file :1463 | B | good | shows | msgs 1; none | keep | `AppEnvKey` kernel/config/app-env.ts:12; tooling.md:23 states the rule. Rejected (state file, SSM) not in code. 0 inbound links. |
| The database's password from Alchemy.Random :1498 | A | good | shows | created by fixed 8021358b89 | keep | Secret location; `AuroraMasterUser.buildSecretString` tested (runtime/__tests__/templates/aurora-database.template.test.ts:6). |
| Files in the data layer :1520 | B | good | shows | msgs 2; kept-against-rule 1 (2b475a0d7d) | keep | Record settles minimal.md's "no dead code" for this case. Unrelated defect: throw at file.repository.ts:23 (sweep #45 real). |
| Events as queue messages :1552 | A | several-requirements | shows | 10 inbound links; fixed 4 (afa1641f1e, 9265a4ba68, 4595514a3f, b6c49224e8); jobs→events churn | sharpen | S: 30-line statement repeats six rule blocks. Keep Why, Rejected, Cost: loss windows, DLQ after 3, `QUEUE_URLS` form. |
| Queues as classes, after Context.Service and Rpc :1667 | B | several-requirements | shows | msgs 1; none | sharpen | 44-line statement narrates packages/aws/queue; point at apps/queues/queues.ts. 5 casts lack an exit (queues.ts:102,178,187,221,289; sweep #82 real). |
| The chat's work in its services :1752 | B | several-requirements | shows | fixed 2 (a1d07fea74, 609b78a03a) | sharpen | Cut Run story (→ A Run's guarded moves) and handler naming (handlers.md:40-41; sweep #60 not real); keep split-at-queue and transaction-outside-calls why. |
| A Run's work on interrupt and on two deliveries :1847 | A | several-requirements | shows | msgs 0; none | merge -> docs/knowledge/decisions.md#a-runs-guarded-moves | :1849-1864 retell :940-950; unique: Rejected "event carrying the Run's id". Only roadmap links it. |
| Guards are configuration :1903 | B | several-requirements | shows | msgs 3; 9 inbound links; lint cites 10 | sharpen | Keep "new constraint is a rule line, not a guard"; drop override inventory (biome.base.json:319-325, architecture.md#boundary-guards). SKILL.md:278-279 asks a check. |
| Imports through subpaths :1953 | B | several-requirements | shows | msgs 5; lint cites 2 | sharpen | S: 0 relative imports (code-chat #4 219/0; kernel #19; processes C3), grit enforces. Keep Rejected: tsconfig paths, workspace per part. |
| Independent apps :2005 | B | good | shows | msgs 4; lint cites 1 | keep | apps/CLAUDE.md:19-21 repeats the exception in two lines; Rejected (queues inside application/) is the owner's, not in code. |
| Scripts as one CLI :2040 | B | good | shows | msgs 0; 4 inbound links | keep | Lazy `import()` at scripts/llm-price/refresh-llm-price.command.ts:17-19; scripts/CLAUDE.md:15 restates one clause. |
| Tests in their folders :2076 | C | several-requirements | mixed | msgs 5; none | merge -> docs/knowledge/tooling.md#tests | 77/80 tests mirror their source, web 2 flat (sweep #106 real); tooling.md:9-23 holds layout and why. |
| Leaf doubles without a contract suite :2115 | C | good | not-in-code | msgs 1; none | merge -> .claude/rules/effect/tests.md#test-our-code | One Applicability line naming the drift: `recordMessages` skips the encode (packages/aws/queue/__tests__/testing/queue.test-fake.ts:14-17). |
| A double chosen by the first yes :2137 | C | good | mixed | msgs 1; test-doubles.md fixed 10 | merge -> .claude/rules/effect/test-doubles.md#double-chosen-by-first-yes | Statement is one link; 11 lines of book Sources. Recording mixed: Ref 38 vs pushed array 18 (sweep #96 real). |
| A rule tested once, at its lowest seam :2173 | C | good | not-in-code | id cited 3×, all `Later` (history §2) | merge -> .claude/rules/effect/tests.md#rule-once-at-its-lowest-seam | Statement is one link; the rule's Purpose already says why. |
| Instructions name patterns :2200 | C | absolute-but-broken | not-in-code | msgs 0; instruction-patterns.md fixed 6 | merge -> .claude/rules/workflow/instruction-patterns.md#pattern-not-instance | "never a source file" vs the rule's stable-anchor Applicability; doc-lint `source-path` (markdownlint-cli2.mjs:85) enforces. |
| Names judged by one rule :2223 | C | no-boundary | not-in-code | msgs 0; naming lineage 264 edits; "two rules pull apart" 5 rejections | owner | Two tie-breaks: name-and-body.md:15-16 "defect of that line" vs rule-conflicts.md:11-12 "leave the code". Q3. |
| Instructions within size limits :2249 | C | good | not-in-code | msgs 1; limit reversed cut→split, 972 vs 467 lines (history §4) | merge -> .claude/rules/workflow/claude-md.md#size-limits | :2252-2253 verbatim in the rule; `over-limit` (markdownlint-cli2.mjs:120) enforces. Keep one-line why there. |
| Rounds by commit :2279 | C | several-requirements | not-in-code | msgs 3; no-amend vs body-facts 10 rejections (history A#11) | merge -> .claude/rules/workflow/commit-scope.md#one-change-per-commit | Restates commit-scope and SKILL rail 5; dated owner quotes are history. |
| One flow, sized at intake :2314 | C | stale | not-in-code | msgs 6; 3 inbound links | merge -> docs/knowledge/sdd.md#why-each-part | Mostly history (five-phase cycle, `/ticket-*`); the live Shape-trial criteria (:2349-2354) belong beside sdd.md:56. |
| Toolkit changes gated by `make check` :2356 | D | stale | not-in-code | msgs 0; none | delete | toolkit.md#toolkit-change-gated-by-make-check repeats it; its why is one replay run of 2026-11-19 (history). |

Totals: keep 17, sharpen 19, pointer 1, merge 11, delete 1, owner 3 (52 units).

Estimated length if every verdict applied: keep ~490 lines, sharpen ~675, owner as is 137, merge,
pointer and delete ~35 as heading plus pointer (headings stay where lint cites them): about
**1340 lines** against 2380.

## Cross-audit

Conflicts in the other four inventories that touch this slice:

- **design C1, C2** (creating check; one unit per handler) — Services named by role. Code follows
  the owner's L5.1 choice, not the decision or the rule. Owner decision Q2.
- **design C3** (architecture.md:380-385 example commits two modules together) against Use cases
  above the modules (:139-140, "none spanning two"). The decision is right by the rules; the example
  is architecture.md's defect, not this slice's.
- **design C9** (naming-messages.md:16 vs handlers.md:41 on a shared-work handler's name). The
  chat's work :1759-1764 agrees with handlers.md and with the code (sweep #60 verified not real).
  The pull is in naming-messages.md.
- **design C11, roadmap C7** ("minimal" counts code vs plainness). Composition :663 restates
  minimal.md's line. Verdict: drop the restatement here, so the dispute has one place, minimal.md.
- **design C14** (minimal.md "list the copies and ask" vs a value declared twice). Checks kept in
  the tables is the recorded decision that answers it for tables; weak, no change.
- **libraries C4** (`Effect.ignore` in a handler's tail). The chat's work names no `Effect.ignore`.
  Handlers end with `catchTags` and a log, 6/0 (code-processes C18). `Effect.ignore` appears only
  outside handlers (chat-messager.service.ts:112). Nothing for this slice.
- **toolkit C10, roadmap C9** (SKILL.md:278-279 "proposes a check"; roadmap Later lines asking
  for Biome bans) against Guards are configuration :1906-1907 (owner, 2026-12-15). The dated
  owner's word is newer, so the record settles it for this slice: the SKILL line and the roadmap
  lines are what to change (toolkit and roadmap slices).
- **toolkit C11, roadmap C11** (a finished ticket's folder). The preamble :13-14 says it is
  removed; `ls docs/tickets` shows lambda, shared-files, alchemy-move and spend-limits still there.
- **toolkit C12, roadmap C3** (do decisions bind?). The preamble :7-8 already says a decision
  "binds the flow or unit it names… no rule for another context", which matches memory
  `decisions-are-situational`. The pull is reviewer.md:54-55 ("re-opened only on real friction"),
  not this file.
- **toolkit C14** (history in instruction files). It covers `.claude/**` only, but the same
  defect sits here: the preamble forbids dates, and 25 sections carry 41.

Where my verdict differs from the first inventory (`audit/decisions.md`):

- **merge → keep (11):** Records open; A failed Run; Guards in the write; One way to open a
  transaction; State from the newest Run; Clients from the context; The processes' settings; One
  kernel; Independent apps; Scripts as one CLI; Checks kept in the tables. Each is short and
  `good`, and holds a Why or Rejected that no rule states. Moving that into a rule breaks
  claude-md.md's one-author table, which homes the "why" in decisions.md.
- **merge → sharpen (16):** Module contracts, A module's layers, The API contract, Composition,
  Rules as pure functions, Models with variants, A Run's guarded moves, Language model, One class
  per client, Events, Imports, The chat's work, Use cases as services, Errors flat, Modules by
  subdomain type, A where's two forms. Only the statement duplicates a rule; Why, Rejected and Cost
  are unique (fix S).
- **merge → owner (3):** Services named by role (code contradicts, with an owner override
  recorded); Use cases above the modules (C1 unsettled); Names judged by one rule (C6 unsettled).
- **merge → pointer:** Layers by model folder (code 38/0 shows it).
- **merge → delete:** Toolkit changes gated (a verbatim copy whose why is one past run).
- **keep → sharpen:** Guards are configuration (an override inventory that architecture.md holds;
  several requirements).
- **rewrite → sharpen:** Queues as classes; the preamble (same fix, the table's word).
- **Facts corrected:** "Use cases as services" also cites `HttpApiBuilder.ts:222-232`, which no
  longer holds the handler requirement, besides the `HttpRouter.ts:1343` the first inventory
  found. "Guards are configuration" is cited 10 times by lint, not 11. "A where's two forms": the
  first inventory marked it `hard, bends no`; its "key required (`Keyed`)" is broken twice.

## Owner decisions

**Q1. Use cases above the modules: who sends the event that one module's fact raises?**
- Decision :147-150: "an order over one module's services, a request's checks with the writes that
  commit together and the events sent after them, sits in that module's `Messager`"; also
  module-reactions.md#reaction-is-an-event: "an event the fact's module sends after its commit".
- use-cases.md:11-13: a use case is "an order of two modules' writes, or one service's call with
  the event its fact raises after it"; composition.md (Where a change goes, 4) and
  layering.md#role-service-is-the-last-grouping say the same.
- Code: no use case exists (`ls application/use-cases`: no such directory). `ChatMessager` sends
  `ChatInitialized` itself after its commit (chat-messager.service.ts:112). The use case form
  (`askChat`, 6683f79de6, 2026-11-27, "the owner's call") was removed with the folder
  (a8a68cbd3d, 2026-12-14).
- Recommendation: the decision's side, which the code has: one module's events go out from its
  `Messager`. Cut "or one service's call with the event…" from use-cases.md, composition.md and
  layering.md. A use case then means only an order of two modules' writes.
- Question: drop "one service's call with its event" from the use case's definition, so one
  module's events are always its Messager's?

**Q2. Services named by role: where a creating check sits, and what the controller does.**
- Decision :723-726 and service-roles.md:67-69: "sits in the one unit that creates it, its
  Aggregator, else the caller of its Store's `create`, a read it makes inside the creating
  transaction; never a service of its own nor the command's `Messager`". Decision :754 and
  service-roles.md:54: the controller "runs another module's check before a flow, and forwards
  each act".
- Code: `ChatMessager.layerWithLimitsNoDeps` counts the active Runs before `inner.ask`, outside
  the transaction, and the code comment says parallel asks may overshoot
  (chat-messager.service.ts:131-160). `UserChatController` has no `ask`
  (user-chat-controller.service.ts:25-46). The handler calls `getOne`, then `messager.ask`
  (apps/api/chat/chat.handler.ts:57-61). The owner chose this in L5.1 (d256b1ee58, history C#6,
  #7). roadmap.md:1135-1141 asks for the lines to be restated, not yet done.
- Recommendation: rewrite the rule blocks and the decision to the code. A check over an owner's
  quota is a wrap of the command's `Messager`, run before its flow, and its cost is stated (it
  reads outside the creating transaction, so parallel asks overshoot, roadmap 39). The handler
  calls the `Messager` after the controller's `getOne`. The next quota check then copies a
  neighbour that the rule allows.
- Question: restate creating-check-in-its-creator, one-controller-per-aggregate and this decision
  to the L5 form (the check in the Messager's wrap; the handler calls the Messager after
  `getOne`)?

**Q3. Names judged by one rule: which tie-break settles a naming dispute?**
- Decision :2227-2228 and name-and-body.md:15-16: "Another rule's line that asks for a name, body
  or doc these refuse is a defect of that line, fixed or reported with the change."
- rule-conflicts.md:11-12: "apply the one whose loss does concrete harm, and when neither does,
  leave the code".
- Code: not visible in code. Record: the naming rules are the most churned lineage (264 edits in
  two months, history §4). "Two rules pull apart" is a recorded rejection reason 5 times.
- Recommendation: one tie-break, rule-conflicts.md. When neither loss is concrete, the code stays
  and the refused line goes to `Later`. Delete this decision, and keep name-and-body's six
  questions as review questions, with no rank over other rules. This stops a naming finding from
  turning into a rule edit inside the change.
- Question: make rule-conflicts.md the only tie-break (leave the code when neither loss is
  concrete) and delete "Names judged by one rule"?

## Checked

Commands run (cwd `/Users/v/lab/app-template` unless noted; `A`/`S` = the audit/scratchpad dirs):

- `sed`/Read of decisions.md :1-2380 in full; `cat $A/dec_sections.tsv`, `$A/decisions.md`,
  `$A/history.md`, Conflicts of `$A/{design,libraries,toolkit,roadmap-memory}.md`, conventions of
  `$A/code-{chat,kernel-data,processes}.md`; `code-sweep.json` items 4, 24, 32, 37-41, 43, 45,
  52, 59, 60, 81, 82, 93, 96, 97, 102, 106 with their `verified` verdicts.
- Record: `python3 -I` over `$S/hist/cites-dedup.json` for findings naming decisions.md (26 fixed,
  1 kept-against-rule, 0 rejected); `grep -cF "<title>" $S/hist/allmsgs2.txt` per section;
  `GIT_DIR=$S/hist/prs.git git log --all --no-merges -- docs/knowledge/decisions.md` (599, 94
  REVIEW, 117 OWNER); `git log --oneline main -- docs/knowledge/decisions.md` (30); `git show -s`
  of 6683f79de6, d256b1ee58, a8a68cbd3d.
- Rule ids: `git grep -l "^### <id>$" -- .claude/rules` for 47 merge targets (all exist).
- Inbound refs: `git grep -ohE "decisions\.md#[a-z0-9-]+"` (outside tickets); `git grep -o -F
  "<title>" -- .misc/lint` for 8 cited titles.
- Code: `ls application/use-cases` (absent); `sed -n 125,175p` and `36,60p`
  chat-messager.service.ts; user-chat-controller.service.ts:1-50; apps/api/chat/chat.handler.ts:1-70;
  `git grep -n "Effect.ignore"`; `git grep -n "runs.update("`; `git grep -n "from
  '@app-template/packages/db'" -- 'application/**/services/**'`; `git grep "Keyed<\|SetRequired<"
  -- 'application/**/data/*.ts'`; `git grep -n appsByShape`; `git grep -n "from '@alchemy.run"
  -- ':!runtime'` (8 lines, kernel/data and packages/aws); `git grep -n "import("` scripts;
  `git grep -n "export function record"`; exported loose functions in source (`git grep -nE
  "^export (const|function) [A-Z]…"`: 4 runtime templates, 1 test fake); `ls docs/tickets`;
  `git grep source-path\|over-limit .misc/lint/markdownlint-cli2.mjs`; biome.base.json override
  globs :319-325, :186; module edges `git grep "@app-template/application/chat" --
  application/supporting application/generic` (0); `git grep activeRunStatuses`;
  `git grep -c httpApiStatus` (7 domain files); file.repository.ts:23; queue.test-fake.ts:1-45.
- Library cites: PersistedQueue.ts:204, RpcGroup.ts:312, internal/layer.ts:15, alchemy
  Resource.ts:515, PgPool.ts:235, effect@4.2.1 SqlClient.ts:674-675 hold; HttpRouter.ts `serve`
  at :1422 (cited :1343-1373), HttpApiBuilder.ts:220-233 is type plumbing (cited 222-232): stale.
- Not rerun: Cost timings (0.40 s vs 3.95 s, 0.12-0.22 s CLI start, 5 s `Command.Dev`), TS377004,
  the reviewer count in One flow; per-section churn by diff (only commit-message mentions counted).
