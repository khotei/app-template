# kernel

This app's configuration of its tools (the settings two roots read, the language model's client,
the policy of its call and its errors) and its data in `data/`. A client or tool any app could use
is in `packages/`, and the kernel configures it; a package takes what is this app's as a parameter
(a bucket's name reaches `S3Bucket` as one). A queue's name is not the kernel's: it is part of its
queue's class (`MessageQueue.Class`).

- Parts in order: `/config` and `/data` at the bottom, `/data` importing no part; `/llm` above them
  through `/config`'s entry. `data/`'s tests and e2e take of the kernel only `/config`.
- A host's layer of a kernel client (a Lambda's `RDS.Connect`) is a static on the client's class.
- A function that fixes this app's numbers or names this app's error over a library's API (a retry
  policy, an error mapping) is in the kernel part of that library; it is a package's once its
  numbers are options and its error the library's own.
- A `Config` two places read is declared once in `config/`; a value the stack hands a process is a
  static of `AppEnv` over `AppEnvKey`, read from `.alchemy/app.env`; one the stack and the scripts
  read of `.env` a static of `AlchemyStage`.
- `LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY`, `layerClientFromKey` takes it, for
  tests; `LlmUsageMeter.Class` is the generic meter a module extends under its own key.

## The data layer

- One data layer for every module: every table, with foreign keys across modules, in
  `kernel/data` and the `public` schema; never a schema or typed Drizzle per module. A table is
  `data/<topic>/<entity>.table.ts`, in `relations` when a relational query reads or nests it; its
  entity and repository sit in the module that writes it.
- `<Name>Entity` with its `Where` and `Set`, `<Name>Repository`; an entity file's shaping values
  are statics of `<Name>Statement` (`setColumns`, the columns an update writes, the repository's
  own check; `buildEntity`) and, over a bucket, `<Name>Object`; orders share `EntityOrder`.
  drizzle-kit reads only `kernel/data/*/*.table.ts`.
- A repository's where is Drizzle's filter, its key required by `Keyed` (one member per key), a
  plain value, or `{ in: […] }` where a read takes several of one key; `Where.encode` builds it
  from a service's where (none → `{ isNull: true }`, a list → `{ in }`, a range →
  `{ gte, lte }`, a `DateTime` → a `Date`), `DbFilter.encode` renders it for a core-builder
  statement.
- The data layer speaks its own types: besides packages, a table imports only tables and an
  entity only tables and entities, never a model. So a `check`'s closed set, limit or pattern, and
  a JSON column's shape and the checks on its fields, are declared in the table's file, and the
  model declares them again.
- The data layer imports no queue: a queue message is an event, and no table holds it.
- Constraint names `<table>_<columns>_<kind>`: `_check`, `_unique`, `_fk` for a key over a pair,
  `_index`, `_<predicate>_index` for a partial one; a one-column foreign key keeps Drizzle's
  default.
- The migrations live here, not in `packages/db`, which only applies the folder it is given. The
  schema changes only through `make migration NAME=<name>` (`migration.sql` with
  `snapshot.json`); until a deployed database holds data the migrations stay one `init`,
  regenerated; no app migrates at startup.
- `FileRepository` and `FileEntity` are kept unwired on purpose until the attachments design
  declares a bucket.
