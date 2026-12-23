# application

The behaviour ring: the modules and, once a flow orders modules' writes, the use cases over them.

## Modules

- A module `application/<type>/<module>/` in chat's layout, which a new module takes, holds
  `domain/` (its `index.ts` the model entry; a folder per model, `<model>/`: `.model` with its
  errors, `.util` with its id and value schemas, which imports `effect`,
  `@app-template/packages/schema` and other `.util` files, never a model, rule groups
  `<model>-<kind>.ts`, a domain service `<first-model>-<operation>.ts`), `use-cases/`
  (`<verb>-<object>.use-case.ts`), `controllers/` and `services/` (a file `<name>.ts`, no suffix,
  the folder naming the kind), `infra/` (`data/` the repositories of the tables it writes,
  `queues/` with `<module>.events.ts`, `<module>.queues.ts` and the entry `/queues`,
  `adapters/`, `settings/`) and its entry `index.ts`.
- `user` and `usage` hold `domain/`, `data/` (entities and repositories) and `services/facade/`
  (what the root `index.ts` exports), usage also `services/<model>/` and `adapters/`; `identity`
  holds `domain/` and `services/facade/`. Their services are `.service`; a file added to one
  follows its module's layout, and a queue of any module sits in its `infra/queues/`.
  `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`,
  and every module's root one imports no workspace and no `@effect/*` package.
- Inside chat's layout, `domain/` imports none of its other folders; `infra/` imports its
  `domain/`; `services/` import `domain/`, `infra/data/` and `infra/settings/`, and
  `infra/queues/` or `infra/adapters/` only in a role service a process provides one for;
  `use-cases/` import those and `services/`; `controllers/` import those and `use-cases/`.
- Inside user's, usage's and identity's layout, `domain/` and `data/` import none of its other
  folders; `adapters/` import its `domain/`, never `services/`; `services/` import `domain/` and
  `data/`, and `adapters/` only in a role service a process provides one for.
- Only a module's `data/` or `infra/data/` imports `drizzle-orm`; of the workspaces it imports only
  `@app-template/kernel/data` and `@app-template/packages/{db,schema}`, and no `@effect/*`
  package. `services/`, and chat's `use-cases/` and `controllers/`, import no `@effect/*` package,
  of `@app-template/kernel/llm` only `/llm/model`, neither `@app-template/kernel/config` nor
  `@app-template/packages/aws/queue`, and of `@app-template/kernel/data` no `Database…` name,
  `relations` or `migrationsFolder`.
