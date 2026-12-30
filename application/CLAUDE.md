# application

The behaviour ring: the modules and, once a flow orders modules' writes, the use cases over them;
and above both `public/`, what several sides share.

## Modules

- A module `application/<type>/<module>/` holds, each folder only where it has files, `domain/` (its
  `index.ts` the model entry; a folder per model, `<model>/`: `.model` with its values and errors;
  `.util` with its id, a branded UUID, its pure text steps and the values several models read (a sum
  of money), which imports `effect`, `@app-template/packages/schema` and other `.util` files, never
  a model; its rule groups, each file named for its class in kebab-case), `use-cases/`
  (`<verb>-<object>.use-case.ts`), `controllers/` and `services/` (a file `<name>.ts`, no suffix,
  the folder naming the kind), `infra/` (`data/` the repositories of the tables it writes, `queues/`
  with `<module>.events.ts`, `<module>.queues.ts` and the entry `/queues`, `adapters/`, `settings/`)
  and its entry `index.ts`.
- `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`,
  and every module's root one imports no workspace and no `@effect/*` package.
- Inside a module, `domain/` imports none of its other folders; `infra/` imports its
  `domain/`; `services/` import `domain/`, `infra/data/` and `infra/settings/`, and
  `infra/queues/` or `infra/adapters/` only in a role service a process provides one for;
  `use-cases/` import those and `services/`; `controllers/` import those and `use-cases/`.
- Only a module's `infra/data/` imports `drizzle-orm`; of the workspaces it imports only
  `@app-template/kernel/data` and `@app-template/packages/{db,schema}`, and no `@effect/*`
  package. `services/`, `use-cases/` and `controllers/` import no `@effect/*` package,
  of `@app-template/kernel/llm` only `/llm/model`, neither `@app-template/kernel/config` nor
  `@app-template/packages/aws/queue`, and of `@app-template/kernel/data` no `Database…` name,
  nor its `/migrations` entry.
- `domain/` imports `effect`, another module's model entry, `@app-template/packages/schema` and
  `type-fest` for types, nothing else; never the kernel, so a value its table declares (a limit,
  an enum's values) the model declares again.
- Every rule group, and every pure unit that holds a model's value, sits in `domain/`. A pure step
  that holds neither and several files of a module share is a `<subject>.util.ts`, placed by
  `step-used-once-stays-in-its-flow`, importing what its folder may; one every module may use, a
  field's schema too, is a group of its subject's package (`schema`).
- Subdomain types: core `chat`; supporting `usage`; generic `user`, `identity`. The specifier
  `@app-template/application/<module>` names no type; the manifest's `exports` and `imports` map it.
- `public/<part>/` holds what the api and its callers read alike, today the API contract,
  `rest-api`; its specifier is `@app-template/application/public/<part>`, its alias `#<part>/…`. It
  is no module, and holds no business rule and no domain model, a wire shape being built from a
  module's. Its tests aside, it imports only `effect`, a module's model entry and its own files; no
  module imports it. Review holds what the zones let pass: a Node or Bun built-in, and a domain
  model an entry of `public/` re-exports.
- `user` holds the user's model and id and imports no module; `identity` imports `user`.
- A use case of one module sits in its `use-cases/`; one over modules in
  `application/use-cases/<verb>-<object>.use-case.ts`, with its manifest lines; none exists yet.

## Roles and rules

- Service roles after `Controller` and `Repository`, first yes wins: `Limiter`, another module or
  several use cases or services refuse work past a quota through it, writing nothing
  (`ensureBelow<Quota>`; `ensureWithinLimits` where it checks several quotas); `Meter`, it records
  the usage of the client calls made through it (`<verb>To(<payer>)`, `billTo`); `Authenticator`, it
  recognises a caller by a credential (`authenticate`, the verb of a credential's first use);
  `Calculator`, it derives a number, a sum or a window from records, writing nothing (`get<Value>`);
  `Reader`, it reads stored records as they are and hands them on, deriving nothing (`read`);
  `Mover`, it moves a stored record from one status to the next, each write under the status left
  (`start`, `complete`, `cancel`, `fail`); `Compactor`, it asks the language model for the
  summary of a compaction and returns the context that leaves (`compact`). No role: a setting, a
  package's or kernel part's `.client`, a script's `<topic>.service.ts`.
- Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare);
  `<Model>Factory`: `generateFields`, `SchemaModel.generateFields` run for its model, `build<What>`,
  which in chat runs it for the id and times it is not given and elsewhere takes them, and
  `moveTo<Status>`; `<Model><Value>` for one value (`build…`); in usage also `<Model>State`, and
  `<Model>Changes` for what a listing changes of the stored records (`diff`).
  `<Model><Value>Builder` makes a value from several records (`build<Value>`).
- A wire error's status sits on its class (`httpApiStatus`, the third argument of
  `Schema.TaggedError`): `404` a record not found, `409` a record whose state refuses, `429` a
  limit reached, `401` an unknown caller; a class without it, or with it misspelt, serves `500`
  and passes tsc.
