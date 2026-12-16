# Portability audit: design rules on roles and naming

Slice: `.claude/rules/design/{handlers,service-roles,use-cases,writes-and-sends,naming,naming-groups,naming-messages,naming-symbols,naming-verbs,name-and-body}.md`,
31 `###` blocks, read whole on branch `docs/rules-cleanup` (2026-12-16).

How a symbol was checked: `git -C /Users/v/lab/app-template grep -n '<symbol>' -- '*.ts' ':!repos'`.
Results that matter here:
- These exist in this tree, so they are **ties**: `Queues.make` (6 hits, `apps/queues/queues.ts:24`
  `AppQueues = Queues.make(`), `MessageQueue.Class` (14), `Transaction` (38), `RowCodec` (48),
  `SchemaErrors` (10), `layerProcess` (9), `pollProcess` (5), `ApiAppLambda` (`runtime/apps/api.app.ts:27`),
  `layerClientFrom*` (19), `ApiRoutesLayer`, `recordChatWrites`, `RunMove`, `ChatAssistantPrompt`, `floci` (86),
  `make app-start` / `make app-deploy`, and every role noun of the role table (each one has a real service:
  `ChatReplier`, `ChatTitleGenerator`, `LlmPriceRefresher`, `IdentityAuthenticator`, `UserLlmUsageCalculator`, `ChatContextBuilder`, …).
- These have 0 hits, so they are **neutral examples**: `buildApiOrder`, `OrderStore`, `UserOrderController`,
  `OrderLabel`, `OrderPolicy`, `OrderShipped`, `OrderPlaced`, `getCurrentWindow`, `ensureInStock`, `condense`.
- Library APIs, a legitimate tie: `jsonCreate`/`jsonUpdate` are Effect's `Model` variants
  (`repos/effect/packages/effect/src/schema/Model.ts:38`), `SetRequired` is `type-fest`, `runProcess` is Alchemy's
  (`repos/alchemy/packages/alchemy/src/Runtime/Bootstrap.ts`).
- `application/use-cases/` does not exist (`ls` → "No such file or directory").

Classes: `portable` · `portable-after-trim` · `stack-pattern` · `project-fact` · `mixed`.
"Why from Purpose alone?" asks whether the Purpose line explains the rule without its links.

## handlers.md — `paths: application/**, apps/**`

