# DDD structure

Flow: lab · Base: ab3ce199fc (`feat/spend-limits`, whose L5 waits for this lab)

## Intent

The owner, quoted:

- "Split application and apps by
  https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#types-of-subdomains
  … core is top level and could use subdomian and common, but not otherwise."
- "Read meanings of these services and add suffex, like Chat is more live store … Reade them as
  SOLID/GRASP and give them name."; "no, we could remove facade naming, just service and put them
  directly on top level services without put inside subfolder of services"
- "Store занято. Lets change it." → yes; UserChat, UserMessage, UserRun joined → "ok, lets it be
  for now"; http-api in `apps/api/http-api` → "ok, lets it be for now"; identity → "generic".
- "we should care to update our design/architectrue rules to reflect these changes and
  principles, so agent will care audit apply automatically"
- "do current change of design/architecture and then l5"
- "And add reorganise api in away how application modules do, think how join http-api with api
  in DDD way with high cohesion and low coupuling."

No-gos: no behaviour change (the wire, the stores' rows and the queues' messages stay as they
are); `apps/` is not split by tier; history in `docs/tickets/` is not rewritten.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The word Store freed: the glossary's Postgres-or-bucket meaning becomes Database and Bucket · visible: `git grep -wi store -- docs/knowledge .claude` names only the new meaning | minimal | build | done |
| L2 | The api by module: each module's contract group, wire shapes, handler and mapper in one folder `apps/api/<module>/`, the contract held free of handlers by a guard · visible: `make api-snapshot` writes the same `openapi.json` | minimal | build | done |
| L3 | Services named by their role (`<Model>Store`, `ChatAggregator`, …), the word facade gone, the rules that name a new unit (`service-roles.md`) · visible: `make check`; `git grep -E 'class \w+(Service\|Facade) '` in application finds none | minimal | build | done |
| L4 | `UserChatController`: the owner's reads and acts on the chat aggregate, one service in place of three · visible: `make check` | minimal | build | done |
| L5 | A fixed value one class reads is its `static readonly` · visible: `make check` | minimal | build | done |
| L6 | Modules under `core/`, `supporting/` and `generic/` by subdomain type; a module takes another only through its entries · visible: a probe import past chat's entry from `generic/` is refused | minimal | build | done |
| L7 | usage's open services in `services/facade/`, the rest in per-model folders; the limit beside its limiter · visible: `ls application/supporting/usage/services` lists only folders | minimal | build | done |
| L8 | chat's open services in `services/facade/`, the rest and `domain/` in per-model folders; `ChatContextTokensLimit` with the unit whose intent it shares; every entry is its folder's `index.ts` · visible: `ls application/*/*/services` lists only folders | minimal | build | done |
| L9 | `apps/rest-api` holds the HTTP contract and `apps/queues` the app's queues, the two exceptions to apps importing each other · visible: `make api-snapshot` leaves `openapi.json` and the web's client unchanged | minimal | build | done |

Each step carries the rules, decisions and guards it changes, drafted in the session's
`structure-rules-draft.md` and moved into its step's Shape.

## L1 — The word Store freed

### Output

