# ui/application

What any interface knows of the api, the web today and a terminal or a bot later: its models, its
texts and its repositories, over `ui/kernel`, in the forms of the backend's `application/`. It
imports no `effect/ui`: the reads, the acts and a screen's state are `ui/headless`'s, over it. An
interface is its host, as a process is the backend's: it closes the ports and starts up.

- A module `apps/ui/application/<type>/<module>/` takes the type of the backend module of its name.
  It holds, each folder only where it has files: `domain/`, the models, factories, policies and the
  texts that say in words what they hold; `infra/`, the repository, which has a factory build a model
  from the api's answer. `services/` comes with the first flow two Commands share.
- Order inside a module: `domain/` ← `infra/` ← `services/`. Of another module a file imports an
  entry.
- The core model of a module is declared here, never taken from a backend's module: the api is read
  as a database is, by `infra/` alone, and it keeps the backend's words. An error is not declared: a
  repository's file exports the errors its calls end in, as the client raises them, a union for each
  method.
- The ports an interface closes, as `environment-comes-from-the-host` asks, are `HttpClient`, the
  api's address and, once a text shows a time, the time zone; `infra/` and the kernel read them.
- A sentence of `domain/` says what happened, in words any interface can say. What its user does
  next ("Reload the page.") is the interface's.
- Entries: `/<module>/domain`, the models, policies and texts; `/<module>`, the repository, the union
  of each of its methods and each class of them. Each entry exports a class too that only an inferred
  type of `ui/headless` or of a view names (TS2883).
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/ui-kernel` and, in
  `infra/` alone, `@app-template/application/public/…`, for the errors of the contract.
- A module is built by its lines in this folder's `package.json`: the `exports` entries, the alias,
  and an `imports` line for an entry another module takes.