- The one aggregate is chat's `Chat` with `Message` and `Run`, each command's writes ordered by its
  use case, a status moved through its `Mover`, and a plain act in its controller; usage appends each
  usage alone and refreshes its prices in one transaction. User's `User`, its credential a row of
  the same kind of record, is written by the module's one use case.
- A per-stage setting sits in `infra/settings/`; its layer `layerFromConfig`, left open by every
  service layer and provided by the process's composition root; `ConfigToggle.build`
  (`packages/config`) reads one behind a toggle.

## Writes and messages

- A transaction opens only through `DbTransaction.run` (`packages/db`), piped on the writes or as
  the `Effect.fn`'s last argument; a `run` inside a `run` is a savepoint of the outer one. Of
  `@app-template/packages/db` a service takes `DbTransaction` alone.
- A repository codes a model's rows only through `SchemaRowCodec` (`packages/schema`: `decodeOne`,
  `decodeMany`, `decodeUnknownOne`, `decodeUnknownMany`, `encodeInsert`, `makeUpdate`, which renews
  `updatedAt`); `SchemaCodec` is never called at a repository or a service.
- A repository's statement turns its failure into a defect by the `orDie` of `packages/db`: past
  `Effect.orDie`, the defect is Drizzle's wrapper, whose text is the statement alone and leaves the
  database's reason to its cause.
- A union of `Model.Class`es is tagged by `SchemaUnion.toTagged(<tag>)`, a column a variant never
  fills is `SchemaField.Never`, one the insert alone sets is piped through
  `SchemaField.InsertOnly`; a new record's id and times are `SchemaModel.generateFields`'s.
- Every queue message is an event with a queue of its own, carrying ids only; another module's
  listener runs inside that event's one handler; no command message and no outbox until the owner
  says so, so a send lost to a crash after the commit is the accepted gap.
- A queue message's handler runs once per delivery, with no retry of its own; SQS delivers the
  message again until `maxReceiveCount` (3), then moves it to its dead-letter queue. The queue's
  `visibilityTimeout` also sets its Lambda's timeout, a minute below it, so it is the longest the
  handler may run plus that minute.
- Split at the queue: the api's use case stores a command and sends its events; the worker's use
  case does each event's work.
- A queue's `send` logs its refusal before it fails, so a caller that settles the refusal (fails
  its record) logs nothing of its own.

## Data

- A module's repository answers the model through `SchemaRowCodec`, with no entity; its where is a
  pick of the model, in user the credential a user holds, which the kernel's `Where.encode` turns
  into Drizzle's filter (none → `{ isNull: true }`, a list → `{ in }`, a range → `{ gte, lte }`, a
  `DateTime` → a `Date`) and `DbFilter.encode` renders for a core-builder statement; orders share
  the kernel's `EntityOrder`.

## Tests

- Test support: a recorder `record<Thing>()` → `{ …, layer }`, a repository's → `{ …, mock }`, the
  methods its `Layer.mock` takes, so a case joins several; `DbTransaction.layerTest`;
  `packages/testing` holds `ranWith` (what each run of a one-argument spy was handed),
  `recordInserts` (a repository's `insert`, keeping each record it is handed), `assertSchemaEquals`
  (a `Schema` error or a stored row encoded through its schema and compared by
  `assert.deepStrictEqual`), `epoch` (the `TestClock`'s 0), `isUuidV7` and `recordLogs`.
