# application/core/kernel

This app's configuration of its tools (the settings two roots read, the language model's client,
the policy of its call and its errors), its data in `data/`, and in `runs/` the one place that says
when a Run's status moves, for every kind of Run. A client or tool any app could use is in
`application/core/packages/`, or in `packages/` where an interface takes it too, and the kernel
configures it; a package takes what is this app's as a parameter (a bucket's name reaches `S3Bucket`
as one). A queue's name is not the kernel's: it is part of its queue's class (`MessageQueue.Class`).

- Parts in order: `/config` and `/data` at the bottom, `/data` importing no part; `/llm` above them
  through `/config`'s entry; `/runs` beside it, importing no part: a module hands it the store of its
  kind of Run. `data/`'s unit and integration tests take of the kernel only `/config`.
- A host's layer of a kernel client (a Lambda's `RDS.Connect`) is a static on the client's class.
- A function that fixes this app's numbers or names this app's error over a library's API (a retry
  policy, an error mapping) is in the kernel part of that library; it is a package's once its
  numbers are options and its error the library's own.
- A `Config` two places read is declared once in `config/`; a value the stack or the operator
  writes for every process is a field of `AppEnv.schema`, the stack writing `AppEnv.written`, with
  the interfaces' settings, to `.alchemy/app.env` and the operator `ANTHROPIC_API_KEY` to `.env`;
  one the stack and the scripts read of `.env` a field of `AlchemyStage.schema`; each read by the
  declaration's `config`.
- `LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY`, `layerClientFromKey` takes it, for
  tests; `LlmUsageMeter.Class` is the generic meter a module extends under its own key.

## The data layer

- One data layer for every module: every table, with foreign keys across modules, in
  `application/core/kernel/data` and the `public` schema; never a schema or typed Drizzle per
  module. A table is `data/<topic>/<entity>.table.ts`, in `relations` when a relational query reads
  or nests it; its repository sits in the module that writes it. drizzle-kit reads only
  `application/core/kernel/data/*/*.table.ts`.
- The data layer speaks its own types: besides packages, a table imports only tables, never a
  model. So a `check`'s limit or pattern, and a JSON column's shape, are declared in the table's
  file.
- The data layer imports no queue: a queue message is an event, and no table holds it.
- Constraint names `<table>_<columns>_<kind>`: `_check`, `_unique`, `_fk` for a key over a pair,
  `_index`, `_<predicate>_index` for a partial one; a one-column foreign key keeps Drizzle's
  default.
- The migrations live here, not in `application/core/packages/db`, which only applies the folder it
  is given. The schema changes only through `make migration NAME=<name>` (`migration.sql` with
  `snapshot.json`); until a deployed database holds data the migrations stay one `init`,
  regenerated; no app migrates at startup.
- `FileRepository` and `FileEntity` are kept unwired on purpose until the attachments design
  declares a bucket.