"store" names no backend in a rule, a decision, a knowledge doc, a Biome message, a code comment
or a test double: Postgres is the Database (where every table's records live), S3's bucket the
Bucket, and Store is a module's service over one model's records (the glossary's Store and
Domain service point at each other; the classes keep `<Model>Service` until L3 renames them).
Visible: `git grep -nwiE 'stores?' -- docs/knowledge .claude .misc` lists only the verb,
Alchemy's state store, SSM Parameter Store and the new meaning.

## L2 — The api by module

### Output

The api is laid out by folder: `apps/api/<folder>/` holds a module's contract group, wire shapes,
middleware, handler and mapper (`chat`, `identity`), `health/` and `request/` the two folders of
no module, `api.http.ts` the root HttpApi. The contract imports only `effect`, the modules' model
entries and its own files; a folder imports its own files, `#api/api.http` and identity's
middleware, and of `application/` only its own module, any module's model entry only in a contract
file. The owner: "And add reorganise api in away how application modules do, think how join
http-api with api in DDD way with high cohesion and low coupuling." Visible: `make api-snapshot`
leaves `apps/api/openapi.json` and `apps/web/shared/api.generated.ts` unchanged.

## L3 — Services named by their role

### Output

Services are named by their role: `<Model>Store` for a model's records, `ChatAggregator`,
`ChatAskDispatcher`, `ChatContextBuilder`, `ChatReplier`, `ChatTitleGenerator`,
`LlmUsagePeriodCalculator`, `LlmPriceRefresher`, `UserLlmUsageLimiter`, `IdentityAuthenticator`;
file = class in kebab + `.service.ts`. `.claude/rules/design/service-roles.md` names a new service
by its role table, first yes decides; a new role is a row there and its verbs in `naming-verbs.md`.
The three `User*Facade` keep their name until L4. Visible:
`git grep -nP 'class \w+(Service|Facade) ' -- application` finds only those three;
`make api-snapshot` leaves `openapi.json` unchanged.

## L4 — UserChatController

### Output

The owner's reads and acts on a chat are one service, `UserChatController` (`create`, `list`,
`getOne`, `rename`, `delete`, `ask`, `retry`, `getMessages`, `getMessage`, `getRun`), in place of
three `User*Facade`. Each read checks the owner: a child's read by its own `userId`, a chat's
absence first where it must fail as not found. Its where types are `Pick`s of the models, never of
a store's where. `service-roles.md › one-controller-per-aggregate` names the next controller. The
word facade is gone from the rules and the entry guard, which now refuses any `services/` file
but the entry's services and settings, whatever its suffix. Service tests in `application/` have
one `describe` per method. Visible: `make check`; `git grep -nP 'class \w+(Service|Facade) ' --
application` finds none; `make api-snapshot` leaves `openapi.json` unchanged.

## L5 — A class's fixed values as its statics

### Output

A fixed value one class of its file alone reads is that class's `static readonly` in `camelCase`,
read as `<Class>.<name>`: `ChatContextPolicy.cutShare`, `ChatContextTokenizer.keepShare`,
`.summaryLead`, `MessageText.openingLength`, `QueuePoll.batchesInFlight`, `.visibilitySeconds`,
`.rehideEvery`, `.receiveRetry`, `WorktreeSetup.mainPortBase`, `.portStep`,
`WorktreeState.flociImage`. A value read by a module function, two classes, another file or a
`Context.Service`'s `make` stays a module `const`, as do lists and lookup tables; a test is no
reader. `naming-symbols.md › class-fixed-value-is-a-static` holds the rule repo-wide. Visible:
`make check`.

## L6 — Modules by subdomain type

### Output

Modules sit in `application/core/chat`, `application/supporting/usage` and
`application/generic/{user,identity}`; the folder is the module's subdomain type, picked by the
guide's lenses (`modules.md › module-sits-in-its-subdomain-type`, `architecture.md › Add a
module`). The type sets the folder, the modelling depth and, after L6.6, the stable direction as a
review alert (`module-imports.md › depend-toward-stability`), never a lint ban. A module
takes another only through its entry, its `/model`, or `/testing` in tests; no cycles
(`noImportCycles`, review for `import type`). The per-module dependency list is rejected
(`decisions.md › Module contracts`). Visible: `make check`; a probe import of
`@app-template/application/chat/services/x` from `generic/user` is refused, of `…/chat/model`
passes.

## L7 — usage's layers by facade and model

### Output

usage's `services/` holds only folders: `facade/`, what the entry exports (a service and its
setting of one intent share a folder named for the service: `facade/user-llm-usage-limiter/`), and
a folder per model for the rest; `domain/`'s root holds what `model.ts` exports, the rest in model
folders; tests mirror. A setting sits with the unit whose intent it shares, never in `domain/`.
Every key in `application/` names its file's folder from the repository root.
`UserLlmUsageAllowance` → `UserLlmUsageLimit`, `ensureBelowAllowance` → `ensureBelowLimit`
(glossary: Limit; Facade is the folder). The entry guard admits `#*/services/facade/**`. Rules:
`modules.md › layer-folders-by-entry-and-model`; `decisions.md › Layers by model folder`. Visible:
`make check`; `ls application/supporting/usage/services` lists only folders.

## L8 — chat, user and identity by facade and model; entries by folder

### Output

