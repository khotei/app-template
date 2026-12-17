# Project lines: the facts the rule set names as "the project's instructions"

Lab `rules-cleanup`, L1 final cross-check, 2026-12-17. One list, grouped by the `CLAUDE.md` each
line goes into, merged from `project-lines-structure.md`, `project-lines-roles-naming.md`,
`project-lines-effect-typescript.md`, `project-lines-tests.md`,
`project-lines-data-deploy-always.md`, `claude-md-lines.md` and `allocation.md` §3.2. Each line
appears once. Ids are §3.2's; a line with no id there is named "new". The rules each line serves
are in brackets.

Status: **drafted** (§3.2's text stands), **changed** (a per-file pass rewrote it; the text here is
the changed one), **new** (no §3.2 line held it), **kept** (today's file already holds it).
"After the alignment" marks a name the alignment list renames.

## `.claude/CLAUDE.md` (root)

- **C1** (drafted) [dependencies-point-one-way] "Folders, outer to inner: `apps/` and `runtime/` →
  `application/` (modules in `core|supporting|generic/`, use cases above them) → `kernel/` →
  `packages/`. A part imports only parts at or inward of its place; each folder's `CLAUDE.md`
  gives its own row."
- **C2** (changed) [dependencies-point-one-way: a library's place] "Alchemy is imported only in
  `runtime/`, and in `kernel/` and `packages/` by a file's subpath
  (`@alchemy.run/<pkg>/<Service>/<File>`) inside a static of a client's or a queue list's class, a
  resource, and the type that describes it, as that static's argument."
- **C3** (drafted) [module-publishes-a-small-surface] "From outside, a module, the use cases, a
  kernel part or a package is reached as `@app-template/<folder>` and its `/domain`, `/queues`,
  `/testing`, `/testing/e2e`; from inside, by `#<part>/…`, the kernel's by `#kernel/<part>/…`, test
  support by `#testing/<part>/…`."
- **C4** (drafted) [name-carries-its-role: the suffix list] "File suffixes, a closed list: `.model`
  `.util` `.port` `.service` `.use-case` `.events` `.queues` `.llm` `.table` `.entity`
  `.repository` `.client` `.http` `.middleware` `.mapper` `.handler` `.stack` `.template` `.app`
  `.resource` `.layer` `.command` `.test` `.e2e` `.test-fixture` `.test-util` `.test-fake`
  `.test-layer` `.test-setup`; entries keep `index.ts`, `main.ts`, `<app>.layer.ts`,
  `<app>.main.ts`."
- **C5** (drafted) [one-concept-one-form, name-and-body-say-one-thing: the words the project
  defines] three lines:
  - "A Run is the work of answering one user message (`runs`), never a job or task; Effect's
    `run*` and `Transaction`'s `run` never take a Run as object. Its status is `queued` or
    `generating` (active, one per chat), `done` or `failed`; a chat's state is derived, never
    stored." (`Transaction` is `DbTransaction` after the alignment.)
  - "A message is what the user or the assistant says in a chat; a queue message, a provider's
    message and an error's `message` keep their qualifier. The user asks, the assistant replies
    (never a response); a failed Run is retried by a new Run, a repeated call is `Effect.retry`."
  - "Context is what a reply sends the language model; Effect's `Context` keeps its name. A user
    is an anonymous browser recognised by its user secret, never an account or a session. A usage
    is one billed request; a usage recorder is no test recorder; a model is a domain model, the
    language model is `LanguageModel` or `llm…`."
- **C6** (drafted) [library-facts-from-the-pinned-version: the readable copy] "Pinned sources:
  Effect `repos/effect` (start at `LLMS.md`; a v3 name in `migration/v3-to-v4.md`), Drizzle
  `repos/drizzle` (its skill `drizzle-kit/skills/drizzle/SKILL.md`), Alchemy `repos/alchemy`;
  another package in `<workspace>/node_modules/<pkg>`."
- **C7** (changed: extended) [files-sit-with-what-changes-with-them: the test folder;
  test-support-lives-with-its-users: the shared place; case-owns-its-environment: whether the
  runner is concurrent] "Unit tests sit in a part's `__tests__/` mirroring its source, e2e in
  `__e2e__/` (a module's at `__e2e__/data/`), flows through the api in `apps/e2e`; shared test
  support in the part's `__tests__/testing/`, e2e support in `testing/e2e`, searched there before
  a helper, double or fixture is written. Vitest runs a file's cases concurrently; a suite whose
  cases must share one resource opts out with `describe(name, { concurrent: false }, …)`."
- **C8** (changed) [test-support-lives-with-its-users: what a file declares for its own cases;
  case-reads-whole] "A test file: imports, its constants and fixture variants, its doubles, then
  one `<flow>` function per operation of the unit under test that builds or runs it over a case's
  doubles, then `describe('<Unit>')` with a `describe('<method>')` each; a static group's test is
  `describe('<Group>.<fn>')`."
- **C9** (drafted) [check-change-seen-failing: the checks that refuse; claim-only-what-was-seen:
  the project's checks] "The checks that refuse code here: `package.json` `exports`, Bun's
  isolated linker, `tsc -b` references, Biome with its GritQL plugin in `.misc/lint/`."
- **C10** (changed) [service-key-is-unique-by-its-path: the package scope] "The package scope of a
  service's or a context reference's key is `@app-template`."
- **C11** (changed by the cross-check: its pin added) [backend-behaviour-proven-on-the-backend:
  the emulator; library-facts-from-the-pinned-version: a tool kept only as an image, at the tag
  the project pins] "The AWS emulator is floci, one `alchemy-floci` per machine; e2e runs only
  through `make test-e2e`, one run per tree. Its image and tag are Alchemy's pin,
  `DEFAULT_FLOCI_IMAGE` in `repos/alchemy/packages/aws/src/Local/Floci.ts`; floci is not vendored,
  so its behaviour is read in `alchemy-run/floci` at that tag." (the pin:
  `repos/alchemy/packages/aws/src/Local/Floci.ts:49`, `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`;
  the reading place: today's `.claude/rules/alchemy/alchemy.md › emulator-read-at-its-tag`)
- **new** [comment-says-why: the one searchable marker] "A workaround's marker is
  `WORKAROUND(<owner>/<repo>#<number>):`, several references comma-separated, or
  `WORKAROUND(no issue):`; `git grep -n \"WORKAROUND(\"` lists them all."
- **new** [effect-module-for-the-shape: the utility-type library] "After Effect's `Types`, the
  utility-type library is `type-fest`."

## `application/CLAUDE.md`

- **A1** (changed: its last sentence) [files-sit-with-what-changes-with-them: folder names;
  dependencies-point-one-way: a module's layers and the edges its folders name;
  module-publishes-a-small-surface: the entries] "A module `application/<type>/<module>/`:
  `domain/<model>/` (`.model` with its errors, `.util` with its id and value schemas, rule groups
  `<model>-<kind>.ts`, ports `.port.ts`; `domain/index.ts` its model entry), `services/facade/`
  (what `index.ts`, its entry, exports) and `services/<model>/`, `data/` (entities and
  repositories of the tables it writes), `queues/` (`<module>.events.ts`, `.queues.ts`; entry
  `/queues`), `adapters/` (all I/O); `__tests__/` mirrors it (`/testing`). Only an entry is an
  `index.ts`. Inside: `domain/` ← `adapters/`, `queues/` ← `services/`; only a role service a
  process provides an adapter or a queue for imports it, each by an override of its own file."
- **A2** (drafted) [depend-toward-stability] "Subdomain types: core `chat`; supporting `usage`;
  generic `user`, `identity`. The specifier `@app-template/application/<module>` names no type; the
  manifest's `exports` and `imports` map it."
- **A3** (drafted) [dependencies-point-one-way: what the domain imports] "`domain/` imports
  `effect`, another module's model entry, `@app-template/packages/schema` and `type-fest` for
  types, nothing else; never the kernel: a value its table declares, the model declares again."
- **A4** (changed: replaced) [name-carries-its-role: the project's roles after the rule's four]
  "Service roles after `Controller`, `Aggregator`, `Store` and `Repository`, first yes wins:
  `Messager`, it accepts a command and orders its checks, its record and its send on a queue (the
  command's verb: `ask`, `retry`); `Replier`, it runs the work a delivered message asks for and
  ends that work's record (`reply`); `Generator`, it asks the language model for one output and
  stores it on a record (the output as a verb); `Refresher`, it syncs its records from an outside
  source (`refresh`); `Limiter`, another module or several services refuse work past a quota
  through it, writing nothing (`ensureBelow<Quota>`); `Meter`, it records the usage of the client
  calls made through it (`<verb>To(<payer>)`, `billTo`); `Authenticator`, it recognises a caller
  by a credential (`authenticate`, the verb of a credential's first use); `Calculator`, it derives
  a number, a sum or a window from records, writing nothing (`get<Value>`); `Builder`, it
  assembles another unit's input from records, writing nothing (`get<Value>`, or the verb of what
  it derives). Exemplars: `UserChatController`, `ChatAggregator`, `ChatStore`, `ChatMessager`,
  `ChatReplier`, `ChatTitleGenerator`, `LlmPriceRefresher`, `UserLlmUsageLimiter`,
  `UserLlmUsageMeter`, `IdentityAuthenticator`, `UserLlmUsageCalculator`, `ChatContextBuilder`. No
  role: a setting in `services/`, a package's or kernel part's `.client`, a script's
  `<topic>.service.ts`."
- **A5** (drafted) [business-rule-is-pure: the groups by kind; status-move-is-a-checked-transition:
  the refused move and the write] "Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`),
  `<Model>Move`, `<Model>State`, `<Model><Value>` (`build`). A refused move is
  `<Model>StatusInvalidError { id, from, to }`, a defect. A move is written
  `<Model>Store.update(<record>, yield* <Model>Move.<move>(<record>, …))`: the store conditions the
  write on the status of the record the caller read."
- **A6** (drafted) [one-owner-per-record, one-unit-per-actor-and-aggregate,
  argument-shapes-derive-from-the-model: which aggregates and writers exist] "Aggregates and their
  one writer: chat's `Chat` with `Message` and `Run` by `ChatAggregator` (the chat's own fields by
  `ChatStore`); user's `User` with its credential by `UserStore.create`; usage appends each row
  alone."
- **A7** (drafted; rename noted) [flow-commits-whole-or-writes-nothing, write-opens-no-transaction:
  the one way to open a transaction] "A transaction opens only through `Transaction.run`
  (`packages/db`), piped on the writes or as the `Effect.fn`'s last argument; a `run` inside a
  `run` is a savepoint of the outer one." (`DbTransaction` after the alignment.)
- **A8** (drafted; rename noted) [storage-crossed-in-one-place: the row's crossing] "A service
  codes rows only through `RowCodec` (`packages/schema`: `decodeOne`, `decodeMany`, `makeInsert`,
  `makeUpdate`, which renews `updatedAt`); `SchemaCodec` is never called at a service."
  (`SchemaRowCodec` after the alignment.)
- **A9** (drafted) [fact-sent-after-its-commit: whether an outbox exists; message-names-the-fact:
  whether commands go as messages; started-work-always-ends] "Every queue message is an event with
  a queue of its own, carrying ids only; another module's listener runs inside that event's one
  handler; no command message and no outbox until the owner says so, so a send lost to a crash
  after the commit is the accepted gap."
- **new, beside A9** [delivery-is-safe-to-repeat, started-work-always-ends] "A queue message's
  handler runs once per delivery, with no retry of its own; SQS delivers the message again until
  `maxReceiveCount` (3), then moves it to its dead-letter queue."
- **A10** (drafted) [module-flow-in-its-own-service: where a command's flow splits at the queue]
  "Split at the queue: the api's `<Model>Messager` stores a command and sends its events; the
  worker does each event's work in a service of its own."
- **A11** (changed: the two passes' versions merged) [effect-double-is-a-layer,
  effect-test-comparators, test-verdict-is-determined, assertion-sees-what-it-claims,
  test-support-lives-with-its-users] "Test support: a recorder `record<Thing>()` → `{ …, layer }`,
  a repository's `record<Entity>Writes(…)`; `Transaction.layerTest`; `packages/testing` holds
  `assertSchemaEquals` (a `Schema` error or a stored row encoded through its schema and compared
  by `assert.deepStrictEqual`), `epoch` (the `TestClock`'s 0), `isUuidV7`, and `recordLogs`, whose
  lines carry named `level` and `message` fields." (`DbTransaction` after the alignment; the named
  log fields are the alignment's change to `recordLogs`.) The drafted first two clauses, "a double
  is its class's static `layerTest`; a model's real services over doubles `layer<Model>Test(…)`",
  are dropped: `layers-are-statics-of-their-service` states both.
- **A12** (changed: extended) [unit-keeps-one-purpose: the one adapter; name-carries-its-role: the
  adapter clause] "`ChatAssistant` (`adapters/chat-assistant.llm.ts`) is the module's one adapter
  to the language model: every call the chat makes to it, a method per output (`reply`,
  `summarise`, `proposeTitle`), its prompts the statics of `ChatAssistantPrompt` in the same file;
  no port in front of it."
- **A13** (drafted) [setting-read-by-who-knows-it, unit-closes-over-its-own-dependencies: a
  per-stage setting] "A per-stage setting is a service beside the unit that reads it, its layer
  `layerFromConfig`, left open by every service layer and provided by the process's composition
  root."
- **A14** (drafted) [cross-module-flow-is-one-use-case: where the first use case goes] "The first
  use case creates `application/use-cases/<module>/<verb>-<object>.use-case.ts`, its manifest
  lines and its Biome override; none exists yet."
- **A15** (drafted) [effect-module-for-the-shape: a module left out on purpose] "The assistant
  holds one `LanguageModel` per purpose and rebuilds each request from the database: `effect/ai`'s
  `Chat`, `Model`, `ResponseIdTracker` and `AnthropicConfig` are left out on purpose."
- **new** [log-recover-annotate-apart, failures-handled-once-in-a-tail: which line logs a refused
  send] "A queue's `send` logs its refusal before it fails, so a caller that settles the refusal
  (fails its record) logs nothing of its own."
- **new** [repository-question-is-a-where: the totals read; name-carries-its-role: the `aggregate`
  verb; one-owner-per-record: "aggregate" keeps one sense] "A repository's totals read is named
  `aggregate` (`LlmUsageRepository.aggregate`): SQL's aggregate over the rows a where selects, one
  row, no `GROUP BY`; it is not an aggregate of records under one root, which only that
  aggregate's writer writes."

Dropped as a duplicate of the rules: the tests pass's new line "A service's `Layer` with its
dependencies left open is its static `layerNoDeps`, beside `layer`, which provides them; a unit
test builds each unit it runs for real from `layerNoDeps`" restates
`layers-are-statics-of-their-service` (the names) and `effect-double-is-a-layer` (the open
construction).

## `kernel/CLAUDE.md`

- **K1** (drafted) [dependencies-point-one-way: the kernel's parts in order] "Parts in order:
  `/config` and `/data` at the bottom, `/data` importing no part; `/llm` above them through
  `/config`'s entry. `data/`'s tests and e2e take of the kernel only `/config`."
- **K2** (drafted) [one-owner-per-record, domain-lives-in-modules: one data layer] "One data layer
  for every module: every table, with foreign keys across modules, in `kernel/data` and the
  `public` schema; never a schema or typed Drizzle per module. A table is
  `data/<topic>/<entity>.table.ts`, in `relations` when a relational query reads or nests it; its
  entity and repository sit in the module that writes it."
- **K3** (drafted) [repository-question-is-a-where, stored-record-declared-once: the storage's own
  types; one-source-per-fact: a lower layer's narrower list; operations-grouped-by-meaning: the
  shaping group's name] "`<Name>Entity` with its `Where` and `Set`, `<Name>Repository`; an entity
  file's shaping values are statics of `<Name>Statement` (`setColumns`, the columns an update
  writes, the repository's own check; `buildEntity`) and, over a bucket, `<Name>Object`; orders
  share `EntityOrder`. drizzle-kit reads only `kernel/data/*/*.table.ts`."
- **K4** (changed: its key clause extended) [repository-question-is-a-where: a key as a value or a
  list; drizzle-where-is-its-filter: the shared renderer; storage-crossed-in-one-place: the
  where's crossing] "A repository's where is Drizzle's filter, its key required by `Keyed` (one
  member per key), a plain value, or `{ in: […] }` where a read takes several of one key;
  `Where.encode` builds it from a service's where (none → `{ isNull: true }`, a list → `{ in }`, a
  range → `{ gte, lte }`, a `DateTime` → a `Date`), `DbFilter.encode` renders it for a
  core-builder statement."
- **K5** (drafted) [invariant-held-by-the-database: constraint names] "Constraint names
  `<table>_<columns>_<kind>`: `_check`, `_unique`, `_fk` for a key over a pair, `_index`,
  `_<predicate>_index` for a partial one; a one-column foreign key keeps Drizzle's default."
- **K6** (drafted) [deployed-name-renamed-by-migration: an applied migration never edited] "The
  schema changes only through `make migration NAME=<name>` (`migration.sql` with `snapshot.json`);
  until a deployed database holds data the migrations stay one `init`, regenerated; no app
  migrates at startup."
- **K7** (drafted) [minimal-inside-each-unit: an interface offered on purpose, so no dead code]
  "`FileRepository` and `FileEntity` are kept unwired on purpose until the attachments design
  declares a bucket."
- **K8** (drafted) [setting-read-by-who-knows-it, one-source-per-fact,
  operations-grouped-by-meaning: a setting's declaration is no fixed value] "A `Config` two places
  read is declared once in `config/`; a value the stack hands a process is a static of `AppEnv`
  over `AppEnvKey`, read from `.alchemy/app.env`; one the stack and the scripts read of `.env` a
  static of `AlchemyStage`."
- **K9** (drafted) [layers-are-statics-of-their-service: a client's sources;
  no-interface-before-a-second-implementation: the generic base; setting-read-by-who-knows-it: the
  client's secret] "`LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY`,
  `layerClientFromKey` takes it, for tests; `LlmUsageMeter.Class` is the generic meter a module
  extends under its own key."
- **new** [invariant-held-by-the-database: a closed set's `check`, a document's field checks] "The
  data layer speaks its own types: a table imports only tables and an entity only tables and
  entities, never a model. So a `check`'s closed set, limit or pattern, and a JSON column's shape
  and the checks on its fields, are declared in the table's file, and the model declares them
  again." (from today's `kernel/CLAUDE.md:24-26`)

## `apps/CLAUDE.md`

- **P1** (kept: `apps/CLAUDE.md:8-13`) [unit-closes-over-its-own-dependencies: an app's layers;
  layers-are-statics-of-their-service] an app's layers are `<App>App` in `<app>.layer.ts`; `layer`
  leaves open what only the host knows; `<app>.main.ts` adds only what its composition root owns.
- **P2** (drafted) [dependencies-point-one-way: what an app imports] "Only an app's
  `<app>.layer.ts` imports `@app-template/kernel/data`; `apps/queues` imports only modules' entries
  and `/queues`, model entries, `/config` and `packages/aws/queue`."
- **P3** (drafted) [layers-are-statics-of-their-service: a middleware's constant] "A middleware's
  layer is a constant `<Name>Layer` in `<folder>-middleware.layer.ts` of the api's folder, as the
  contract's check refuses the module entry it reads."
- **P4** (kept: `apps/CLAUDE.md:28-30`) [wire-error-is-a-schema-tagged-error: the status on the
  class; failures-handled-once-in-a-tail: an answer declared on the error] "An error's status sits
  on its class (`httpApiStatus`); a class without it, or with it misspelt, serves `500` and passes
  tsc, so each listed error has a handler test of its status."
- **P5** (drafted) [transport-stays-in-the-handler: the caller a middleware resolves] "A group
  whose every endpoint needs a user joins `Api`'s first `.add(…)`; otherwise the second, with
  `.middleware(IdentityMiddleware)` per endpoint: a middleware reaches only groups added before
  it."
- **P6** (drafted) [setting-read-by-who-knows-it, alchemy-stack-value-not-read-at-plan] "A
  process's `<App>App.layerProcess` reads what the stack hands it through `AppEnv` of
  `kernel/config`; a Lambda reads its bindings."
- **P7** (drafted) [operations-grouped-by-meaning, layers-are-statics-of-their-service: an app
  class's statics] "An app class's statics are bundled whole into every Lambda: a host-only import
  (Bun's server) stays off the class; `<App>App` statics and the `<App>AppLambda` constant."

## `runtime/CLAUDE.md`

- **RT1** (drafted) [disposable-resource-in-the-scope-that-closes-it,
  alchemy-stack-value-not-read-at-plan] "A Lambda's init builds on `<App>App.layer`, never
  `layerProcess`; the apps run as Lambdas under `MODE=stack` and on a deploy, as processes under
  `dev` and `local`."
- **RT2** (kept, extended) [deployed-name-renamed-by-migration: a resource's id]
  `runtime/CLAUDE.md:30-33` (a changed logical id replaces the resource with its data), plus "an
  SQS queue and its dead-letter queue are declared only through the `SQSQueue(queue)` template."

## `packages/CLAUDE.md`

- **G1** (drafted) [dependencies-point-one-way: the packages' order] "A package imports only those
  below it: `schema` lowest, then `db`, `aws`, `ui`; `testing` is test support over `schema`."

## `scripts/CLAUDE.md`

- (kept: `scripts/CLAUDE.md:14-20`) [dependencies-point-one-way: an import against the order the
  importing folder's instructions name] the review-only import row: a command that runs a module's
  service imports it by a lazy `import()` from its entry, with `@app-template/kernel/data`, in its
  handler.
- (kept: `scripts/CLAUDE.md:38-40`) [unit-test-doubles-only-its-boundaries: a command's test] "A
  test runs the command through `Command.runWith`, doubling only the spawner (`recordSpawner`), the
  terminal and the file system, so no test runs Alchemy, git or docker; a command that runs a
  module's service has none, its service's test holding the flow."

## Placement: the `paths:` front matter (no `CLAUDE.md` line)

The seven rule files no longer carry this project's folders; their front matter takes these
patterns, which are rewritten when the set is pasted elsewhere. The six code folders are
`application/**/*.ts`, `apps/**/*.ts`, `kernel/**/*.ts`, `packages/**/*.ts`, `runtime/**/*.ts`,
`scripts/**/*.ts`.

| rule file(s) | `paths:` |
|---|---|
| `always.md` | none (loads in every agent) |
| principles-structure: `units.md`, `simplicity.md`, `imports.md`, `steps.md`, `functions.md`, `services.md`, `modules.md`, `module-edges.md`, `records.md`, `module-flows.md`, `business-rules.md` | the six code folders |
| principles-structure: `comments.md` | the six code folders, `Makefile`, `.misc/**/*.mjs`, `.husky/**` |
| principles-roles-naming: `flows.md`, `writes.md`, `deliveries.md`, `names.md`, `words.md`, `failures.md` | the six code folders |
| principles-roles-naming: `deployed-names.md` | `application/*/*/queues/**`, `apps/queues/**`, `apps/rest-api/**`, `kernel/data/**`, `packages/aws/queue/**`, `runtime/**` |
| effect: `effect/modules.md`, `effect/schemas.md`, `effect/functions.md`, `effect/layers.md`, `effect/errors.md` | the six code folders |
| `typescript.md` | the six code folders |
| tests: `tests/cases.md`, `tests/verdicts.md`, `tests/doubles.md`, `tests/effect.md` | `application/**/__tests__/**`, `apps/**/__tests__/**`, `kernel/**/__tests__/**`, `packages/**/__tests__/**`, `runtime/**/__tests__/**`, `scripts/**/__tests__/**`, `application/**/__e2e__/**`, `kernel/**/__e2e__/**`, `packages/**/__e2e__/**`, `apps/e2e/**`, `packages/testing/**` |
| tests: `tests/source.md` | the six code folders |
| tests: `tests/backend.md` | the test patterns above, plus `kernel/data/**`, `application/*/*/data/**`, `packages/db/**`, `packages/aws/**` |
| tests: `tests/checks.md` | `biome.json`, `.misc/lint/**`, `package.json`, `application/package.json`, `apps/*/package.json`, `kernel/package.json`, `packages/package.json`, `runtime/package.json`, `scripts/package.json`, `tsconfig.json`, `tsconfig.base.json`, `application/tsconfig.json`, `apps/*/tsconfig.json`, `kernel/tsconfig.json`, `packages/tsconfig.json`, `runtime/tsconfig.json`, `scripts/tsconfig.json`, `.github/workflows/**` |
| data-and-deploy: `data/tables.md`, `data/models.md`, `data/repositories.md` | `kernel/data/**`, `application/*/*/data/**`, `application/*/*/domain/**`, `application/*/*/services/**`, `packages/db/**`, `packages/schema/**` |
| data-and-deploy: `deploy.md` | `runtime/**`, `apps/api/**`, `apps/workers/**`, `apps/queues/**`, `apps/e2e/**`, `kernel/**`, `packages/aws/**`, `packages/db/**`, `scripts/**` |

Unprobed limits of the patterns, as the structure pass recorded them: `application/**/*.ts` also
matches the untracked `application/node_modules/**`, which no `*`/`**` pattern excludes; whether a
slash-less `Makefile` matches only the root file is not checked.

## Coverage

Every place a rule of the seven files says "the project's instructions" (or "as its instructions
say", "the project pins", "the emulator the project runs") has its line above:
the same pattern, `project's|its instructions|the project (runs|pins|adopts|uses|keeps)`, matched
inside the rule blocks only (placement notes, `Derived` and `Left out` aside), finds 36 lines
(always 8, principles-structure 9, principles-roles-naming 9, effect 3, typescript 0, tests 5,
data-and-deploy 2); each was read and mapped in `cross-check.md` §4.
