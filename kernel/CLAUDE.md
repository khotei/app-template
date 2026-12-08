# kernel

This app's configuration of its tools (the settings two roots read, its resources and the rule
that names them, the language model's client, the policy of its call and its errors) and its data
in `data/`; the database's and AWS's clients the apps' layers build on the settings they read, the
database's pool given by an app's `layerProcess` or a Lambda's init (`apps/<app>/<app>.layer.ts`,
`runtime/apps/<app>.app.ts`). A package takes what is this app's as a parameter (a bucket's name
reaches `S3Bucket` as one). A queue's name is not the kernel's: it is written on its module's
`<Module>EventQueue` class.
Where each part sits in the rings and what it may import:
[architecture.md › Dependency rules](../docs/knowledge/architecture.md#dependency-rules).

- A client or tool any app could use goes to `packages/*`; the kernel only configures it. Except
  a host's layer of a kernel client (a Lambda's `RDS.Connect`), a static on the client's class.
- Alchemy comes in only as a binding's files (its contract, its `*Http` layer, an event source's
  contract, `@alchemy.run/sql/Postgres`) and a resource's type, by a file's subpath
  (`@alchemy.run/<pkg>/<Service>/<File>`), inside a static of a client's class; never a barrel, a
  resource's constructor, a provider, `Stage`, a host (`Lambda/*`, `alchemy/Http`) or a name
  `runtime/` declares, which reaches the static as an argument. Every process and unit test that
  reaches the class loads it: with the barrels the api's reload per save took 474 to 512 ms
  against 372 to 379 ms ([decision](../docs/knowledge/decisions.md#one-class-per-client-every-hosts-layer)).
- A kernel part groups its functions as a package does
  ([packages/CLAUDE.md](../packages/CLAUDE.md)); the data layer's groups:
  [entities.md](../.claude/rules/drizzle/entities.md).
- A function that fixes this app's numbers or names this app's error over a library's API (a
  retry policy, an error mapping) stays in the kernel part of that library; it moves to
  `packages/` only when its numbers are options and its error is the library's own.
- The migrations live here, not in `packages/db`: the schema and the client's config are this
  app's, and `packages/db` only applies the folder it is given.
- How the data layer gets a store's client:
  [architecture.md › Add a store's client](../docs/knowledge/architecture.md#add-a-stores-client).
- The data layer speaks its own types: besides packages, a table imports only tables and an
  entity only tables and entities, never a model, so an enum, a check's limit or pattern and a
  JSON column's shape are declared there
  ([why](../docs/knowledge/decisions.md#the-data-at-the-centre)).
- The data layer imports no `queue`: a job is a queue message, and no table holds it
  ([why](../docs/knowledge/decisions.md#jobs-as-queue-messages)).