- `domain/` imports `effect`, another module's model entry, `@app-template/packages/schema` and
  `type-fest` for types, nothing else; never the kernel, so a value its table declares (a limit,
  an enum's values) the model declares again.
- Every pure unit that holds a business rule or a model's value sits in `domain/`. A pure step
  that holds neither and several files of a module share is a `<subject>.util.ts`, placed by
  `step-used-once-stays-in-its-flow`, importing what its folder may; one every module may use, a
  field's schema too, is a group of its subject's package (`schema`).
- `make typecheck` refuses the global `Date`, `crypto.randomUUID()`, `fetch` and `process.env`
  anywhere in `application/`, and in `apps/rest-api` and `apps/queues`: time, ids, HTTP and
  settings come through Effect's services.
- Subdomain types: core `chat`; supporting `usage`; generic `user`, `identity`. The specifier
  `@app-template/application/<module>` names no type; the manifest's `exports` and `imports` map
  it.
- `user` holds the user's model and id and imports no module; `identity` imports `user`.
- A use case of one module sits in its `use-cases/`; one over modules in
  `application/use-cases/<verb>-<object>.use-case.ts`, with its manifest lines; none exists yet.

## Roles and rules

- Service roles after `Controller` and `Repository`, first yes wins: `Refresher`, it syncs its
  records from an outside source (`refresh`); `Limiter`, another module or several use cases or
  services refuse work past a quota through it, writing nothing (`ensureBelow<Quota>`;
  `ensureWithinLimits` where it checks several quotas); `Meter`, it records the usage of the
  client calls made through it (`<verb>To(<payer>)`, `billTo`); `Authenticator`, it recognises a
  caller by a credential (`authenticate`, the verb of a credential's first use); `Calculator`, it
  derives a number, a sum or a window from records, writing nothing (`get<Value>`); `Reader`, it
  reads stored records as they are and hands them on, deriving nothing (`read`); `Summariser`, it
  asks the language model for a summary and returns it (`summarise`). No role: a setting, a
  package's or kernel part's `.client`, a script's `<topic>.service.ts`; user's and usage's Stores
  are the older form of a repository.
- Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare);
  `<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included);
  `<Model><Value>` for one value (`build`, or the value's own verb: `<Model>Cutter.cut`); a domain
  service `<FirstModel><Operation>` over several models (`ensureAllowed`, `is…`, `build…`, the
  act's verb); in usage also `<Model>State`.
- A wire error's status sits on its class (`httpApiStatus`, the third argument of
  `Schema.TaggedError`); a class without it, or with it misspelt, serves `500` and passes tsc.
- Aggregates: chat's `Chat` with `Message` and `Run`, each command's writes in its use case and a
  plain act in its controller; user's `User` with its credential by `UserStore.create`; usage
  appends each row alone.
- A per-stage setting sits in chat's `infra/settings/`, and in usage beside the unit that reads it;
  its layer `layerFromConfig`, left open by every service layer and provided by the process's
  composition root.

## Writes and messages

- A transaction opens only through `DbTransaction.run` (`packages/db`), piped on the writes or as
  the `Effect.fn`'s last argument; a `run` inside a `run` is a savepoint of the outer one. Of
  `@app-template/packages/db` a service takes `DbTransaction` alone.
- A repository, and in user and usage a Store, codes rows only through `SchemaRowCodec`
  (`packages/schema`: `decodeOne`, `decodeMany`, `decodeUnknownOne`, `decodeUnknownMany`,
  `makeInsert`, `makeUpdate`, which renews `updatedAt`); `SchemaCodec` is never called at a
  repository or a service.
- A union of `Model.Class`es is tagged by `SchemaUnion.toTagged(<tag>)`, and a column a variant
  never fills is `SchemaField.Never` (`packages/schema`).
- Every queue message is an event with a queue of its own, carrying ids only; another module's
  listener runs inside that event's one handler; no command message and no outbox until the owner
  says so, so a send lost to a crash after the commit is the accepted gap.
- A queue message's handler runs once per delivery, with no retry of its own; SQS delivers the
  message again until `maxReceiveCount` (3), then moves it to its dead-letter queue.
- Split at the queue: the api's use case stores a command and sends its events; the worker's use
  case does each event's work.
- A queue's `send` logs its refusal before it fails, so a caller that settles the refusal (fails
  its record) logs nothing of its own.

## Data

- Chat's repositories answer the model through `SchemaRowCodec`, with no entity; their where is a
  pick of the model, which the kernel's `Where.encode` turns into Drizzle's filter.
- In user's and usage's `data/`: `<Name>Entity` with its `Where` and `Set`, and
  `<Name>Repository`; an entity file's shaping values are statics of `<Name>Statement`
  (`setColumns`, the columns an update writes, the repository's own check; `buildEntity`) and,
  over a bucket, `<Name>Object`; orders share the kernel's `EntityOrder`. Besides packages, an
  entity imports only tables and entities, never a model.
- There, a repository's where is Drizzle's filter, its key required by `Keyed` (one member per
  key), a plain value, or `{ in: […] }` where a read takes several of one key; the kernel's
  `Where.encode` builds it from a service's where (none → `{ isNull: true }`, a list → `{ in }`,
  a range → `{ gte, lte }`, a `DateTime` → a `Date`), and `DbFilter.encode` renders it for a
  core-builder statement.

## Tests

- Test support: a recorder `record<Thing>()` → `{ …, layer }`, a repository's
  `record<Entity>Writes(…)`; `DbTransaction.layerTest`; `packages/testing` holds
  `assertSchemaEquals` (a `Schema` error or a stored row encoded through its schema and compared
  by `assert.deepStrictEqual`), `epoch` (the `TestClock`'s 0), `isUuidV7` and `recordLogs`.
