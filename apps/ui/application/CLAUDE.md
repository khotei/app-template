# ui/application

What any interface does with the api, the web today and a terminal or a bot later: its models, its
texts, its reads and acts and a screen's state, over `ui/kernel`, in the forms of the
backend's `application/`. An interface is its host, as a process is the backend's: it closes the
ports, adds the views and starts up.

- A module `apps/ui/application/<type>/<module>/` takes the type of the backend module of its name;
  `api-client`, which has none, is generic. It holds, each folder only where it has files:
  `domain/`, the models, factories, policies and the texts that say in words what they hold;
  `infra/`, the repository, which has a factory build a model from the api's answer; `queries/` and
  `commands/`, the reads and the acts over effect/ui; `logic/`, a screen's state with no view, or a
  state every screen reads (`ApiClientListener`), which an interface provides once over its root.
  `services/` comes with the first flow two Commands share.
- Order inside a module: `domain/` ← `infra/` ← `services/` ← `queries/` ← `commands/` ← `logic/`.
  Of another module a file imports an entry.
- The core model of a module is declared here, never taken from a backend's module: the api is read
  as a database is, by `infra/` alone, and it keeps the backend's words. An error is not declared: a
  repository's file exports the errors its calls end in, as the client raises them, a union for each
  method, which the query or the Command takes as its `error`; `/<module>/logic` exports each class
  of them, as the inferred type of a view names it (TS2883). An answer no model stands for is a
  struct in its query's file; a Command that keeps no value of the api's answer (the user recognised
  as a page opens) calls the client as it is.
- A Command does a use case's work and is named for its act alone (`AskMessage`, no `UseCase`). It
  alone calls a service or a repository's write, a query a repository's read; a logic raises Commands
  and reads queries.
- The ports an interface closes, as `environment-comes-from-the-host` asks, are `HttpClient`, the
  api's address and, once a text shows a time, the time zone; `infra/` and the kernel read them.
- A sentence of `domain/` says what happened, in words any interface can say. What its user does
  next ("Reload the page.") is the interface's.
- Entries: `/<module>/domain` reaches no effect/ui; `/<module>/logic`, for a screen, gives the logics
  and the queries and Commands whose layers the interface provides. The entry for an interface with
  no screen comes with that interface.
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/ui-kernel` and, in
  `infra/` alone, `@app-template/application/public/…`, for the errors of the contract. Only
  `queries/`, `commands/` and `logic/` import `effect/ui`, and none of its subfolders (a renderer,
  its kit, its test drivers).
- A file of `queries/` ends in `.query`, of `commands/` in `.command` (effect/ui's `Command`), of
  `logic/` in `.logic`.
- A module is built by its lines in this folder's `package.json`: the `exports` entries, the alias,
  and an `imports` line for an entry another module takes.
