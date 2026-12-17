# Audit: docs/knowledge/decisions.md (lab rules-cleanup, L1)

Source: /Users/v/lab/app-template/docs/knowledge/decisions.md, branch `docs/rules-cleanup`, 2380 lines,
read whole. 51 decision sections (`###`) under 3 `##` groups, 2352 lines in sections, 21 lines of preamble.

## Totals

| Verdict | Sections | Lines |
|---|---|---|
| keep | 7 | 225 |
| rewrite | 1 | 85 |
| merge -> rule/doc (keep at most a 2-3 line why) | 43 | 2042 |
| delete | 0 | 0 |

Share of section lines to delete or merge: 2042 / 2352 = 87%. If each merged section keeps a 3-line why
plus its heading (the heading must stay: guard messages in `.misc/lint/biome.base.json` and
`biome-imports.grit` cite decisions by name, e.g. "A module's layers" 35 times, "The data at the centre" 20,
"Module contracts" 13, "Guards are configuration" 11), the file falls to about 225 + 85 + 43*5 = ~525 lines.

Toolkit/lab-process sections (question 4 = yes): Instructions name patterns, Names judged by one rule,
Instructions within size limits, Rounds by commit, One flow sized at intake, Toolkit changes gated by
`make check`: 6 sections, 181 lines. All six repeat a rule or the lab skill almost word for word.

### The 10 longest sections

| # | Section | Lines | Statement / Why / Rejected / Cost (non-blank lines) |
|---|---|---|---|
| 1 | The API contract in rest-api (:438) | 171 | 29 / 17 / 36 / 45 |
| 2 | Events as queue messages (:1552) | 115 | 28 / 22 / 19 / 21 |
| 3 | A Run's guarded moves (:925) | 97 | 24 / 13 / 17 / 13 |
| 4 | The chat's work in its services (:1752) | 95 | 27 / 17 / 15 / 14 |
| 5 | The language model in the kernel (:1057) | 90 | 30 / 13 / 13 / 14 |
| 6 | Queues as classes, after Context.Service and Rpc (:1667) | 85 | 44 / 5 / 12 / 9 |
| 7 | Models with variants (:848) | 77 | 11 / 7 / 20 / 17 |
| 8 | A module's layers (:335) | 69 | 12 / 12 / 12 / 9 |
| 9 | Module contracts (:269) | 66 | 5 / 15 / 10 / 10 |
| 10 | Use cases above the modules (:135) | 60 | 18 / 6 / 8 / 7 |

