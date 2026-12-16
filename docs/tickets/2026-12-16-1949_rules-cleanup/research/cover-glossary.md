# Cover: glossary.md against the basis

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Read-only in the tree; this file is the only write.
A proposal: the owner decides each fate.

**Source.** `/Users/v/lab/app-template/docs/knowledge/glossary.md`, 686 lines, 93 entries
(`grep -oE '^\*\*[^*]+\*\*'`: Chat 16, Usage 10, Architecture language 47, Queues 7, Tests 9,
Observability 4), plus the preamble (`:1-12`) and four section intros: **100 units**.
The 27 domain entries are Chat 16 + Usage 10 + Initialized; the 62 rule-set entries are
Architecture language 47 + Queues 6 + Tests 9 (`verified.md:267`); Observability 4 are scored too.

**Method.** Section 1 of each of the five bases was cut out by `awk '/^## 1\./,/^## 2\./'`, each line
tagged with its rule, and every term grepped (case-insensitive, word start) to list the rules that
use it; each use was then read to judge whether the rule defines the term in its own text. Code
was opened where a fate turned on it (cited inline).

**Result by primary fate:** covered 31 · widen 17 · new rule 0 · project fact 29 · human only 22 ·
process 0 · cut 1. Six more clauses inside kept entries are cut (section 1b). No new rule is needed:
every term the basis lacks is a definition, which belongs in the rule whose Subject it is.

**What reaches an agent today:** the glossary binds every name through `name-and-body.md:30`
("A word of the glossary means only what its entry says"), a link opened by 38 of 69 implementers
and 13 of 64 Rules reviewers (`verified.md:218`). The basis keeps that binding in rules 17 and 18
("the project's glossary"), against the owner's word that `docs/knowledge/` binds no agent
(`lab.md:202-208`): basis defect 1.

---

## 1. Every unit

Rule names are the basis's: DS = design-structure, RN = design-roles-naming (numbered), EC =
effect-core, TD = tests-drizzle-alchemy, WF = workflow. PF-r*, PF-a*, PF-k*, PF-rt* are the
project-fact lines drafted in section 3.

### Preamble and intros

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `:4-6` "Each word means only what its entry says, in every folder and in a name, a comment, a test's name, a log or a lint message alike" | every name uses a defined word in its one sense | widen | RN 18 one-concept-one-form (W1), RN 17 name-and-body-say-one-thing (W1b) | both rules point to "the project's glossary", a doc that binds nobody after the owner's word; W1 points them at the always-loaded word lines instead |
| `:6-10` a colliding library/protocol word is told apart by a capital, a qualifier, code font or the library's own name | the form that separates two senses of one word | widen | RN 18 one-concept-one-form (W2) | no basis rule says how a collision is written; a portable pattern |
| `:10-12` `_Avoid_` lists explained; links to naming.md, architecture.md, decisions.md | nothing | human only | — | `:11` links `naming.md` for verbs that are in `naming-verbs.md` (verify-kn-data 4.2): a broken pointer in a person's doc |
| `:212-215` Architecture language intro | nothing | human only | — | link to architecture.md |
| `:556-557` Queues intro | nothing | human only | — | link to aws.md |
| `:610-611` Tests intro | nothing | human only | — | link to tooling.md |
| `:665` Observability intro | nothing | human only | — | — |

