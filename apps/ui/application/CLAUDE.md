# ui/application

What any interface does with the api, the web today and a terminal or a bot later: its models, its
texts, its reads and acts and a screen's state, over a kernel of its own, in the forms of the
backend's `application/`. An interface is its host, as a process is the backend's: it closes the
ports, adds the views and starts up.

- A module `apps/ui/application/<type>/<module>/` takes the type of the backend module of its name;
  `health`, which has none, is generic. It holds, each folder only where it has files: `domain/`,
  the models, policies, errors and the texts that say in words what they hold; `infra/`, the
  repository, which builds a model from the api's answer; `queries/` and `commands/`, the reads and
  the acts over effect/ui; `logic/`, a screen's state with no view. `services/` comes with the first
  flow two Commands share.
- Order inside a module: `domain/` ← `infra/` ← `services/` ← `queries/` ← `commands/` ← `logic/`.
  Of another module a file imports an entry.
- The core model of a module is declared here, never taken from a backend's module: the api is read
  as a database is, by `infra/` alone. It keeps the backend's words, each error its name. An answer
  no model stands for (a health check) is a struct in its query's file.
- A Command is a use case. It alone calls a service or a repository's write, a query a repository's
  read; a logic raises Commands and reads queries.
- One logic is one state that lives and dies together: a part shown while another is gone has a
  logic of its own, and two that always change together are one. It leans on no key of its host:
  other props start it over by `onPropsChange`, and a result it hears says what it is of.
- A port is what the interface closes: `HttpClient`, the api's address, a time zone. `infra/` or the
  kernel reads it, never `domain/`.
- A sentence of `domain/` says what happened, in words any interface can say. What its user does
  next ("Reload the page.") is the interface's.
- Entries: `/<module>/domain` reaches no effect/ui; `/<module>/logic`, for a screen, gives the logics
  and the queries and Commands whose layers the interface provides. The entry for an interface with
  no screen comes with that interface.
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/application/public/…`
  alone. Only `queries/`, `commands/` and `logic/` import `effect/ui`, and none of its subfolders (a
  renderer, its kit, its test drivers).
- The kernel's part `api` holds the api's client and the union of the errors every call of it can
  end in, as the client raises them. One `ApiClient` is one user: an interface that serves several
  builds one for each.
- A file of `queries/` ends in `.query`, of `commands/` in `.command` (effect/ui's `Command`), of
  `logic/` in `.logic`.
- A module is built by its lines in this folder's `package.json`: the `exports` entries and the alias.