The Why field is the smallest part of every long section; the opening statement, Rejected and Cost
(narration of today's code and its accepted gaps) carry the bulk.

## Inventory

Columns as the brief asks. `bends?` = the text names an exception or boundary. Line numbers are of
decisions.md. "Rule" = the `path#id` that already states the binding part.

| unit | verdict | hard/judgement | bends? | evidence (<=25 words) |
|---|---|---|---|---|
| Modules by capability :25 (30) | keep | judgement | no | `user`, `identity` exist (`application/generic/`); identity imports user (`identity-authenticator.service.ts`). No rule says "one module per capability". Linked: architecture.md, roadmap.md. |
| Subdomains :55 (32) | keep | judgement | no | The table is the home `modules.md#module-sits-in-its-subdomain-type` and architecture.md:189 point to; folders core/chat, supporting/usage, generic/{user,identity} match. Owner dates = history. |
| Modules by subdomain type :87 (48) | merge -> design/modules.md#module-sits-in-its-subdomain-type + design/module-imports.md#depend-toward-stability | judgement | yes | Both rules state folder and direction; 18 lines are guide quotes. CONFLICT on severity, see C3. Why ~4 lines. |
| Use cases above the modules :135 (60) | merge -> design/use-cases.md#use-case-holds-only-its-flow + design/module-reactions.md (3 blocks) | judgement | yes | No use case exists (`ls application/use-cases`: no such dir). Rules state all of it. CONFLICT C1 with use-cases.md#use-case-is-what-a-handler-calls. |
| Use cases as services :195 (40) | merge -> design/use-cases.md#use-case-is-a-service | hard | no | Rule states form and cites this decision; no use case exists in code. Why 5 lines. |
| Errors flat and declared :235 (34) | merge -> effect/error-classes.md#errors-flat-and-declared | hard | yes | Same id in rule. Rejected `ChatError`, `ChatErrorOf`: 0 files (`git grep -lw`). Code gap: roadmap.md:1144 (ChatMessager declares 429s it never raises). |
| Module contracts :269 (66) | merge -> design/module-entries.md (5 blocks) + architecture.md#dependency-rules | hard | yes | Rule blocks state entries, model entry, addition; Guarded-by repeats architecture rows. Cited by 13 guard messages by name. |
| A module's layers :335 (69) | merge -> architecture.md#dependency-rules ("Inside a module") + effect/services.md#no-port-before-one-implementation + application/CLAUDE.md | hard | yes | Guarded-by (12 lines) repeats the override list architecture.md:84-100 holds. Cited by 35 guard messages by name. |
| Layers by model folder :404 (34) | merge -> design/modules.md#layer-folders-by-entry-and-model | hard | yes | Rule states layout; cited folders exist (`assistant-reply/`, `llm-usage-limit/`, `llm-usage-global-budget/`, one file each). |
| The API contract in rest-api :438 (171) | merge -> apps/CLAUDE.md (API contract bullet) + design/naming.md (.http/.middleware/.mapper rows) | hard | yes | apps/CLAUDE.md:26-34 states folders, status on class, json variant. Cost holds unique gotchas (misspelled `httpApiStatus` -> 500). |
| A failed Run keeps its text :609 (19) | merge -> effect/error-classes.md#failed-record-keeps-its-text | hard | no | Rule states it; `RunFailure` in `kernel/data/chat/run.table.ts`. Why 2 lines. |
| Records open, rules called :628 (28) | merge -> design/modules.md#rule-called-never-copied | judgement | yes | Rule states one writer per table, open reads, called rule. |
| Composition: wrap or compose :656 (58) | merge -> design/composition.md#unit-keeps-one-purpose + minimal.md + effect/layers.md | judgement | yes | Rule cites this decision; Rejected/Cost repeat layers.md layerNoDeps lines. Owner's principle dated 2026-11-19 = history. |
| Services named by role :714 (51) | merge -> design/service-roles.md (3 blocks) | judgement | yes | Text stale vs code: creating check sits in `ChatMessager.layerWithLimitsNoDeps` (chat-messager.service.ts:132-155), not Aggregator; controller has no ask. See C2. |
| Rules as pure functions :765 (49) | merge -> design/domain-rules.md#rule-is-a-pure-function + drizzle/model-rules.md + design/naming-groups.md | hard | no | `RunPolicy`, `RunMove`, `RunState` exist. "Every exported function ... a static" wider than naming-groups Applicability (narrowed). |
| Utils apart from models :814 (34) | merge -> design/naming.md (.util row) + design/layering.md#model-imports-only-utils | hard | no | `message.util.ts` holds `isBlank`. Rule row says the same imports. |
| Models with variants :848 (77) | merge -> drizzle/models.md + drizzle/row-codec.md | hard | yes | `RowCodec`, `makeUpdate`, `Overrideable` exist; `makeUpdateWith` 0 files. Keep Cost's two gotchas (Overrideable read at runtime; no test fixes ids). |
| A Run's guarded moves :925 (97) | merge -> design/domain-rules.md#status-move-is-a-pure-transition | hard | yes | `RunStore.update(from,to)` at run-store.service.ts:43; ChatAggregator `start`/`fail`. Rest narrates code and repeats :1752 and :1847. |
| One kernel :1024 (33) | merge -> architecture.md#the-three-rings + design/modules.md#rules-and-models-stay-in-modules | hard | no | `runtime/common/resource-name.ts` exists as stated. Rule states no rule/model in kernel. |
| The language model in the kernel :1057 (90) | merge -> design/naming.md (.llm row) + effect/composing.md#policy-is-parts-and-a-preset + effect/services.md#no-port-before-one-implementation | hard | yes | No file links its anchor (only 1 internal link). `LlmCall`, `ChatAssistant`, `ChatAssistantPrompt` exist. 30-line statement narrates code. |
| The data at the centre :1147 (27) | keep | judgement | no | A deliberate departure from the guide; no rule states "one data layer, cross-module foreign keys". Cited 20 times by guard messages. |
| Entity names :1174 (36) | merge -> design/naming.md (.table/.entity/.repository rows) + drizzle/row-codec.md | hard | no | No file outside links it. `ChatEntity`, `MessageEntity` exist. |
| Checks kept in the tables :1210 (34) | merge -> drizzle/entities.md#table-holds-what-two-writers-could-break + application/CLAUDE.md (domain bullet) | hard | yes | run-store.service.test.ts:4 compares `activeRunStatuses` as stated. |
| Guards in the write, no lock :1244 (20) | merge -> design/writes-and-sends.md#no-lock-in-the-process | hard | no | Rule states guard in the write, no lock. |
| One way to open a transaction :1264 (37) | merge -> drizzle/repositories.md#write-is-one-statement + design/writes-and-sends.md#writes-in-one-transaction | hard | yes | effect@4.2.1 SqlClient.ts:674-675, :391, :411 match. `UserRepository.insertCredential` exists. |
| A where's two forms :1301 (22) | merge -> drizzle/where.md (3 blocks) | hard | no | Rule has same title and cites it. `Where` (kernel/data/data-where.ts:55), `DbFilter` (packages/db/db-filter.ts:20) exist. |
| State from the newest Run :1323 (26) | merge -> drizzle/entities.md#implied-value-is-a-stored-column | hard | yes | Rule's Applicability states the derived case. `ChatState.build` exists. |
| Clients from the context :1349 (32) | merge -> effect/layers.md#layer-variant-is-a-static + #layer-provides-its-dependencies | hard | yes | Both cite this decision and state the rule. `ApiApp`, `WorkersApp`, `layerProcess` exist. Sources = history (2026-12-08 option A). |
| One class per client, every host's layer :1381 (50) | merge -> effect/layers.md#layer-variant-is-a-static + architecture.md#dependency-rules ("Alchemy below runtime") | hard | yes | `layerClientFromUrl`, `layerClientFromAurora`, `layerSendFromBinding` exist; architecture.md bullet restates the import part. |
| A tree's stage runs the apps by mode :1431 (32) | keep | judgement | no | `appsByShape` at runtime/app.stack.ts:147. No rule states it. Nothing links its anchor or name. |
| The processes' settings in an env file :1463 (35) | merge -> workflow/tooling.md#service-reads-its-settings | hard | yes | Rule's Applicability states process reads `.alchemy/app.env` through `AppEnv`. Nothing links this decision. |
| The database's password from Alchemy.Random :1498 (22) | keep | judgement | no | `AuroraDatabase`, `AuroraMasterUser.buildSecretString` exist. No rule. Sources = history. |
| Files in the data layer :1520 (32) | keep | judgement | yes | `FileRepository`, `DownloadedFileEntity` exist; no app wires files. repositories.md#bucket-derived-value-and-payload covers only the verbs. |
| Events as queue messages :1552 (115) | merge -> design/writes-and-sends.md#send-after-commit + design/naming-messages.md (2) + design/handlers.md#queue-handlers-in-the-worker + design/module-reactions.md#reaction-is-an-event | hard | yes | Six rule blocks cite it; unique facts left: one queue per message, `QUEUE_URLS` format, DLQ after 3. |
| Queues as classes, after Context.Service and Rpc :1667 (85) | rewrite | hard | no | 44-line statement narrates `packages/aws/queue` API (`notInTheList`, `handledTwice` exist). Why is one owner request. Only packages/CLAUDE.md links it. |
| The chat's work in its services :1752 (95) | merge -> design/layering.md#role-service-is-the-last-grouping + design/handlers.md#message-handled-once | judgement | yes | `ReplyToMessageHandler`, `ChatInitializedHandler` exist in apps/queues/chat. Repeats :925 and :1847 (tail fails started Run). |
| A Run's work on interrupt and on two deliveries :1847 (54) | merge -> design/handlers.md#message-handled-once + design/writes-and-sends.md#send-after-commit | hard | yes | Restates :925's tail and api-fail paragraphs nearly verbatim; only roadmap.md links it. |
| Guards are configuration :1903 (50) | keep | hard | yes | "New constraint is a rule line, not a guard" is in no rule (only memory). Overrides list matches biome.base.json:321-325. Cited 11 times by name. |
| Imports through subpaths :1953 (52) | merge -> architecture.md#imports-workspace-vs-app-template | hard | yes | Grit message (biome-imports.grit:146) and architecture section state the forms. |
| Independent apps :2005 (35) | merge -> architecture.md#dependency-rules ("The apps") + apps/CLAUDE.md | hard | yes | architecture.md bullet restates the exception for `rest-api` and `queues`. |
| Scripts as one CLI :2040 (36) | merge -> scripts/CLAUDE.md + architecture.md `scripts` row | hard | yes | Lazy `import()` confirmed (refresh-llm-price.command.ts:17-19). |
| Tests in their folders :2076 (39) | merge -> docs/knowledge/tooling.md#tests + design/module-imports.md#test-support-stays-in-tests + design/naming-symbols.md#test-layer-is-a-layer-test-static | hard | yes | Rules state folders, doubles, import bans. |
| Leaf doubles without a contract suite :2115 (22) | merge -> effect/tests.md#test-our-code | judgement | no | Rule refuses testing test support; `recordMessages`, `recordChatAssistant` exist. |
| A double chosen by the first yes :2137 (36) | merge -> effect/test-doubles.md#double-chosen-by-first-yes | judgement | yes | Same id; Sources 11 lines of book citations. |
| A rule tested once, at its lowest seam :2173 (27) | merge -> effect/tests.md#rule-once-at-its-lowest-seam | judgement | no | Same id. |
| Instructions name patterns :2200 (23) | merge -> workflow/instruction-patterns.md#pattern-not-instance | hard | yes | Toolkit. doc-lint `source-path` at markdownlint-cli2.mjs:85. Decision says "never a source file"; rule allows stable anchors. |
| Names judged by one rule :2223 (26) | merge -> design/name-and-body.md#six-questions-head-the-naming-rules | judgement | yes | Toolkit. See C6 with rule-conflicts.md. |
| Instructions within size limits :2249 (30) | merge -> workflow/claude-md.md#size-limits | hard | no | Toolkit. `over-limit` at markdownlint-cli2.mjs:120. |
| Rounds by commit :2279 (35) | merge -> workflow/commit-scope.md#one-change-per-commit + lab SKILL rail 5 | hard | no | Toolkit. Owner quotes 2026-12-14 = history. |
| One flow, sized at intake :2314 (42) | merge -> .claude/skills/lab/SKILL.md + docs/knowledge/sdd.md#why-each-part | judgement | yes | Toolkit; mostly history ("five-phase cycle stopped", `/ticket-*` skills). Live part: the Shape trial, which sdd.md:56 links. |
| Toolkit changes gated by `make check` :2356 (25) | merge -> workflow/toolkit.md#toolkit-change-gated-by-make-check | hard | no | Toolkit. Rule repeats it nearly verbatim; Why = one replay run of 2026-11-19 (history). |

Preamble :1-21: rewrite. "one the code has left is cut, not kept as history" while most sections carry
dated owner quotes and history in Sources/If reversed.

### Per-section facts (questions 1-5)

Binds code (1): every section names files/symbols that exist (checked below), except that no use case
exists, so Use cases above the modules and Use cases as services bind only future code. Reversed or
narrowed by a later decision (3): none reverses another in the file. Narrowed: Rules as pure functions'
"every exported function" by naming-groups.md Applicability; A Run's guarded moves, The chat's work and A
Run's work on interrupt restate each other (three tellings of "the tail fails only the Run its start
wrote" and "the api fails a refused send's Run by its id").

Inbound links (5) by anchor, files outside decisions.md (`git grep -l 'decisions.md#<anchor>'`):

| Links | Sections |
|---|---|
| 0 | The language model in the kernel, Entity names, A tree's stage runs the apps by mode, The processes' settings in an env file |
| 1 | Errors flat (error-classes.md), A failed Run (error-classes.md), Services named by role, Utils apart, Queues as classes (packages/CLAUDE.md), State from the newest Run, A where's two forms, DB password (roadmap), A Run's work on interrupt (roadmap), Imports through subpaths, Leaf doubles (testing.md), A rule tested once, Instructions name patterns, Names judged, Size limits, Rounds by commit, A Run's guarded moves (domain-rules.md) |
| 2-8 | the rest; most: Use cases above the modules 7 files, Events as queue messages 8 files |

By name (guard messages and docs, `decisions.md › <name>`): A module's layers 35, The data at the centre
20, Module contracts 13, Guards are configuration 11, Events 5+, Use cases above 4, The chat's work 4.

## Conflicts

C1. Who sends an event for another module: a use case or the module's own service.
- decisions.md:147-153: "A use case is an order of two modules' writes ... holds nothing else ... the events sent after them, sits in that module's `Messager`".
- design/use-cases.md#use-case-is-what-a-handler-calls: "an order of two modules' writes, or one service's call with the event its fact raises after it".
- design/composition.md (Where a change goes, 4): "what an entry adds to one service's call (the event a module's fact raises after it), → a use case".
- design/layering.md#role-service-is-the-last-grouping: "a use case adds ... the event a fact raises for another module after the call".
- design/module-reactions.md#reaction-is-an-event: "an event the fact's module sends after its commit, a send that names no listener".
- Situation: `usage` must react when a chat is deleted. Rules C1b/c/d: write `DeleteChatUseCase` that calls the controller's `delete`, then sends `ChatDeleted`. Decision and reaction-is-an-event: chat's own service sends `ChatDeleted` after its commit; no use case.

C2. Where a creating check (a count of active records) sits.
- decisions.md:723-726: "A check that guards creating a model sits in the one unit that creates it, its Aggregator, else the caller of its Store's `create`".
- design/service-roles.md#creating-check-in-its-creator: same, "never a service of its own nor the command's `Messager`", the read "inside the creating transaction".
- Code: `ChatMessager.layerWithLimitsNoDeps` counts active Runs before `inner.ask`, outside its transaction (application/core/chat/services/facade/chat-messager/chat-messager.service.ts:132-160).
- Also decisions.md:753-755 and service-roles.md#one-controller-per-aggregate: the controller "runs another module's check"; code: `UserChatController` has no ask and reads no other module (user-chat-controller.service.ts:29-46); the handler calls `ChatMessager` (apps/api/chat/chat.handler.ts:14).
- Situation: the next run-limit-like check. The rule says Aggregator inside the transaction; the nearest neighbour in code says a Messager wrap. roadmap.md:1135-1138 lists it, owner's word pending.

C3. Severity of an import against the stable direction.
- decisions.md:89-90, 116-118: "an import's direction toward stability is a review alert"; "the direction stays as a review alert".
- design/module-imports.md#depend-toward-stability: "is a critical review finding, an unstable dependency, kept only with a decision".
- Situation: `usage` (supporting) imports `chat`'s model entry. Decision: an alert, may pass. Rule: a critical finding that blocks unless a decision is written.

C4. A handler's wire mapping: a function or a mapper's static.
- design/handlers.md#handler-calls-one-thing: "`Effect.map((order) => buildApiOrder(order))` where the wire adds a field".
- decisions.md:461-462, 520-521: `ChatMapper.build` piped in a lambda; Rejected "A translation per handler, an identity `buildApi<Model>`".
- design/naming-groups.md#exported-function-is-a-static-of-its-group: an exported function is `<Group>.<verb>`.
- Code: apps/api/chat/chat.handler.ts:22 `Effect.map((chat) => ChatMapper.build(chat))`. A new handler copied from handlers.md writes an exported `buildApi<Model>` function the other two refuse.

C5. Effect.ignore in a tail (outside topic, met on the way).
- design/handlers.md#message-handled-once: "never `Effect.catchCause`, `catchDefect`, a catch of every error or `Effect.ignore`".
- effect/errors-and-logs.md#one-purpose-per-combinator, Applicability: "`Effect.ignore({ log: 'Warn', message })`" as a catch that ends the flow.
- Situation: a queue handler's tail skips an expected failure. One rule offers `Effect.ignore` with a log; the other forbids it.

C6. Which rule wins when a naming line and the six questions disagree.
- design/name-and-body.md#six-questions-head-the-naming-rules (and decisions.md:2227-2229): "Another rule's line ... these refuse is a defect of that line".
- design/rule-conflicts.md#two-rules-pull-apart: "apply the one whose loss does concrete harm, and when neither does, leave the code".
- Situation: naming-verbs.md asks `getOne` and question 1 refuses it as not telling intent, with no concrete harm either way. name-and-body: rename and report naming-verbs' line. rule-conflicts: leave the code.

C7. A Transaction in a use case.
- design/use-cases.md#use-case-is-a-service: "Its `make` yields the services, ports, `Transaction` and queues' classes it composes".
- design/use-cases.md#use-case-holds-only-its-flow and decisions.md:139-140: it "reads and writes through domain services", "transactions are local to a module, each module's call committing in its own".
- Situation: the first use case. One block hands it `Transaction`; the other leaves it nothing to commit itself, since every write is a service's call in its own transaction.

C8. Rules as pure functions vs naming-groups (narrowing, not opposite).
- decisions.md:772-773: "Every exported function that is not a service, in any folder, is a static of a group".
- design/naming-groups.md Applicability: "test support stays functions; a factory ... stays a function; a layer for a port ... stay constants".
- Situation: a test-support recorder `recordMessages` (a function). The decision refuses it; the rule allows it.

C9. Errors declared vs code (rule vs code, logged).
- effect/error-classes.md#errors-flat-and-declared: "a method's type is the union of exactly the errors its body raises".
- roadmap.md:1144-1147: "the inner `ChatMessager` declares the wrap's 429s it never raises (`chat-messager.service.ts:44-52`)"; owner chose an Applicability ("2. A") not yet written.

## Duplicates across files

- Three sections tell the same Run story: A Run's guarded moves :925-950, The chat's work :1774-1782,
  A Run's work on interrupt :1849-1864 ("the tail fails only the Run its start wrote"; "the api fails a
  refused send's Run ... dies on the write's guard"). Rule home: handlers.md#message-handled-once,
  domain-rules.md#status-move-is-a-pure-transition.
- Toolkit changes gated (:2358-2362) vs workflow/toolkit.md#toolkit-change-gated-by-make-check: "lands when
  `make check` passes ... asks the owner whether to run the replays" in both.
- Instructions within size limits (:2251-2253) vs workflow/claude-md.md#size-limits: "A rule over its limit
  splits into files of its folder, each with its parent's `paths:`" verbatim in both.
- Guarded-by paragraphs of Module contracts, A module's layers, One class per client, Independent apps,
  Imports through subpaths, Scripts repeat the rows of architecture.md#dependency-rules (the override
  globs and what each admits).
