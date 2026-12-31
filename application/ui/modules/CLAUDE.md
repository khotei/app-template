# application/ui/modules

What any interface does with the api, the web today and a terminal or a bot later: its models, the
reads and the acts on a screen, the rules of what it shows, and their texts, over
`application/ui/kernel`, in the forms of the backend's `application/core/modules/`. It draws
nothing: an interface adds the components, with their state. An interface is its host, as a process
is the backend's: it closes the ports and starts up.

- A module `application/ui/modules/<type>/<module>/` takes the type of the backend module of its
  name; `api-failure`, which has none, is generic. It holds, each folder only where it has files:
  `domain/`, the models and their checks; `infra/`, a repository, where
  `api-call-derived-from-its-endpoint` asks for one; `queries/` and `commands/`, the reads and the
  acts over effect/ui, which call the endpoints of `@app-template/api/rest` through `ApiClient` of
  `application/ui/kernel/api-client`; `presentation/`, what the module tells its user in any
  interface, a bot's too: the texts, in files named `<subject>-text.ts`, and in a `.logic` the rules
  of what is shown, what the user may do now and what a failed call means to them. At its top stands
  its `index.ts` alone. `services/` comes with the first flow two Commands share.
- Order inside a module: `domain/` ← `infra/` ← `services/` ← `queries/` ← `commands/`, none of
  which imports `presentation/`; it imports `domain/` and, for the errors a call ends in, `infra/`
  and the type of a query. The first three import no other module's `index.ts` either, as it loads
  `effect/ui`.
- Of these `queries/`, `commands/` and a `.logic` alone import `effect/ui`, and none of its
  subfolders (a renderer, its kit, its test drivers), their tests aside: what an interface with no
  screen (a bot) takes, the models and the texts, needs none of it.
- What a module takes from `@app-template/domain` is never exported again. A model derived from the
  domain's, as `interface-writes-only-what-none-defines` asks, is `Ui<Model>`, of its json variant,
  beside the contract's `Api<Model>`, which satisfies it. An error is not declared: a query and a
  Command carry theirs (`<Query>.error`), and a part of them an interface keeps (the refusals of an
  ask) is a union in the Command's file.
- A Command of several calls (the user recognised as a page opens) is a `Command.Service` over the
  kernel's client, its `error` the kernel's `ApiError` with the endpoints' own.
- A Command does a use case's work and is named for its act alone (`AskMessage`, no `UseCase`). It
  alone calls a service or an endpoint that writes, a query one that reads; an interface's component
  raises Commands and reads queries.
- A text says what happened, in words any interface can say. What its user does next ("Reload the
  page.") is the interface's.
- The ports an interface closes, as `environment-comes-from-the-host` asks, are `HttpClient`, the
  api's address and, once a text shows a time, the time zone; the kernel reads the first two.
- A module's one entry is its `index.ts` (`@app-template/ui/<module>`): the models and their checks,
  the services, the texts, the queries and Commands whose layers the interface provides, the unions
  of errors beside them, and what a `.logic` tells. It exports a class too that only an inferred
  type of an interface names (TS2883).
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/domain/<module>`,
  `#api-client` and, in `infra/`, `queries/` and `commands/` alone, `@app-template/api/…`, the
  contract.
- A file of `queries/` ends in `.query`, of `commands/` in `.command` (effect/ui's `Command`).