Every module's `services/` holds only folders: `facade/`, what the entry exports; a folder per
model; inside one a folder of one intent (`services/chat/chat-context-builder/` with
`ChatContextTokensLimit`). Every entry is its folder's `index.ts`: `@…/<module>` the facade's
services only, `@…/<module>/domain` the models (was `/model`), `@…/<module>/queues`,
`@…/<module>/testing`. The model entry exports only `domain/`'s root (banned by folder,
`#*/domain/*/**`); the entry guard admits `#*/services/facade/**`, no path by path. A setting has
one definition: a `Context.Service` with `layerFromConfig`, or a `Context.Reference` with a
default. Visible: `make check`; `ls application/*/*/services` lists only folders.

## L9 — apps/rest-api, apps/queues, apps/workers

### Output

`apps/rest-api` holds the HTTP contract (`api.http.ts`, a group per module folder, its wire
shapes, middlewares, `openapi.json`); `apps/api` its handlers and host. `apps/queues` holds
`AppQueues`, one chain: `Queues.make(…)`, a `.handle(…)` per queue, its handlers in
`apps/queues/<module>/`, `.provide(…)` of the services they read; and `AppQueueUrls`
(`layerFromConfig` over `QUEUE_URLS`, `layerTest`). `apps/worker` is `apps/workers`, the host
alone: `WorkersApp.pollProcess(handled)`, run as `AppQueues.map(…)`; the stack builds a
`LambdaWorker(handled, props)` per queue, ids `worker-<queue>` and `WORKER_QUEUE` unchanged; the
stack and the api read the list as `AppQueues.queues`. A queue left without a handler, or handled
twice, fails typecheck. `rest-api` and `queues` import no app; `make typecheck` refuses the clock
and its kin in both. Visible: `make check`; `make api-snapshot` leaves
`apps/rest-api/openapi.json` and the web's client unchanged. Six rounds, 98 files, +1145/−1003,
past rail 5's limit as the owner's decisions grew it round by round.

## Knowledge

Settled by the owner on 2026-12-15:

