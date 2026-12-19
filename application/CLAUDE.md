# application

The behaviour ring: the modules and, once a flow orders modules' writes, the use cases over them.

## Modules

- A module `application/<type>/<module>/` holds `domain/` (its `index.ts` the model entry; a folder
  per model, `<model>/`: `.model` with its errors, `.util` with its id and value schemas, which
  imports `effect`, `@app-template/packages/schema` and other `.util` files, never a model, rule
  groups `<model>-<kind>.ts`, ports `.port.ts`), `services/facade/` (what `index.ts`, its entry,
  exports; the entry imports no workspace and no `@effect/*` package) and `services/<model>/`,
  `data/` (entities and repositories of the tables it writes),
  `queues/` (`<module>.events.ts`, `<module>.queues.ts`; entry `/queues`) and `adapters/` (all I/O);
  `__tests__/` mirrors it, its support entry `/testing`. Only an entry is an `index.ts`.
- Inside a module, `domain/` and `data/` import none of its other folders; `queues/` and
  `adapters/` import its `domain/`, never `services/`; `services/` import `domain/` and `data/`,
  and `queues/` or `adapters/` only in a role service a process provides one for. Only `data/`
  imports `drizzle-orm`; of the workspaces it imports only `@app-template/kernel/data` and
  `@app-template/packages/{db,schema}`, and no `@effect/*` package. `services/` import no
  `@effect/*` package, of `@app-template/kernel/llm` only `/llm/model`, neither
  `@app-template/kernel/config` nor `@app-template/packages/aws/queue`, and of
  `@app-template/kernel/data` no `Database…` name, `relations` or `migrationsFolder`.
- `domain/` imports `effect`, another module's model entry, `@app-template/packages/schema` and
  `type-fest` for types, nothing else; never the kernel, so a value its table declares (a limit,
  an enum's values) the model declares again.
- `make typecheck` refuses the global `Date`, `crypto.randomUUID()`, `fetch` and `process.env`
  anywhere in `application/`, and in `apps/rest-api` and `apps/queues`: time, ids, HTTP and
  settings come through Effect's services.
- Subdomain types: core `chat`; supporting `usage`; generic `user`, `identity`. The specifier
  `@app-template/application/<module>` names no type; the manifest's `exports` and `imports` map
  it.
- `user` holds the user's model and id and imports no module; `identity` imports `user`.
- The first use case creates `application/use-cases/<module>/<verb>-<object>.use-case.ts`, its
  manifest lines; none exists yet.

## Roles and rules

- Service roles after `Controller`, `Aggregator`, `Store` and `Repository`, first yes wins:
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
  it derives). No role: a setting in `services/`, a package's or kernel part's `.client`, a
  script's `<topic>.service.ts`.
- Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`), `<Model>Move`, `<Model>State`,
  `<Model><Value>` (`build`). A refused move is `<Model>StatusInvalidError { id, from, to }`, a
  defect. A move is written `<Model>Store.update(<record>, yield* <Model>Move.<move>(<record>, …))`:
  the store conditions the write on the status of the record the caller read.
- A wire error's status sits on its class (`httpApiStatus`, the third argument of
  `Schema.TaggedError`); a class without it, or with it misspelt, serves `500` and passes tsc.
- Aggregates and their one writer: chat's `Chat` with `Message` and `Run` by `ChatAggregator` (the
  chat's own fields by `ChatStore`); user's `User` with its credential by `UserStore.create`; usage
  appends each row alone.
- `ChatAssistant`, in the chat's `adapters/`, is the module's one adapter to the language model:
  every call the chat makes to it, a method per output (`reply`, `summarise`, `proposeTitle`), its
  prompts the statics of `ChatAssistantPrompt` in the same file; no port in front of it.
- The assistant holds one `LanguageModel` per purpose and rebuilds each request from the database:
  `effect/ai`'s `Chat`, `Model`, `ResponseIdTracker` and `AnthropicConfig` are left out on purpose.
- A per-stage setting is a service beside the unit that reads it, its layer `layerFromConfig`,
  left open by every service layer and provided by the process's composition root.

## Writes and messages

- A transaction opens only through `DbTransaction.run` (`packages/db`), piped on the writes or as
  the `Effect.fn`'s last argument; a `run` inside a `run` is a savepoint of the outer one. Of
  `@app-template/packages/db` a service takes `DbTransaction` alone.
- A service codes rows only through `SchemaRowCodec` (`packages/schema`: `decodeOne`, `decodeMany`,
  `makeInsert`, `makeUpdate`, which renews `updatedAt`); `SchemaCodec` is never called at a
  service.
- Every queue message is an event with a queue of its own, carrying ids only; another module's
  listener runs inside that event's one handler; no command message and no outbox until the owner
  says so, so a send lost to a crash after the commit is the accepted gap.
- A queue message's handler runs once per delivery, with no retry of its own; SQS delivers the
  message again until `maxReceiveCount` (3), then moves it to its dead-letter queue.
- Split at the queue: the api's `<Model>Messager` stores a command and sends its events; the
  worker does each event's work in a service of its own.
- A queue's `send` logs its refusal before it fails, so a caller that settles the refusal (fails
  its record) logs nothing of its own.

## Data

- A module's `data/` holds `<Name>Entity` with its `Where` and `Set`, and `<Name>Repository`; an
  entity file's shaping values are statics of `<Name>Statement` (`setColumns`, the columns an
  update writes, the repository's own check; `buildEntity`) and, over a bucket, `<Name>Object`;
  orders share the kernel's `EntityOrder`. Besides packages, an entity imports only tables and
  entities, never a model.
- A repository's where is Drizzle's filter, its key required by `Keyed` (one member per key), a
  plain value, or `{ in: […] }` where a read takes several of one key; the kernel's
  `Where.encode` builds it from a service's where (none → `{ isNull: true }`, a list → `{ in }`,
  a range → `{ gte, lte }`, a `DateTime` → a `Date`), and `DbFilter.encode` renders it for a
  core-builder statement.

## Tests

- Test support: a recorder `record<Thing>()` → `{ …, layer }`, a repository's
  `record<Entity>Writes(…)`; `DbTransaction.layerTest`; `packages/testing` holds
  `assertSchemaEquals` (a `Schema` error or a stored row encoded through its schema and compared
  by `assert.deepStrictEqual`), `epoch` (the `TestClock`'s 0), `isUuidV7` and `recordLogs`.
