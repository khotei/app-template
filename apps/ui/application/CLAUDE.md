# ui/application

What any interface does with the api, the web today and a terminal or a bot later: its models, its
flows, its texts and a screen's state, over a kernel of its own. An interface adds its views and
its start-up.

- A module `apps/ui/application/<type>/<module>/` takes the type of the backend module of its name;
  `health`, which has none, is generic. It holds, each folder only where it has files: `domain/`,
  the model with its state, policies and refusals; `infra/`, what builds the model from the api's
  answer; `services/`, a flow with no screen; `texts/`, what the user reads; `queries/` and
  `commands/`, the reads and the acts over effect/ui; `logic/`, a screen's state with no view.
- Order inside a module: `domain/` ← `infra/` ← `services/` and `texts/` ← `queries/` ←
  `commands/` ← `logic/`. Of another module a file imports an entry.
- Entries: `/<module>` and `/<module>/domain` reach no effect/ui, so an interface with no screen
  takes them; `/<module>/logic`, for a screen, re-exports the logics and the queries and commands
  whose layers the interface provides. An alias `#<module>/*` names no type either.
- The core model of a module is the source, declared here and never taken from a backend's module:
  the api is read as a database is, and a view, a screen's state and a request's body are computed
  from the model. An answer no model stands for (a health check) is a struct in its query's file.
- Its tests aside, `apps/ui/application/` imports `effect` and, of the workspaces,
  `@app-template/application/public/…` alone. Only `queries/`, `commands/` and `logic/` import
  `effect/ui`, and none of its subfolders (a renderer, its kit, its test drivers). Nothing here
  names the DOM.
- The kernel's part `api` holds the api's client and the union of the errors every call of it can
  end in, imports no module, and leaves the `HttpClient` to the interface, as each sends in its own
  way.
- A file of `queries/` ends in `.query`, of `commands/` in `.command` (effect/ui's `Command`), of
  `logic/` in `.logic`; one of `texts/` or `services/` has no suffix, its folder naming the kind.
- A module is built by its lines in this folder's `package.json`: the `exports` entries and the alias.