- Tiers by the guide's subdomain types: `application/core/chat`; `application/supporting/usage`
  (our own spend rules, needed but not why users come; owner "OK", 2026-12-15);
  `application/generic/{user,identity}`. The type sets the folder and the modelling depth, and no
  lint ban on direction (owner: "maybe even core could be, but we should care about cyclic imports"):
  a module takes another only through its "facade", its entry, `/model` or `/testing`, with no
  cycle; an edge against stability (generic ← supporting ← core) is a critical review finding,
  kept only with a decision (owner: "this is "unstable" critical alret if high level depends on
  low level"); the
  per-module dependency list goes ("remove these restrictions"). Import specifiers carry no
  subdomain type (`@app-template/application/chat`).
- Architecture rules live in `.claude/rules`, held by review; no new architecture guard in Biome
  (owner: "rules should leave in rules, not biome about achitecture").
- Store: a module's service over one model's records. The place records live outside the process
  is the Database (Postgres) or the Bucket (S3).
- Names, class = file in PascalCase, `<kebab>.service.ts`: `<Model>Store` for each model's records;
  `ChatAggregator`, `ChatAskDispatcher`, `ChatContextBuilder`, `ChatReplier`, `ChatTitleGenerator`,
  `LlmUsagePeriodCalculator`, `LlmPriceRefresher`, `UserLlmUsageLimiter`, `IdentityAuthenticator`;
  `UserLlmUsageMeter` unchanged. The word facade goes; `index.ts` stays the module's entry.
- `UserChatController`: the owner's reads and acts on the chat aggregate, one service in place of
  three. A controller's where types are `Pick`s of the models, never of a store's where (owner,
  2026-12-15: deriving them "will depend on low level … or even expose more then we require").
- Tests: one `describe` per method, as `test-file-reads-top-down` asks (owner chose rewriting the
  tests over changing the rule, 2026-12-15).
- `services/facade/` holds what the entry exports ("in services create folder facade and put
  "high" level services into it"); the rest sits in a folder named for the longest model its name
  starts with; `domain/`'s root holds what `model.ts` exports, the rest likewise; tests mirror.
- A setting sits with the unit whose intent it shares ("no read but has cohesion with it"), in a
  folder named for that unit (`facade/user-llm-usage-limiter/`), never in `domain/`, which stays pure.
- The user's limit is `UserLlmUsageLimit` (glossary: Limit; allowance avoided); Facade is the
  folder of a module's open contract, never a role or a class suffix.
- A service's key names its file's folder from the repository root, subdomain type included.
- Every entry is its folder's `index.ts`, the specifier naming the folder: the services entry
  exports the facade alone, the models come from `/domain` ("export it via ./chat/domain/index.ts
  -> @...chat/domain"; "same for queues and testing").
- The HTTP contract goes to `apps/rest-api` and the app's queues to `apps/queues` ("put contract
  into rest-api"), the two exceptions to apps never importing each other ("Allow exeption for
  these").
- (L2; L9 moved the contract to `apps/rest-api`.) The API contract moves into `apps/api`, each group beside its handler; the web keeps its client
  generated from `openapi.json`. The tree: `apps/api/{api.http.ts, api.layer.ts, api.main.ts}`;
  `apps/api/<module>/` holds `<module>.http.ts`, `<module>-api.model.ts`, `<module>.handler.ts`,
  `<module>.mapper.ts` and, for a middleware, `<module>.middleware.ts` with
  `<module>-middleware.layer.ts`; `apps/api/request/` holds the api-wide `SchemaErrors`. Guards:
  a contract file imports only `effect` and the modules' model entries; a module's folder imports
  its own application module, the root `api.http.ts` and identity's middleware (the caller), and
  no other folder.

- Roles are held by review, not a lint of the class name (the owner: "Skip it"). A new role is a
  row of `service-roles.md` and its verb in `naming-verbs.md`, added in the unit's own commit.
- A check that guards creating a model sits in the one unit that creates it, inside the creating
  transaction (the chat's active Runs in `ChatAggregator`).
- `UserLlmUsageFacade` → `UserLlmUsageLimiter`; Guard is not a role name, as the glossary's Guard is
  a check by configuration.
- A fixed value one class of its file reads is that class's `static readonly` in `camelCase`
  (`ChatContextPolicy.cutShare`), as Effect and our statics write it; any other stays a module
  `const`; lists and lookup tables unchanged.
- `AppQueues` is one chain, the queues with their handlers and the services those read ("it
  should be sinlge module … with chain we don't need AppQueueHandlers, just AppQueues"); the list
  alone is `AppQueues.queues` ("expose method to get only queues without handlers"). Its cost,
  accepted: the stack's import loads the handlers, 0.15–0.17 s → 0.24–0.26 s in `runtime/`, as
  `decisions.md` records it.
- A queue's handlers live in `apps/queues/<module>/`, never in the workers ("They should be inside
  apps/queueus"); the workers are the host alone, `main` mirroring the stack:
  `AppQueues.map((handled) => WorkersApp.pollProcess(handled))`.
- The queues' URLs are a setting, `AppQueueUrls` with `layerFromConfig` ("solve it with
  service,config").
- The app is `workers`; a Worker is one queue's Lambda (glossary). Lambda ids stay `worker-<queue>`.

## Later

- `.claude/CLAUDE.md:9` is 105 characters; wrapping it puts the file past its 40-line limit — L1 — dropped (owner, 2026-12-16: "shape better then size")
- The worker's queue handlers by the same module shape as the api — apps/worker/queues/ — done in L9
- A rule id that names a repository a G9 guard would hold: a repository import only in
  `*-store.service.ts` (proposed, not asked) — structure-rules-draft G9 — roadmap
- The scripts' `ProgramService`, `StageService`, `WorktreeService` under the same naming rule — scripts/ — roadmap
- Argument types keep the old word order: `AggregateChatWhere`, `AggregateChatComplete`
  (`application/core/chat/services/chat/chat-aggregator.service.ts:24,27`), `ContextChatWhere`
  (`chat/chat-context-builder/chat-context-builder.service.ts:18`), `ReplyChatWhere`
  (`facade/chat-replier.service.ts:18`), `TitleChatWhere` (`facade/chat-title-generator.service.ts:14`),
  the last two exported from `application/core/chat/index.ts:2,5`; rename as `<Model><Method>` per `naming-symbols.md` — L3 — roadmap
- `ChatPolicy.ensureNoActiveRun` checks a chat read before the transaction
  (`application/core/chat/services/chat/chat-aggregator.service.ts:77`), and `retry` opens none; spend-limits
  L5 moves the check inside — L3 — spend-limits L5
- `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:37` holds span
  `'UserLlmUsageMeter.billTo'` in a variable named `record` (`variable-named-after-the-span`),
  older than L3 — L3 — roadmap
- 18 test files outside `application/` (`apps/`, `kernel/`, `packages/`, `scripts/`) hold their
  cases under one `describe`, not one per method (`test-file-reads-top-down`) — L4 — roadmap
- 33 test files in `application/` have no shared `<flow>` effect `test-file-reads-top-down` asks
  for (five have one: `chat-assistant.llm`, `chat-ask-dispatcher`, `chat-replier`,
  `user-llm-usage-limit`, `user-llm-usage-meter`) — L4 — roadmap
- Move Biome's architecture guards (17 `noRestrictedImports` overrides in
  `.misc/lint/biome.base.json`, `.misc/lint/biome-imports.grit`) into `.claude/rules` and switch
  to Bun's linter and formatter; reverses `decisions.md › Guards are configuration` — L6 — roadmap, the `bun-lint` ticket
- A module folder outside `core/`, `supporting/`, `generic/` (`application/billing/`) gets none
  of the layer bans, as the overrides match `application/*/*/`; the owner keeps it out of Biome — L6 — roadmap, with the guards
- An import past a module's entry through a file with a dot in its name
  (`…/user/domain/user.util`) is not refused by `.misc/lint/biome-imports.grit:137`,
  whose regex has no `.`; `tsc` refuses it, as `package.json` exports no such path; older than
  this lab — L6 — roadmap, with the guards
- "Model entry" still names `/domain` in some 55 lines (`git grep -c 'model entry'` outside
  `repos/`, `docs/tickets/`); rename to "domain entry" — L8 — roadmap
- A module's `queues/index.ts` and a barrel inside `services/facade/` have no guard of their own:
  either may re-export a service or the data layer (Hunt's probe, `.misc/lint/biome.base.json:718`,
  `:152`); held by review, for the move of guards to rules — L8 — roadmap, with the guards
- `docs/knowledge/roadmap.md:364,921` name `apps/api/layer.ts` and `apps/workers/layer.ts`, which
  do not exist — L9 — roadmap
- The README's diagrams (`.misc/readme/architecture.svg:40`, `.misc/readme/build.py:397`) show
  no `rest-api` nor `queues` — L9 — roadmap
- The ban on importing another app (`.misc/lint/biome-imports.grit:61`) does not cover
  `apps/e2e` — L9 — roadmap, with the guards
- `LambdaWorker(handled, props)` fits neither form of the `.template` row of `naming.md` — L9 — roadmap
- The narrow types `WorkersHandled` and `LambdaWorkerHandled` could be named by their work
  (`PolledQueue`, `ConsumedQueue`) — L9 — roadmap
- No guard holds which module entries `apps/queues` imports; held by review — L9 — roadmap, with the guards
- `apps/CLAUDE.md`'s opening lists workspaces `ls` already shows — L9 — dropped (owner, 2026-12-16)
- Two facts in the bodies of L9.2 and L9.3 name no command that showed them
  (`body-says-what-and-why`); pushed, fixed forward only if the owner asks — L9 — dropped (owner, 2026-12-16): pushed
- `MessageManyWhere` is a second where of one store
  (`application/core/chat/services/message/message-store.service.ts:16`) — review all — roadmap
- `module-entries.md`'s exception for an exported `<Model>Store` names a supporting module only;
  `application/generic/user/index.ts:3` exports `UserStore` — review all — roadmap
- Six chat tests keep cases at file level, outside a method's `describe`
  (`user-chat-controller.service.test.ts:63,139`, …) — review all — roadmap
- Tests pass partial calls as callbacks (`packages/aws/queue/__tests__/queues.test.ts:173`) —
  review all — roadmap
- Test services' keys leave out `__tests__` (`packages/aws/queue/__tests__/queues.test.ts:60,65`)
  — review all — roadmap
- `apps/workers/workers.layer.ts:22,29` say "the workers' handlers" — L0.4 — roadmap
- Seven pushed commits hold body lines past 72 characters — review all — dropped (owner,
  2026-12-16: "shape better then size")

## Lessons

- Docs lagged behind a move: L9.5 moved the queue handlers and six sentences kept the old holder,
  found only by `review all`. Applied in L0.5: the implementer's Leftovers line searches the old
  holder of each moved unit.
- A check on commit bodies' width was proposed and refused (owner: "don't care about it";
  "shape better then size").