Scope of the Subjects: a handler, both api and queue. Handlers live only in `apps/` (api handlers in
`apps/api/<folder>/`, queue handlers in `apps/queues/<module>/`), so the `application/**` path is wider than
the Subjects need. It does load the service-side half of `message-handled-once` (the `Replier`'s duties), which
lives in `application/`.

| rule id | class | ties (kinds and counts) | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| handler-calls-one-thing | portable-after-trim | 2 rule links (L16 error-classes.md, L18 effect/layers.md); 1 sibling vocabulary term (`<Actor><Root>Controller`, L12, defined in service-roles.md); `buildApiOrder` is neutral (0 hits) | yes | **general** for handlers | Cut the two links: the text already says what they point at. "a service its module's entry exports" assumes a modular monolith with module entries: that is the stack's shape, not ours alone |
| message-handled-once | portable-after-trim | 2 doc links (L24 aws.md#queues, L36 decision); sibling vocabulary `<Model>Replier` (L25); Effect API `Effect.catchTags`, `catchCause`, `catchDefect`, `Effect.ignore` | yes for the first half ("no failure or interrupt leaves work started"); "a handling's end is its transport's policy, as a status is the api's" reads whole too | narrows handler-calls-one-thing to **queue handlers**; also prescribes the called service's behaviour (overlaps the `Replier` row of service-roles.md and no-lock-in-the-process) | The idempotency pattern is general (at-least-once delivery, claim by guarded write, side effect after the claim). Its Subject is the handling, but half the Requirement is about the service (`Replier`), so the rule spans two scopes |
| queue-handlers-in-the-worker | mixed | repo path `apps/queues/<module>/` (L40); app symbols `<App>Queues`, `Queues.make(…).handle(…).provide(…)` (L43–45, real: `apps/queues/queues.ts:24`); "the workers run it, a host per queue" (L46, infra fact); decision link (L52); history/governance "A queue per listener is a decision change, the owner's" (L49) | **no**: the Purpose counts the files a new message touches and says "tsc asks for both". That is a fact about our `Queues.make` chain, not the reason for one handler per event | narrows handler-calls-one-thing to queue handlers, and **changes** it (see overrides) | Cut: keep "one handler per event; another module's listener runs inside it, over its own service, ended alone; each is safe to run twice". Move the folder, the `Queues.make` chain, hosts per queue and tsc's check to architecture.md (already at `docs/knowledge/architecture.md:257`) |
| handler-span | stack-pattern (Effect) | 1 rule link (L59 functions.md); Effect API `Effect.fn`, `Effect.fnUntraced` | yes | narrows a general span rule in `effect/functions.md` (outside this slice) to handlers | `<Group>Handler.<endpoint>` presumes the HttpApi group/endpoint shape: Effect's `HttpApi`, so still a stack-pattern |

## service-roles.md — `paths: application/**`

File header L8–9: 2 rule links (naming.md, naming-verbs.md) and 1 decision link. Scope of the Subjects: "a
module's service class and its file" and "the services a handler calls". The path matches modules. But the
rule's Applicability also governs files outside it: a script's `<topic>.service.ts` (`scripts/`) and a package's
or kernel part's `.client` (`packages/`, `kernel/`). Those paths do not load the rule.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| service-named-by-its-role | mixed | 2 rule links (L17 naming-verbs.md, L21 modules.md); 1 glossary term ("the glossary's Guard", L22–23); project vocabulary "kernel part", "package", "script", "setting" (L20–22); app symbol `RowCodec` in the `Store` row (L31); `services/` folder (L22). The table has 12 rows, each one drawn from a real service of this app (role nouns all present, 15–53 hits each) | yes (GRASP, SRP) | **general** for services; role-has-its-verbs is its companion | Cut: the pattern travels. That is the name shape `[<Actor>]<Model>[<Aspect>]<Role>`, never a bare `Service`, the role as the agent noun of the main verb, a closed table that grows by a row. The project facts stay home: the 12 rows as they stand (`Generator` "asks the language model", `Meter`, `Refresher`, `RowCodec`), the Applicability's kernel/script/setting/Guard carve-outs, and the file path form `.service.ts`. Rows like `Store`, `Aggregator`, `Controller`, `Messager` are generic DDD/GRASP and could stay as a starter set |
| one-controller-per-aggregate | portable-after-trim | 1 rule link (L51 naming-verbs.md); sibling role vocabulary (`Store`, `Aggregator`, `Messager`) | yes | narrows service-named-by-its-role to the **`Controller` role**; also narrows handler-calls-one-thing ("before it at most the Controller's `getOne`") | Depends on the sibling vocabulary, which is fine inside the group. The example uses neutral `UserOrderController` |
| creating-check-in-its-creator | portable-after-trim | 1 rule link (L70 writes-and-sends.md, a sibling) | yes | narrows checks-before-writes to a **creating check** (its read runs inside the creating transaction); narrows the role table to `Aggregator`/`Store` callers | Collides with the `Limiter` row without saying so (see overrides) |

## use-cases.md — `paths: application/**, apps/**`

Scope of the Subjects: use cases, which have no folder yet (`application/use-cases/` is absent). The paths are
broad but include where they would live. `sets-in-one-batch-call` names a wider scope (any read or delete of a
set) than the file's topic.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| use-case-is-what-a-handler-calls | portable | none (only "the service its entry exports", a modular-monolith term) | yes | **general** for use cases | Conflicts with queue-handlers-in-the-worker (see overrides) |
| use-case-is-a-service | stack-pattern (Effect) | 1 rule link (L21 effect/layers.md); 1 vendored path `repos/effect/LLMS.md` (L23); 1 decision link (L24–25); app symbol `Transaction` (L20, 38 hits) | yes: the quote carries the reason; the path is only its citation | narrows use-case-is-what-a-handler-calls to **its form** | Trim: cite the Effect docs by URL or by name instead of the vendored path; say "the transaction service" instead of `Transaction` |
| first-use-case-creates-its-folder | project-fact | repo path `application/use-cases/<module>/` (L29); Biome override and "the plugin's rule of a module's entries" (L29–30, our lint setup); 1 doc link (L31 architecture.md#a-use-case); history: "as none runs today" (L28) | **no**: "no empty folder and no guard wait for code" holds only with the project's guard setup | none (a one-time instruction) | Belongs in architecture.md › A use case, which it already links to. The generic kernel, "don't create empty folders or guards before code", is a separate one-liner if wanted |
| use-case-holds-only-its-flow | portable-after-trim | 1 decision link (L44); 1 external URL (L43, a quoted source, legitimate) | yes | narrows use-case-is-what-a-handler-calls to **its content**; restates writes-in-one-transaction's "a transaction is local to one module" for use cases (a duplicate, not an override) | Cut the decision link and keep the quote |
| sets-in-one-batch-call | portable | none | yes | Subject is general (any set read/delete) + use-case output; for the second half it narrows nothing | Two subjects in one block: batch reads of a set (general, fits any service or repository) and "return a model as is" (use-case output, which repeats handler-calls-one-thing's api mapping). Its place in use-cases.md is narrower than its Subject |

## writes-and-sends.md — `paths: application/**, apps/**`

Scope of the Subjects: a flow's checks, writes, sends, in services and use cases. That fits `application/**`.
`apps/**` loads it in handlers, which by handler-calls-one-thing write nothing. `scripts/` also writes (e.g.
`scripts/llm-price`) but does not load it (unverified whether its writes are flows in this sense).

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| checks-before-writes | portable | none | yes | **general** for flow ordering | — |
| writes-in-one-transaction | portable-after-trim | 1 decision link (L25); app symbol `Transaction`'s `run` (L17) | yes | **general** for writes | Trim `Transaction` to "the transaction service's run". The bucket Applicability is generic (object storage) |
| send-after-commit | mixed | 1 decision link (L38); app API `<Message>Queue`'s `send`, "which logs a refusal and fails with it" (L29–31: behaviour of our `MessageQueue`, `docs/knowledge/aws.md:267`); Effect API `Effect.uninterruptible`/`interruptible`; governance "the decision's accepted cost, closed only by an outbox on the owner's word" (L35–36) | **no**: "a delivery finds its record" explains send-after-commit. It does not explain why the window is uninterruptible, why no retry or sweep, or why refusals fail the record only when the user waits | narrows writes-in-one-transaction to **events**; **changes** it (a write after the commit, see overrides) | Cut: send after commit, an uninterruptible commit→send window (Effect), accept the lost send rather than retry or sweep inside this pattern. The project facts are what our queue service's `send` does on refusal and the outbox status. They belong in aws.md / decisions.md |
| no-lock-in-the-process | portable-after-trim | 1 doc link `database.md#guards` (L44) plus "(that section)" (L47); governance "on the owner's word" (L46) | partly: "checks stay pure functions over a plain read" yes; but what "a guard in the write" is comes only from the linked doc | narrows checks-before-writes to **concurrent writers** | **Something is lost on the cut**: the term "guard" (a write whose WHERE re-asserts the read state and dies when no row changes) is defined only in `database.md#guards`. A paste needs that one sentence inlined |

## naming.md — `paths: **/*.ts, **/package.json`

File header L9–10: 3 rule links. Scope of the Subjects: a file's name. `**/*.ts` matches. `**/package.json` has no
rule here that speaks of it.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| file-name-carries-its-role | mixed | 1 doc link (L21 architecture.md › Where things live); the table (L32–53) holds 5 rule links (model-rules, service-roles, modules, entities, naming-symbols), ~17 repo paths (`domain/`, `apps/rest-api/`, `apps/api/`, `services/facade/`, `application/use-cases/`, `kernel/data/`, `runtime/`, `runtime/templates/`, `runtime/apps/`, `runtime/resources/`, `scripts/`, `__tests__/`, `__e2e__/`, `apps/e2e`, …), app symbols (`MessageQueue.Class`, `<Model>Assistant`/`AssistantPrompt`, `SchemaErrors`, `<App>App`, `layerProcess`, `pollProcess`, floci, `make app-start`, `make app-deploy`, drizzle-kit's glob) | partly: "the suffix says what a file holds and may import" yes; "with this app's files of each" is a pointer | **general** for file names | Cut: keep kebab-case, `<name>.<role>.ts`, a closed suffix table that grows by a row, entries and tool files exempt. Move the table's "Where" column and most "Holds" cells to architecture.md, which already lists files by kind. Keep a suffix list with one generic line each |
| file-without-a-role-names-its-owner | portable-after-trim | project folders `domain/`, `queues/` (L27); "kernel part", "sub-entry" (L25–26) | yes | narrows file-name-carries-its-role to **files no suffix fits** (declared: "whose role no row names") | Cut the folder exclusions to "never a layer folder" |

## naming-groups.md — `paths: **/*.ts`

File header L8–9: 2 rule links. Scope of the Subjects: every exported non-service function, "in any folder", and
`**/*.ts` matches.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| exported-function-is-a-static-of-its-group | mixed | 1 rule link (L23 layers.md); folders `apps/`, `runtime/`, `scripts/`, `application/` (L12–13, L26); app symbols `<App>App`, `<App>AppLambda` (real `ApiAppLambda`), `layerClientFrom<Source>` (19 hits) (L17–22); Alchemy template factory (L20–21) | half: "finds every operation of one meaning under one name" yes; "`scripts/` and `runtime/` read as `application/` does" is project | **general** for exported functions | Cut: keep the static-of-a-meaning-group pattern, layer-as-static, a one-flow helper stays unexported, test support stays functions. The Lambda, `<App>App` and Alchemy template exceptions go to architecture.md / aws.md (`AppLambda` is already in both) |
| static-called-by-class-name | portable | none | yes | narrows exported-function-is-a-static-of-its-group to **statics calling statics** | — |

## naming-messages.md — `paths: **/*.ts, **/package.json`

File header L9: 1 rule link. Scope of the Subjects: queue messages, which live in `<module>.events.ts` /
`.queues.ts` and `apps/queues/`. `**/*.ts` is wide but harmless; `package.json` is unrelated.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| event-names | mixed | 1 decision link (L22); repo path `apps/queues` (L17); app API "the app's one chain of queues", `.handle(OrderShippedQueue, …)` (L17–18) | yes | **general** for message names | Cut: `<Object><PastVerb>`, named for the fact, never for the work, listeners named for their work. "Every queue message is an event" is a project decision; keep it as a stated default or move it. The chain entry goes to architecture.md. Conflicts with queue-handlers-in-the-worker (see overrides) |
| deployed-message-keeps-its-wire | portable-after-trim | 1 decision link (L31); governance "ask the owner first, naming the stages" (L27); infra behaviour "the next apply deletes the old one with its dead-letter queue" (L28) | yes | narrows event-names to **renames after deploy** | Trim "the next apply" to "an infrastructure-as-code deploy replaces a renamed queue". The pattern (a renamed wire is a migration, not a refactor) is generic |

## naming-symbols.md — `paths: **/*.ts, **/package.json`

File header L9–11: 5 rule links. Scope of the Subjects: types, constants, statics, test layers in any `.ts`, and
the path matches. `package.json` is unrelated.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| type-names | portable-after-trim | 3 rule links (L18 error-classes, L20 service-roles, L22 use-cases) | thin: "the role in a name says what kind of unit a caller holds" | **general** for type names | Mostly a hub of pointers; it restates service-named-by-its-role and use-case-is-a-service (duplicates) |
| method-argument-types-from-the-model | stack-pattern (Effect `Model` variants `jsonCreate`/`jsonUpdate`; `type-fest` `SetRequired`) | sibling vocabulary `<Actor><Root>Controller` (L34) | yes | narrows type-names to **a domain service's argument types**; its Applicability narrows further to `Controller` (declared) | — |
| constant-names | portable-after-trim | 1 rule link (L45 layers.md); app symbols `<App>RoutesLayer` (real `ApiRoutesLayer`), `<App>AppLambda` (L44–45) | yes | narrows type-names to **constants**; overlaps exported-function-is-a-static-of-its-group on layers | Cut the `<App>…` examples. Layer naming is split between this rule and naming-groups (see overrides) |
| class-fixed-value-is-a-static | stack-pattern (Effect: the `Context.Service` `make` exception, L54–55) | none | yes | narrows constant-names to **a value one class reads** (undeclared but compatible) | Portable apart from the Effect-specific exception |
| test-layer-is-a-layer-test-static | stack-pattern (Effect) | 2 vendored paths (L73–74 `repos/effect/migration/services.md`, `repos/effect/ai-docs/src/09_testing/20_layer-tests.ts`); project conventions `layer<Model>Test`, `record<Entity>Writes` (real `recordChatWrites`) (L67–70) | yes (quotes Effect's own naming) | narrows exported-function-is-a-static-of-its-group / constant-names to **test layers** | Trim: cite Effect's docs by name/URL instead of `repos/` paths. `layer<Model>Test` and recorder shapes are a project convention but generic in form |

## naming-verbs.md — `paths: **/*.ts, **/package.json`

File header L9–10: 2 rule links. Scope of the Subjects: every function's name, and the path matches.
`package.json` is unrelated.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| verb-marks-the-kind-of-work | portable-after-trim | project convention `<Model>Move` (L23, real `RunMove`); Alchemy `runProcess`, Effect `runMain` (L21, library APIs); store/repository/bucket vocabulary from sibling rules; examples neutral (`getCurrentWindow`, `ensureInStock` 0 hits) | yes | **general** for verbs; declares its own override ("a move's verb … wins over this list", L24) | The list gives `create` two meanings (factory, write) and `get` three (store read, payload, derived value). That collides with name-and-body's question 2 (see overrides) |
| role-has-its-verbs | mixed (same cut as service-named-by-its-role) | 2 rule links (L46, L48 service-roles.md) | yes | narrows verb-marks-the-kind-of-work to **services by role** | Its rows mirror the role table row for row. Whatever is cut from the role table is cut here |

## name-and-body.md — `paths: **/*.ts`

File header L9–12: 7 rule links (naming*, composition, comments, rule-conflicts). Scope of the Subjects: every
public name, and the path matches.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| six-questions-head-the-naming-rules | portable-after-trim | 1 decision link (L19); 1 glossary link (L30, "a word of the glossary means only what its entry says") | yes | **head of all naming rules**: the only block in the slice that states a cascade explicitly ("Another rule's line that asks for a name … these refuse is a defect of that line", L16–17) | Trim the glossary link to "the project's glossary". The questions are generic. Q1 bans `handle` and passes "a glossary term that holds one (a handler)", which declares the exception for `<X>Handler.handle` |
| finding-names-the-question | portable | none | yes | narrows six-questions to **review findings** | — |

## Project facts to rehouse

What these rules carry that a portable pattern does not need. "Now in" says where the fact already lives,
checked by `grep` in `docs/knowledge/`.

- Queue handlers live in `apps/queues/<module>/`, given to the app's one `AppQueues = Queues.make(…).handle(…).provide(…)` chain; tsc refuses an unhandled or twice-handled queue; workers run a host per queue (handlers.md#queue-handlers-in-the-worker) — now in `docs/knowledge/architecture.md:257`, `docs/knowledge/aws.md:113,130`.
- Another module's listener runs inside the event's one handler; a queue per listener is a decision change (handlers.md#queue-handlers-in-the-worker) — **found in no doc** (`grep -i listener` in architecture.md, decisions.md, aws.md: no hit). It needs a home in decisions.md (events-as-queue-messages).
- The first use case creates `application/use-cases/<module>/`, its Biome override and the plugin exception; none exists today (use-cases.md#first-use-case-creates-its-folder) — now in `docs/knowledge/architecture.md › A use case`.
- Our queue service's `send` logs a refusal and fails with it (writes-and-sends.md#send-after-commit) — now in `docs/knowledge/aws.md:267`.
- A lost send leaves the record waiting; an outbox only on the owner's word (writes-and-sends.md#send-after-commit) — now in `docs/knowledge/decisions.md` (outbox), `roadmap.md`.
- Which senders fail their record on a refused send ("the work the user waits on"; "the order is never packed") (writes-and-sends.md#send-after-commit) — not found in docs by "refus"; unverified elsewhere.
- What a guard is (writes-and-sends.md#no-lock-in-the-process) — now in `docs/knowledge/database.md#guards`. A portable rule must inline one sentence of it.
- The 12 role rows as this app uses them, `RowCodec` in `Store`, Guard as a glossary term, the carve-outs for kernel parts, scripts and settings (service-roles.md#service-named-by-its-role, naming-verbs.md#role-has-its-verbs) — now in `docs/knowledge/glossary.md:332-333` (role list) and `architecture.md:87` (paths of each role's services).
- The suffix table's Where column and app-specific Holds (`apps/rest-api`, `runtime/…`, `.stack`/`.template`/`.app`/`.resource`, floci, `make app-start`/`app-deploy`, drizzle-kit's glob) (naming.md#file-name-carries-its-role) — now in `docs/knowledge/architecture.md` (Where things live; file suffixes at L326ff).
- `<App>App`, `<App>AppLambda`, `layerClientFrom<Source>`, Alchemy template factories as exceptions to statics (naming-groups.md#exported-function-is-a-static-of-its-group, naming-symbols.md#constant-names) — now in `docs/knowledge/architecture.md`, `aws.md`.
- Every queue message is an event; the handler is entered in `apps/queues`' one chain (naming-messages.md#event-names) — now in `docs/knowledge/decisions.md#events-as-queue-messages`, `architecture.md:257`.
- A deployed queue's rename deletes it and its dead-letter queue on the next apply (naming-messages.md#deployed-message-keeps-its-wire) — now in `docs/knowledge/aws.md` / `decisions.md` (dead-letter; exact sentence not checked).
- `<Model>Move` and `layer<Model>Test` / `record<Entity>Writes` conventions (naming-verbs.md, naming-symbols.md) — `RunMove` and `recordChatWrites` exist in code; their rule homes are `drizzle/model-rules.md` and `testing.md` (not verified line by line).

## Groups and undeclared overrides

A cascade needs one general rule per group and narrower rules that say what they change. In this slice only
`six-questions-head-the-naming-rules` states a precedence. Every other narrowing is implicit.

| group | general | narrower rules (scope) | undeclared override |
|---|---|---|---|
| Handlers | handler-calls-one-thing | message-handled-once (queue handling + its service), queue-handlers-in-the-worker (queue handler location), handler-span (span form), one-controller-per-aggregate (what precedes the call) | **queue-handlers-in-the-worker ↔ handler-calls-one-thing and use-case-is-what-a-handler-calls.** The general rule: a handler "calls one method of a service … or one use case … composes nothing else", and a use case is "an order of two modules' writes". The queue rule: an event's one handler also runs another module's listener over that module's service, each ended in the tail. So a queue handler orders two modules' writes without a use case, and neither rule says this is an exception |
| Handler and message names | event-names | queue-handlers-in-the-worker, naming.md `.handler` row | **event-names ↔ queue-handlers-in-the-worker.** event-names says the handler takes the event's name (`OrderShippedHandler.handle`), "never after a listener or the work one does". queue-handlers-in-the-worker and the `.handler` row allow `<Work>Handler.handle` for "the messages that ask the same work". Neither names the other |
| Service roles | service-named-by-its-role (+ role-has-its-verbs) | one-controller-per-aggregate (`Controller`), creating-check-in-its-creator (creating check: `Aggregator`/`Store` caller) | **creating-check-in-its-creator ↔ the `Limiter` row.** `Limiter` is "picked when another module or several commands refuse work past a quota through it". The creating check says a count that guards creating a model is "never a service of its own". A count of active records that several commands hit fits both. The table's "first yes decides" picks `Limiter`; the narrower rule forbids it without naming the row |
| Use cases | use-case-is-what-a-handler-calls | use-case-is-a-service (form), use-case-holds-only-its-flow (content), sets-in-one-batch-call (batch reads; wider Subject than the file), first-use-case-creates-its-folder (project fact) | none inside the file; the conflict with queue handlers is above. Duplicate, not override: use-case-holds-only-its-flow restates writes-in-one-transaction's module-local transaction |
| Writes and sends | checks-before-writes, writes-in-one-transaction | send-after-commit (events), no-lock-in-the-process (concurrent writers), creating-check-in-its-creator (creation check read inside the transaction), message-handled-once (claim by guarded write before an outside call) | **send-after-commit ↔ writes-in-one-transaction.** The general rule says "the writes of a flow … commit in one transaction". send-after-commit has a sender whose user waits "fail its record" on a refused send. That is a write after the commit, in a second transaction, and neither rule says this write is the exception |
| File names | file-name-carries-its-role | file-without-a-role-names-its-owner (declared) | none |
| Function groups and symbol names | six-questions-head-the-naming-rules (head); type-names and exported-function-is-a-static-of-its-group below it | constant-names, class-fixed-value-is-a-static, test-layer-is-a-layer-test-static, method-argument-types-from-the-model, static-called-by-class-name | **constant-names ↔ exported-function-is-a-static-of-its-group, partly declared.** The groups rule: "a layer is a static on the class it provides"; its exception keeps "a layer for a port declared elsewhere" a constant. constant-names: a `Layer` constant is `<Service><Variant>` "for one service declared elsewhere", which is wider than a port. Both point at `effect/layers.md` but not at each other |
| Verbs | verb-marks-the-kind-of-work | role-has-its-verbs (services by role); the move's verb (declared to win) | **verb-marks-the-kind-of-work ↔ six-questions Q2.** Q2 says "one word per concept, one concept per word" and calls a rule line that disagrees "a defect of that line". The verb list gives `create` two meanings (a factory that assembles dependencies; a write of a new record) and `get` three (a store read, a bucket payload, a derived value). By the head rule's own words, these lines are defects or need a declared exception |

`paths:` frontmatter against Subjects, in short. `service-roles.md` (`application/**`) misses `scripts/`,
`packages/` and `kernel/`, which its Applicability governs. `handlers.md` and `writes-and-sends.md` add
`apps/**` or `application/**` beyond their Subjects. `naming.md`, `naming-messages.md`, `naming-symbols.md` and
`naming-verbs.md` list `**/package.json`, but no block in them speaks of it.

## Counts

31 blocks: portable 5 · portable-after-trim 13 · stack-pattern 5 · project-fact 1 · mixed 7.
Ties inside blocks: 20 links to other rule files (another 22 in file headers), 14 links into `docs/knowledge/`
(plus 1 external URL), about 27 repository paths, about 26 symbols of this app, 5 history or governance phrases
("as none runs today", "on the owner's word" ×2, "a decision change, the owner's", "ask the owner first"),
3 `repos/` paths.
Purpose explains the rule alone: yes 25, partly 3 (file-name-carries-its-role, no-lock-in-the-process,
exported-function-is-a-static-of-its-group), no 3 (queue-handlers-in-the-worker,
first-use-case-creates-its-folder, send-after-commit).