- The API contract in rest-api :440-468 vs apps/CLAUDE.md:26-34: status on the class (`httpApiStatus`),
  json variant with `.mapFields`, an `identifier`, the clock and `fetch` refused in `rest-api`.
- Checks kept in the tables :1212-1214 vs application/CLAUDE.md domain bullet: "a value its table declares
  too (a limit, an enum's values) the model declares again".
- Subdomains table :60-67 vs architecture.md#subdomain-types (points here, no copy) and
  docs/knowledge/domain-map.md#problem-space-subdomains (not read whole; likely a second table).
- Guards are configuration :1906-1907 vs memory `architecture-rules-not-biome.md` ("a new architecture
  constraint is a rule held by review, never a new Biome or GritQL guard").

## Dangling and stale references

- `decisions.md:3160`: not found anywhere in the tree (`grep -rn 3160 docs .claude`); docs/knowledge/sdd.md
  cites decisions.md only by anchor (`#one-flow-sized-at-intake`, `#toolkit-changes-gated-by-make-check`),
  both of which exist.
- Line-number citations that now point at other text:
  roadmap.md:1138 `decisions.md:974-977` and :1172 `decisions.md:974-981` (meant the creating check and
  controller, now at :723-729; :974-981 is A Run's guarded moves' Rejected);
  roadmap.md:1177 `decisions.md:240-241` ("ChatMessager.retry takes `{ id, userId }`": no such text in the
  file; :240 is Errors flat); docs/tickets/2026-12-13-1450_spend-limits/lab.md:437, :450, :479 the same.
- `decisions.md#no-such-heading` at roadmap.md:717: a deliberate probe of `make link-check`, not a link.
- Name reference to a removed decision: "Layered services of one model" in
  docs/tickets/2026-11-16-1401_shared-files/lab.md:166, :175, :214.
- Every anchor link into decisions.md from the tree resolves (48 distinct anchors, 1 dangling = the probe);
  every anchor link out of decisions.md resolves.
- Library line citation moved: decisions.md:213 cites `repos/effect/.../http/HttpRouter.ts:1343-1373` for
  `HttpRouter.serve`; `serve` is now at :1422 and :1343 is CORS options. Others checked hold:
  SqlClient.ts:674-675/:391/:411 (effect@4.2.1), PersistedQueue.ts:204, RpcGroup.ts:312,
  internal/layer.ts:15, alchemy Resource.ts:515, PgPool.ts:235.

## Checks run

- Symbols named by the sections, `git grep -lw` over `*.ts` outside repos/ (all found unless noted):
  ChatAggregator, ChatStore, ChatMessager, ChatReplier, LlmUsagePeriodCalculator, UserChatController,
  ChatTitleGenerator, ChatContextBuilder, RunPolicy, RunMove, RunState, RunStore, RunRepository,
  RunStartedError, RunNotFoundError, RunStatusInvalidError, activeRunStatuses, ChatPolicy, ChatState,
  ChatMapper, IdentityMiddleware, IdentityClaims, SchemaErrors, RequestInvalidError, ApiClient, ApiRun,
  RowCodec, makeUpdate, Overrideable, SchemaCodec, SchemaId, MessageText, Where, DbFilter, Keyed,
  UserRepository, insertCredential, UserStore, Transaction, ApiApp, WorkersApp, layerProcess, pollProcess,
  AppEnv, AppEnvKey, AppEnvResource, DatabaseClient, layerClientFromUrl, layerClientFromAurora, Queues,
  layerSendFromUrls, layerSendFromBinding, QueueHandlers, HandledQueue, notInTheList, handledTwice,
  noHandlerFor, decodeUrls, SQSQueue, LambdaWorker, appsByShape, AlchemyStage, AuroraDatabase,
  AuroraMasterUser, FileEntity, FileRepository, DownloadedFileEntity, S3Bucket, layerS3BucketTest,
  AppQueues, MessageQueue, buildConsume, QueuePoll, ReplyToMessageHandler, ChatInitializedHandler,
  UserMessageCreated, MessageRetried, ChatInitialized, recordChatAssistant, recordMessages,
  ChatAssistant, ChatAssistantPrompt, AssistantReply, LlmClient, LlmUsageMeter, UserLlmUsageMeter,
  LlmCall, LlmError, ResourceName, ChatEntity, MessageEntity, RunFailure. Rejected names absent:
  makeUpdateWith, ChatErrorOf, ChatError, MessageError, RunError, MoveRunService, buildApiChat,
  AssistantLlmFromConfig. That covers 49 of 51 sections.
- Folders/files: application/{core,supporting,generic}, application/use-cases (absent), apps/queues/chat,
  apps/rest-api/{chat,health,identity,request,usage}, runtime/{apps,templates,common/resource-name.ts},
  .misc/lint (biome overrides :321-325; doc-lint rules :85, :120), Makefile targets api-snapshot,
  api-client-check, migration-check, doc-lint, review-rules.

## Unverified

- Behavioural claims inside Cost fields (0.40 s vs 3.95 s reload, 5 s wait of `Command.Dev`, 0.12-0.22 s
  CLI start, the `recordMessages` drift, TS377004 at the middleware) were not rerun.
- domain-map.md#problem-space-subdomains was not read whole, so whether it duplicates the Subdomains
  table is a guess.
- Whether the "One flow" Shape trial (decisions.md:2350-2354) has ended was not checked against the
  spend-limits lab's counts.
- The SKILL's "four reviewers" for a code range (decisions.md:2342) was not counted against SKILL.md
  :229-245.