### Chat (16, domain)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `:16-21` User | an anonymous browser; never account, visitor, session; not the repo's owner | project fact | `.claude/CLAUDE.md` PF-r4 | "session" and "account" are the synonyms an agent would pick; the code shows `User` but not what it is not |
| `:23-27` User secret | the credential, never token, cookie, session id | project fact | `.claude/CLAUDE.md` PF-r4 | collides with deployment secrets |
| `:29-41` Identity | `IdentityClaims` vs the `Identity` key vs `User`; `recognise` / `authenticate` | project fact | `.claude/CLAUDE.md` PF-r4 | three names of one area an agent confuses; `authenticate` is also RN 15's `Authenticator` verb (covered) |
| `:43-47` Chat | ordered messages of one user; never conversation, thread | human only | RN 18 (neighbour's word) | the code names it everywhere; a synonym is refused by RN 18 from the neighbours |
| `:49-52` History | every finished message | human only | — | its one use is to contrast Context, said in PF-r3 |
| `:54-60` Context | what a reply sends the language model; not Effect's `Context` | project fact | `.claude/CLAUDE.md` PF-r3 | a collision with a module every service file imports |
| `:62-68` Message | a chat's message; not a queue message, provider message, error `message` | project fact | `.claude/CLAUDE.md` PF-r2 | four senses in one codebase |
| `:70-78` Ask | the user's act; never send/submit/post; `ChatMessager.ask`, `LlmCall.ask` | project fact | `.claude/CLAUDE.md` PF-r2 | the verb choice between ask and send is not in the code's shape |
| `:80-88` Run | the work of answering; capitalised; never job/task/attempt; not the verb `run` | project fact | `.claude/CLAUDE.md` PF-r1 | the sharpest collision (Effect's `run*`, `Transaction`'s `run`) |
| `:90-96` Retry | a new Run for a failed one; never a repeated call | project fact | `.claude/CLAUDE.md` PF-r2 | collides with `Effect.retry`, `Schedule`, `retryAfter` |
| `:98-101` Reply | the assistant's answer; never the Run, never a response | project fact | `.claude/CLAUDE.md` PF-r2 | collides with an HTTP response |
| `:103-109` Run status | `queued`, `generating`, `done`, `failed`; terminal pair; never stage/pending/streaming | project fact | `.claude/CLAUDE.md` PF-r1 | the values are in code; the "terminal" and "never stage" words are not |
| `:111-115` Active Run | not terminal; at most one per chat; `RunNotFoundError` by message | project fact | `.claude/CLAUDE.md` PF-r1 | the invariant itself is TD invariant-held-by-the-database (covered); the not-found clause is code |
| `:117-123` Chat state | derived from the newest Run, never stored; values; never "status" | project fact | `.claude/CLAUDE.md` PF-r1; W9 for the state/status split | state vs status is the distinction the basis itself blurs (defect 13) |
| `:125-129` Title | a chat's few words; a user's title never overwritten | human only | — | the rule is in code and its test; no naming trap |
| `:131-134` Assistant | the chat's language-model side; never bot, AI, agent, model; the model named only at the boundary | project fact | `.claude/CLAUDE.md` PF-r5 | "named only at the boundary" is DS port-speaks-the-domain (covered) |

### Usage (10)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `:138-147` Usage | one billed request (`LlmUsage`), never per Run; not `RunUsage`, not effect/ai `usage` | project fact | `.claude/CLAUDE.md` PF-r5 | three senses of "usage" in code |
| `:149-154` Price | a token's cost by kind; row else defaults | human only | — | the code (`LlmPrice`, `llmPriceDefaults`) states it |
| `:156-161` Request usage | one request's usage; a retry is a request | human only | — | `LlmRequestUsage` says it |
| `:163-167` Recorder | where the client hands each request's usage | project fact | `.claude/CLAUDE.md` PF-r5 | collides with the basis's test "recorder" (TD double-is-the-plainest-for-its-job) and `record<Thing>()`; the glossary does not list that collision |
| `:169-175` Meter | bills a call's requests to an owner, `billTo` | covered | RN 15 service-named-by-its-role (Meter row: wraps a client's calls and records their usage, `<verb>To(<owner>)`) | the classes named are code |
| `:177-181` Period | a user's 24-hour spend window | human only | — | `LlmUsagePeriod` says it |
| `:183-188` Limit (a user's) | a user's cap; not the global budget | human only | — | `UserLlmUsageLimit` vs `LlmUsageGlobalBudget` names keep them apart |
| `:190-195` UserLlmUsage | a user's current spend | human only | — | the code's name is the term |
| `:197-202` Global budget | all users' daily cap | human only | — | as Limit |
| `:204-208` Aggregate (the verb) | a read of totals; `aggregate<By>` | covered | RN 16 verb-marks-the-kind-of-work ("`count` and `aggregate` read totals (`aggregate<By>` for a grouping)") | it is rule vocabulary filed under Usage; the noun/verb collision is held by code font |

### Architecture language (47)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `:217-221` Part | a folder reached only through its entry; `#<part>/…`, `#kernel/<part>/…`, `#testing/<part>/…` | project fact | `.claude/CLAUDE.md` PF-r7 | DS dependencies-point-one-way defines its own "parts" by list in its Subject; the subpath imports are this project's and bind (`verified.md:214-215`, architecture.md:106-118) |
| `:224-229` Entry | a part's `index.ts`, `@app-template/<folder>`, `/testing`, `/testing/e2e`, kernel sub-path | widen | DS module-publishes-a-small-surface (W3); specifiers → PF-r7 | DS uses "entries" in 2 rules, undefined; EC and DS also use "entry"/"entry point" for a handler and a process root (defect 2) |
| `:231-235` Unit | a piece with one purpose a change edits or composes | covered | DS unit-keeps-one-purpose (Subject: "a function, a model's rule, a service, a coordinator of a flow") | TD's "lowest unit" lists its own kinds |
| `:237-240` Contract | what a caller may depend on of a unit or part | widen | RN 1 transport-stays-in-the-handler and DS entry-per-kind-of-reader (W14) | the glossary's general sense is used by no rule; the basis uses "contract" in three other senses undefined (defect 8) |
| `:243-247` Record | one stored instance, read and written as its entity | covered | DS one-owner-per-record ("a kind of stored record") + TD stored-record-declared-once (its shapes) | `:245` `SqsRecord` exists nowhere (verify-kn-data 4.1): cut that clause (1b) |
| `:250-253` Database | Postgres via `DatabaseClient`; a table's records through one repository in its writing module | project fact | `kernel/CLAUDE.md` PF-k1 | one-repository-per-table is DS one-owner-per-record + TD repository-question-is-a-where |
| `:256-259` Bucket | S3 via `S3Bucket`/`FileRepository`; joins no transaction | project fact | `kernel/CLAUDE.md` PF-k1 | "joins no transaction" covered by RN 5 flow-commits-whole-or-writes-nothing and TD write-opens-no-transaction |
| `:262-265` Store | `<Model>Store`, the only owner of one model's records | covered | RN 15 (Store row) + DS one-owner-per-record | the basis also says "store" for the storage backend (defect 3) |
| `:268-273` Entity | the record in the data layer's own types; one shape per read; never a model | widen | TD repository-question-is-a-where (W12) | used 4 times there, undefined; `<Name>Entity`, `Where`, `Set` are project facts (basis-TD §3.12) |
| `:276-278` Data layer | `kernel/data`; no rule, knows no module | project fact | `.claude/CLAUDE.md` PF-r6, `kernel/CLAUDE.md` PF-k1 | "no rule" covered by DS domain-lives-in-modules; "in entities" is imprecise: module entities sit in `application/*/*/data/` (`git ls-files`), only the bucket's in `kernel/data/file/` |
| `:281-286` Application | the behaviour ring `application/`; every business rule | project fact | `application/CLAUDE.md:3` (present) + PF-r6 | the generic sense is RN 1's "one call into the application" |
| `:288-293` Module | a business capability, one-sentence mission, a bounded context; never per table/aggregate | widen | DS domain-lives-in-modules (W4); specifier → PF-r7 | "module" appears in ~20 basis rules and is defined in none; three senses (defect 11) |
| `:295-302` Subdomain type | core/supporting/generic by DDD's words; folder names | widen | DS depend-toward-stability (W5); folders → PF-r6 | the rule orders the types but never says what each is, so two agents could classify a new module differently |
| `:304-309` Layer | Effect's `Layer`; "a module's layers" = `domain/`, `services/`, `queues/`, `adapters/` | widen | DS dependencies-point-one-way (W6); folders → PF-a1 | the rule's Subject names "a module's layers" undefined; Effect's `Layer` is the idioms' own API |
| `:311-321` Module entry | entry exports services, no model; model entry exports ids, models, errors, loads no service | covered | DS entry-per-kind-of-reader + module-publishes-a-small-surface (+ dependencies-point-one-way: the domain imports no service) | specifiers and `index.ts` → PF-r7 |
| `:323-328` Facade | `services/facade/`, a folder, never a role or suffix | covered | DS files-sit-with-what-changes-with-them ("what the module publishes sits apart") + RN 15 ("never a bare … `Facade`") | folder name → PF-a1 |
| `:330-336` Service role | last word of a service's name, closed list, first yes | covered | RN 15 service-named-by-its-role | "Guard names no role" is moot: Guard is no row |
| `:338-343` Controller | `<Actor><Root>Controller`; not a web framework's controller | widen | RN 2 one-entry-unit-per-actor-and-aggregate (W7) | the role is covered; the collision with an MVC/Nest controller, which is the handler, is real in any pasted project, and "actor" is undefined |
| `:345-349` Published language | the types a module exports for others to speak to it in | covered | DS module-publishes-a-small-surface + entry-per-kind-of-reader | entry-per-kind's Purpose uses the DDD term undefined (W17, a wording fix) |
| `:351-354` Open-host service | a service any module calls, one operation for every caller | human only | — | no basis rule uses it; DDD explanation |
| `:356-359` Customer–supplier | upstream shapes a service for one downstream | human only | — | as above |
| `:361-364` Conformist | downstream takes upstream's types as they are | human only | — | as above |
| `:366-370` Anti-corruption layer | the unit that translates an outside model into the module's own | covered | DS port-speaks-the-domain ("the client's answer is decoded into the domain's schema at the boundary") | the term is unused; the requirement is held |
| `:372-377` API contract | `apps/rest-api`, `Api`, groups in module folders, `openapi.json`, web client generated | project fact | `apps/CLAUDE.md:3-5,21-35` (present) | the basis's generic "contract" gets W14 |
| `:379-386` Use case | one scenario over modules; each module commits its own; only a flow; an order over one module is its service | covered | RN 3 cross-module-flow-has-one-orchestrator + DS module-flow-in-its-own-service | `:380` "composes domain services **and model rules**" contradicts RN 3 ("holds no rule") and the model entry, which publishes no rule group (basis-DS §4): cut that phrase (1b). One concept, three words in the basis (defect 9) |
| `:388-390` Boundary | the outer ring | project fact | `.claude/CLAUDE.md` PF-r6 | DS dependencies-point-one-way says "the order is the project's map", so the rings must load; port-speaks and unit-test-doubles define their own "boundary" by list |
| `:392-398` Aggregate (DDD's) | records under one invariant; root = model whose id each record carries; written through its Aggregator | widen | DS aggregate-has-one-writer (W8) | the aggregate is defined in its Subject; "root" is used undefined there and in RN 2 |
| `:400-405` Aggregator | `<Root>Aggregator`, the one writer under the root, one transaction | covered | RN 15 (Aggregator row) + DS aggregate-has-one-writer | — |
| `:407-418` Model | a domain concept's class; `Model.Class` / `Schema.Class`; variants; not the language model | covered | TD model-rules-beside-the-model + stored-record-declared-once + effect-model-variants | `:408` "with its pure operations" contradicts TD model-rules ("the model holds its fields and no rule") and the code (`chat.model.ts:44-61`, fields only): cut (1b). The language-model collision → PF-r5 |
| `:420-425` Rule | a business rule, pure, a static of its kind's group; not a lint rule nor a `.claude/rules` file | covered | DS business-rule-is-pure + TD model-rules-beside-the-model | the basis uses "rule" for instruction rules too, unqualified in WF rule-is-one-trait and DS two-rules-pull-apart (defect, minor) |
| `:427-432` State | derived, never stored, `<Model>State`; a status is stored | widen | TD model-rules-beside-the-model (W9) | the basis says "state" for a stored status in DS method-applies-its-own-rules, RN 6, RN 8 (defect 13) |
| `:434-440` Policy | `<Model>Policy`, checks `ensure<Rule>`; not the model call's policy | covered | TD model-rules-beside-the-model | EC names a rule `policy-is-parts-and-a-preset` for the other sense (defect 4) |
| `:442-448` Move | a pure status transition, `<Model>Move`, written under the status read; a refused move dies | covered | DS status-move-is-a-checked-transition + method-applies-its-own-rules + TD model-rules-beside-the-model | `<Model>StatusInvalidError` and the `Store.update(…, yield* Move…)` form are project facts already listed in basis-DS §4 |
| `:450-455` Refusal | a typed failure the user can reach, from a check before a write | covered | DS status-move-is-a-checked-transition + EC error-channel-holds-what-callers-settle | TD invariant-held-by-the-database calls the table's rejection "the table's refusal", the sense the glossary bans (defect 12) |
| `:457-461` Guard | a check by configuration that refuses code; a write guard | covered | WF check-change-seen-failing (defines its subject by list) + RN 6 concurrent-rule-is-a-guard-in-the-write | this project's list of such checks → PF-r8; "guard" has three senses in the basis (defect 5) |
| `:463-468` Util | a generic pure function with no domain meaning, in `<model>.util.ts` | cut | — | contradicted by the code: the six `.util.ts` files hold branded ids and domain value schemas (`message.util.ts:9-12` `MessageText`; `llm-usage.util.ts:9-22` `LlmModel`, `Nanousd`) and no generic function. What the file holds → PF-a1. A generic exported function is RN 19 operations-grouped-by-meaning |
| `:470-477` Port | the domain's contract for an outside need, several implementations; a repository or one-implementation service is no port | widen | DS port-speaks-the-domain (W10) | "port" used undefined in DS port-speaks, RN 23, EC not-found; EC no-interface-before-a-second-implementation holds the "one implementation" half |
| `:479-483` Adapter | a port's implementation over a client | widen | DS port-speaks-the-domain (W10); folder → PF-a1 | RN 1 uses "inbound adapter" for a handler, undefined (section 4) |
| `:485-496` Domain service | owner of one model's rules; Store first; role services over it | widen | RN 13 argument-shapes-derive-from-the-model (W11) | used undefined in RN 13; `:489-491` "a Controller, which may also run its owner's acts … (the ask of a user's chat)" is stale (merged A2; `user-chat-controller.service.ts:29-46` has no ask): cut (1b) |
| `:498-502` Repository | one table's or the bucket's access, in entities, a method per verb; a DAO, never DDD's repository | widen | TD repository-question-is-a-where (W12); placement → PF-k1 | pasted into a DDD codebase "repository" reads as the record owner; the rule must say which it means |
| `:504-508` Read model | a query's shape across records, never written | widen | TD stored-record-declared-once (W13) | used undefined in 4 rules; RN 4 uses it for a stored projection "rebuilt from its source" (defect 10) |
| `:510-516` Composition | edit a unit only for its purpose, else wrap or compose | covered | DS unit-keeps-one-purpose + wrap-or-compose-by-who-needs-it (combination of two) | — |
| `:518-526` Handler | serves one request or queue message; one tail; placement in `apps/queues/<module>/`; `AppQueues.handle` | covered | RN 1 transport-stays-in-the-handler (+ EC failures-handled-once-in-a-tail for the tail) | placement and names are in `apps/CLAUDE.md:5` and basis-RN §4 (H3) |
| `:528-531` Kernel | `kernel/`: the data layer and the tools configured for this app; no rule, no module | project fact | `kernel/CLAUDE.md:3-8` (present) + PF-r6 | "no rule" is DS domain-lives-in-modules |
| `:533-537` Package | `packages/<name>`, knows no app | project fact | `packages/CLAUDE.md:3-5` (present) | — |
| `:539-547` Template | `runtime/templates/`, `<Tech><Kind>`, knows no app | project fact | `runtime/CLAUDE.md:5-6` (present) | Alchemy layout |
| `:549-552` Instance | `runtime/resources/<name>.resource.ts`, named for its role | project fact | `runtime/CLAUDE.md:6` (present) | — |

### Queues (7: 6 vocabulary, Initialized domain)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `:559-566` Event | a fact, `<Object><PastVerb>`, tag and queue take its name; listeners in its one handler | covered | RN 10 message-names-the-fact + DS sync-call-or-event + RN 7 fact-sent-after-its-commit | "one queue per event, another module's listener inside its one handler" is a decision with no doc home (basis-RN §4 H3): see question 4 |
| `:568-571` Initialized | a chat got its first message; not its creation | human only | RN 10 (the name's form) | — |
| `:573-578` Queue message | a `Schema.TaggedClass` **of ids**; one message, one queue; log id `queueMessageId` | widen | RN 7 fact-sent-after-its-commit (W16) | "a message carries ids, never the record" is in no basis rule; `queueMessageId` is W2's qualifier pattern |
| `:580-587` Queue | `<Message>Queue extends MessageQueue.Class`; listed once in `AppQueues` | project fact | `apps/CLAUDE.md:5`, `kernel/CLAUDE.md:8`, `application/CLAUDE.md:28` (present) | "listed once" is DS one-source-per-fact |
| `:589-594` Send | an event put on its queue after commit; a refused send fails the waited Run | covered | RN 7 fact-sent-after-its-commit + RN 8 started-work-always-ends | `yield* <Message>Queue` then `send` is code |
| `:596-601` Worker | one queue's Lambda, `LambdaWorker`, `worker-<queue>`, `WORKER_QUEUE` | project fact | `runtime/CLAUDE.md` PF-rt1 | — |
| `:603-606` Handling | the workers' work on one delivery; not a Run | covered | RN 9 delivery-is-safe-to-repeat (Subject: "the handling of a message") | the Run collision → PF-r1 |

### Tests (9)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `:613-616` Unit test | over doubles, no process outside the runner | covered | TD unit-test-doubles-only-its-boundaries ("unit tests, which reach no real backend") | — |
| `:618-620` E2E test | over the e2e stack in floci | covered | TD backend-behaviour-proven-on-the-backend | floci is a project fact (basis-TD §3.1) |
| `:622-625` Leaf | a service reaching outside; a unit test replaces only leaves | covered | TD unit-test-doubles-only-its-boundaries ("a boundary it does not own") | `:624-625` "A unit test replaces only leaves" contradicts the rule's own clause (another module's exported service is doubled; `test-doubles.md:54-56`): cut (1b). `application/CLAUDE.md:20` still says "a leaf" |
| `:627-634` Fake | a `.test-fake.ts` double over a `Ref`, keeping the whole promise, or recording | covered | TD double-is-the-plainest-for-its-job (stub, recorder, scripted sequence) + effect-double-is-a-layer (`Ref`) | "keeping the whole promise of what it stands for" reads against "no double stores data to read it back"; the fakes in code are recorders and scripted sequences (`chat-repository.test-fake.ts:15-35`, `queue.test-fake.ts:24`). `.test-fake.ts`, `record<Thing>()` → basis-TD §3.7 |
| `:636-640` Mock | `Layer.mock` of a leaf; other calls die `UnimplementedError` | covered | TD effect-double-is-a-layer + double-is-the-plainest-for-its-job | — |
| `:642-645` Area | the part or app whose `__tests__/testing/` holds shared doubles | project fact | `.claude/CLAUDE.md` PF-r9 | TD test-support-lives-with-its-users says "the shared test support nearest to both files" and needs the place |
| `:647-650` Seam | the interface a test calls; a rule's test at the lowest seam | covered | TD rule-tested-once-at-its-lowest-unit | the basis retired this sense and uses "seam" for a replacement point, undefined (W15; defect 6) |
| `:652-656` Library seam | a library's place to swap behaviour (`HttpClient.make`, `layerTest`) | covered | TD double-is-the-plainest-for-its-job item 1 ("the library's own test seam (its test client or server)") | — |
| `:658-661` Fixture | one default per model, varied by a spread; never a setup hook | covered | TD fixture-is-a-default-and-its-variants + case-reads-whole | `.test-fixture.ts` → PF-r9 |

### Observability (4)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `:667-670` Telemetry | traces, logs, metrics carrying the process's name | human only | — | no rule uses it |
| `:672-675` Trace | one request's or handling's span tree | human only | — | — |
| `:677-680` Span | one timed step | human only | EC effect-function-form uses "a tracing span" as Effect's word | — |
| `:682-686` Telemetry backend | CloudWatch on AWS; none locally | human only | — | "once the roadmap's `aws-deployment` wires it" is a plan in a definition: cut that clause (1b) |

### 1b. Clauses cut inside kept entries

1. `:245` "not SQS's record (`SqsRecord` …)": `SqsRecord` exists nowhere; the code has `SqsEvent`
   with anonymous `Records` (`packages/aws/queue/sqs-event.ts:4-6`; verify-kn-data 4.1).
2. `:380` "and model rules": RN 3 "holds no rule"; the model entry publishes no rule group.
3. `:408` "with its pure operations": TD model-rules-beside-the-model; `chat.model.ts:44-61`.
4. `:489-491` the Controller that runs "the ask of a user's chat": merged A2;
   `user-chat-controller.service.ts:29-46`.
5. `:624-625` "A unit test replaces only leaves": `test-doubles.md:54-56`; TD
   unit-test-doubles-only-its-boundaries.
6. `:682-686` the roadmap clause of Telemetry backend (verify-kn-data 4.2).

Also missing, not a line: no "Run limit" entry though `RunLimitPolicy` exists (roadmap R15).

---

## 2. Drafted clauses (widenings)

Each as it would stand in the rule, free of the application.

- **W1 · RN 18 one-concept-one-form, Applicability** — replace "A word the project's glossary
  defines means only what its entry says" by: "A word the project defines in its always-loaded
  instructions means only what that line says; a word list kept in a document read on demand
  binds nothing."
- **W1b · RN 17 name-and-body-say-one-thing, Applicability** — replace "unless the project's
  glossary defines the word for a role" by: "unless the project's instructions define the word
  for a role (a handler's `handle`)."
- **W2 · RN 18 one-concept-one-form, Requirement** — add: "Where a domain word collides with a
  library's or a protocol's word that the code cannot avoid, each sense keeps one form: in prose
  the domain word capitalised or the other qualified (a Run, a queue message); in code the
  library's own name or a qualifier in the identifier (`Effect.retry`, `queueMessageId`)."
- **W3 · DS module-publishes-a-small-surface, Applicability** — add: "An entry is a file of the
  module whose named exports are all that code outside the module may import; where the language
  has a package export map, it exposes the entries alone."
- **W4 · DS domain-lives-in-modules, Applicability** — add: "A module is one business capability
  whose mission fits one sentence, with its own models and words; never one module per table or
  per aggregate."
- **W5 · DS depend-toward-stability, Subject** — add: "Core is where the business competes and
  differentiates; supporting is needed to deliver the service but is not why customers choose
  it; generic is a problem the industry has solved in a reusable way. The type says where the
  business invests, not how important a module is."
- **W6 · DS dependencies-point-one-way, Subject** — add: "A module's layers are its folders by
  kind of code (its domain, its services, its connections to the outside), each one step of the
  declared order."
- **W7 · RN 2 one-entry-unit-per-actor-and-aggregate, Applicability** — add: "The actor is the
  kind of caller whose records the unit serves (a customer, an administrator). This unit is an
  application service; a web framework's controller is the handler that calls it."
- **W8 · DS aggregate-has-one-writer, Subject** — add: "Its root is the record whose id every
  other record of the aggregate carries."
- **W9 · TD model-rules-beside-the-model, Requirement (the kinds list)** — "what the values say of
  the record, derived on read and never stored: `OrderState`; a stored field of the record's
  lifecycle is its status."
- **W10 · DS port-speaks-the-domain, Applicability** — add: "A port is an interface the domain
  declares, in its own words, for something outside the process that two or more implementations
  fill; an adapter implements a port, or a service, over a client. A storage access, and a service
  over one client with one implementation, are no ports."
- **W11 · RN 13 argument-shapes-derive-from-the-model, Subject** — "a domain service (a module's
  service that owns its models' records, or is composed over their owner)".
- **W12 · TD repository-question-is-a-where, Subject** — add: "A repository is the access to one
  table or one object store: one kind of record in its stored shape, the entity, typed from the
  table and never the domain model, which decodes it. It is a data access object; the unit that
  owns the records for the domain is a service over it, which domain-driven design would call the
  repository."
- **W13 · TD stored-record-declared-once, Applicability** — add: "A read model is a shape a query
  builds from rows across records for an answer alone; it is never written."
- **W14 · RN 1 transport-stays-in-the-handler, Applicability** — add: "The contract is the
  declared description of a transport's surface (its routes, inputs, outputs and errors), from
  which its clients may be generated." And in DS entry-per-kind-of-reader, "a contract that reads
  models" → "an API's contract that reads models".
- **W15 · TD case-owns-its-environment, Applicability** — add: "A seam is a place where code takes
  a value or a service from outside, so a test supplies its own without editing the code (an
  injected service, a constructor argument, a library's test client)."
- **W16 · RN 7 fact-sent-after-its-commit, Requirement** — add: "The message names the records it
  reports by their ids and carries no copy of their data; its consumer reads them."
- **W17 · DS entry-per-kind-of-reader, Purpose** — "couples only to the published language" →
  "couples only to the ids, models and errors the module publishes".

No new rule: every gap above is a definition or a clause of a rule whose Subject already holds it.

---

## 3. Project-fact lines

**`.claude/CLAUDE.md`** (today 40 lines, its limit, `wc -l`; see question 1):
- **PF-r1** Run is the work of answering one user message (`Run`, table `runs`), never a job or
  task; its status is `queued` or `generating` (active, at most one per chat), `done` or `failed`
  (terminal); a chat's state (`ChatState`: `queued`, `failed`, `idle`) is derived, never stored.
  Effect's `run*`, `Transaction`'s `run` and a test run never take a Run as object.
- **PF-r2** A message is what the user or the assistant says once in a chat; a queue message, a
  provider's message and an error's `message` keep their qualifier. The user asks
  (`ChatMessager.ask`), the assistant replies (never a response), a failed Run is retried by a new
  Run (`ChatMessager.retry`); a repeated call is `Effect.retry`, and an event put on its queue is
  sent.
- **PF-r3** Context is what a reply sends the language model, from the chat's stored head
  (`ChatContextPolicy`); history is every finished message. Effect's `Context` keeps its name.
- **PF-r4** A user is an anonymous browser recognised by its user secret, never an account, a
  visitor or a session; `IdentityClaims` is what the credential claims, `Identity` the API
  contract's key for them, `User` the whole record.
- **PF-r5** A usage is one billed language-model request (`LlmUsage`, `llm_usages`), never per
  Run; `RunUsage` and effect/ai's `usage` keep their owner; a usage recorder
  (`withRequestUsageRecorder`) is no test recorder (`record<Thing>()`). A model is a domain model;
  the language model is `LanguageModel` or `llm…`, and the assistant is the chat's
  language-model side.
- **PF-r6** Rings, imports pointing inward: the data layer `kernel/data` (tables, relations,
  migrations, the bucket's access; no rule, no module), then `application/` (modules in `core/`,
  `supporting/`, `generic/` by subdomain type, use cases above them), then the boundary (the
  kernel's `/config` and `/llm`, a module's `queues/` and `adapters/`, the apps). `packages/` know
  no app; the kernel configures them.
- **PF-r7** A module, the use cases, a kernel part or a package is reached from outside only
  through its entries (`index.ts` as `@app-template/<folder>`, and `/domain`, `/queues`,
  `/testing`, `/testing/e2e`); from inside, by `#<part>/…`, the kernel's by `#kernel/<part>/…`,
  test support by `#testing/<part>/…`.
- **PF-r8** The checks that refuse code here: `package.json` `exports`, Bun's isolated linker,
  `tsc -b` references, Biome with its GritQL plugin.
- **PF-r9** Shared test support of a module, kernel part, package or app sits in its
  `__tests__/testing/` (`.test-fixture.ts`, `.test-fake.ts`, `.test-layer.ts`), e2e support in
  `testing/e2e`.

**`application/CLAUDE.md`** (28 lines):
- **PF-a1** A module's folders: `domain/` (models, their rule groups, ports in `.port.ts`, and
  `<model>.util.ts` with the branded id and value schemas other models read), `services/`
  (`facade/` for what the entry exports, `<model>/` for the rest), `data/` (its tables' entities
  and repositories), and `queues/` and `adapters/` toward the environment.

**`kernel/CLAUDE.md`** (32 lines):
- **PF-k1** The database is Postgres through `DatabaseClient`; the bucket is S3 through `S3Bucket`
  and the data layer's `FileRepository` (`kernel/data/file/`). A table's entity and repository
  live in the module that writes it.

**`runtime/CLAUDE.md`** (33 lines):
- **PF-rt1** A worker is one queue's Lambda, declared by the `LambdaWorker` template for each
  queue of `AppQueues` (logical id `worker-<queue>`, its queue in `WORKER_QUEUE`).

Already present, no line to add: Application (`application/CLAUDE.md:3`), API contract
(`apps/CLAUDE.md:3-5,25`), Kernel (`kernel/CLAUDE.md:3-8`), Package (`packages/CLAUDE.md:3-5`),
Template and Instance (`runtime/CLAUDE.md:5-6`), Queue (`apps/CLAUDE.md:5`, `kernel/CLAUDE.md:8`).

---

## 4. Terms the basis uses that neither the basis nor the glossary defines

| term | where in the basis | note |
|---|---|---|
| composition root | DS dependencies-point-one-way ("the composition root") | `runtime/CLAUDE.md:3` uses it; neither defines it |
| inbound adapter | RN 1 transport-stays-in-the-handler ("every inbound adapter") | the glossary's Adapter is outbound only |
| actor | RN 2, RN 13, RN 15 (`<Actor>`) | the glossary uses `<Actor>` undefined too (W7 defines it) |
| entry point | DS module-flow-in-its-own-service (a handler), EC unit-closes-over-its-own-dependencies (a process root) | the glossary bans the phrase (Entry `_Avoid_`) |
| seam (replacement point) | DS unit-keeps-one-purpose, TD case-owns-its-environment | the glossary's Seam means another thing (W15) |
| host | EC service-only-for-what-the-context-gives, unit-closes, setting-read-by-who-knows-it; TD disposable-resource | a process's runtime (a Lambda, a server) |
| stage | EC setting-read-by-who-knows-it ("the owner, per stage") | the glossary names "a deployment's stage" only in an `_Avoid_` |
| operator | EC setting-read-by-who-knows-it, error-carries-what-its-readers-read, failed-record-keeps-its-text | the person who runs the system; EC error-carries scopes it by use, not by meaning |
| per-call value with a default | EC service-only-for-what-the-context-gives, setting-read-by-who-knows-it, unit-closes | an Effect `Context.Reference`, said only in today's `services.md` |
| outbox | RN 7 fact-sent-after-its-commit | a known pattern, named and not described |
| command | DS module-flow, sync-call-or-event, ordered-flow, aggregate-has-one-writer; RN 2, 10, 15 | a request to change state, and in RN 10 a message to one recipient |
| client | EC, DS, TD throughout | two senses: an SDK for an outside system, and a consumer of the API ("every shape served to a client", "whether a client may see it") |
| the project's map | DS dependencies-point-one-way ("The order is the project's map") | after the owner's word, a `CLAUDE.md` (PF-r6), not architecture.md |
| wrap | EC error-type-is-exactly-what-it-raises, unit-closes, layers-are-statics-of-their-service | defined only in DS wrap-or-compose-by-who-needs-it, another group (EC's own §5.4) |
| ladder, notch, trunk, ticket folder | WF effort-follows-the-risk, costly-run, merge-on-the-current-trunk, commit-message-shape | house words of the workflow group; the ladder is a project fact per its own Applicability |

---

## 5. Defects of the basis

1. **The glossary still binds through the basis.** RN 17 and RN 18 make "the project's glossary"
   decide names, and basis-RN §4 maps it to `docs/knowledge/glossary.md` (`Q1, Q2`), against the
   owner's word that `docs/knowledge/` binds no agent (`lab.md:202-208`). Fixed by W1, W1b.
2. **"Entry" in three senses:** a module's published file (DS module-publishes-a-small-surface,
   entry-per-kind-of-reader), a handler (EC failures-handled-once-in-a-tail "its entry's tail"; DS
   module-flow "an entry point (a request handler, a message handler)"), a process root (EC
   unit-closes "An entry point provides only what no unit builds"). RN 18 forbids exactly this.
3. **"Store" in two senses:** the Store role (RN 13, RN 15) and the storage backend (TD
   storage-crossed-in-one-place "the store's filter", case-owns-its-environment "a store",
   backend-behaviour; EC not-found "the store answers"). The glossary bans "store" for storage.
4. **"Policy" in two senses:** a model's checks group (TD model-rules-beside-the-model; EC
   pure-code-returns-plain-values "a policy over values") and a plumbing preset (EC
   policy-is-parts-and-a-preset, `Effect.retry(policy)` in effect-generator-form).
5. **"Guard" in three senses:** a write's condition (RN 6), a wrap that checks every operation
   (DS guard-wrap-names-every-operation), an early exit (EC flow-reads-in-run-order,
   effect-module-for-the-shape). WF check-change-seen-failing avoids the word for the glossary's
   sense.
6. **"Seam":** the glossary's sense (the interface a test calls) is retired for "unit" (TD
   rule-tested-once-at-its-lowest-unit), while three rules use "seam" for a replacement point,
   undefined.
7. **"Owner" in three senses:** a person (DS minimal-inside-each-unit, two-rules-pull-apart; WF
   costly-run-on-the-owners-word), the unit that owns records (DS one-owner-per-record), the user
   who owns records (RN 2 "filters by the owner"; TD service-where-is-model-values).
8. **"Contract" in three senses:** a port (DS domain-lives-in-modules "client-free contracts"), an
   API contract (RN 1, DS entry-per-kind-of-reader), a deployed name (RN 11).
9. **One concept, three words:** "coordinator" (DS ordered-flow-has-one-coordinator,
   dependencies-point-one-way, unit-keeps-one-purpose), "orchestrator" and "use case" (RN 3), for
   one flow over modules; the two rules also state one requirement (both bases note it).
10. **"Read model" in two senses:** a query's shape never written (TD stored-record-declared-once,
    storage-crossed-in-one-place, repository-question-is-a-where) and a stored copy "rebuilt from
    its source" (RN 4 record-written-by-its-producer).
11. **"Module" in three senses:** a business module (DS, RN), an Effect module (EC
    effect-module-for-the-shape), a code module (EC library-api-checked "the codebase's own
    modules"; TD library-facts "a module marked unstable").
12. **"Refusal"** for a table's rejection (TD invariant-held-by-the-database, Purpose), the sense
    the glossary keeps for a typed failure the user can reach.
13. **"State" for a stored status** (DS method-applies-its-own-rules, RN 6, RN 8) beside
    `OrderState` as the derived view (TD model-rules-beside-the-model). W9 fixes the definition;
    the three rules would read "status".
14. **A project fact with no reader:** basis-TD §3.9 rehouses "Mock, Fake, leaf, area and library
    seam are this project's glossary terms", but no basis rule uses Fake, leaf or area.
15. **Capacity:** the root `CLAUDE.md` is at 40 of 40 lines and `apps/CLAUDE.md` at 38
    (`wc -l`), so the project facts the glossary hands over do not fit until L5 cuts lines there.

## 6. Questions for the owner

1. **Where the domain words live.** 15 domain entries collide with a library's word or carry a
   synonym an agent would pick (PF-r1 to PF-r5, about 10 lines); the root `CLAUDE.md` is full.
   Options: (a) root, freeing its doc-link lines in L5 (always loaded, so the writer of a handler
   in `apps/` and of a table in `kernel/` see them too); (b) `application/CLAUDE.md` (12 lines
   free, but not loaded under `apps/` or `kernel/`). Recommend (a). Root it is?
2. **The unit a paste copies.** "Module", "entry", "port", "repository" appear in up to 20 rules;
   defining each in every rule repeats one definition many times. Recommend: each term is defined
   once, in the rule whose Subject it is (W3-W17 do that), and a group of rules is what is pasted.
   Define once per group?
3. **The glossary's 62 rule-set entries after the widenings.** Once W3-W17 and the project-fact
   lines land, each of them restates a rule or a `CLAUDE.md` line (one-home-per-fact). Recommend:
   cut them from the glossary, keeping the 27 domain and 4 observability entries as the person's
   account. Cut them?
4. **The event topology** (one queue per event; another module's listener inside that event's
   one handler; a queue per listener is the owner's decision) has no home outside today's
   `handlers.md` (basis-RN §4 H3). Recommend one line in `apps/CLAUDE.md` once L5 frees room.
   Add it there?

## Unverified

- That an implementer and a reviewer given the widened basis and these lines name things alike:
  no run.
- The term-to-rule counts come from a regex over wrapped lines; a phrase broken across two lines
  ("composition root") was found by reading, not by the count.
- Checked: `LlmCall.ask` exists (`kernel/llm/llm-call.ts:92`), so the glossary's "the assistant
  asking the language model" sense of Ask is live.
