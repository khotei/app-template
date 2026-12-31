# application/ui/modules

What any interface does with the api, the web today and a terminal or a bot later: its models, its
repositories, the reads and the acts on a screen, the rules of what it shows, and their texts, over
`application/ui/kernel`, in the forms of the backend's `application/core/modules/`. It draws
nothing: an interface adds the components, with their state. An interface is its host, as a process
is the backend's: it closes the ports and starts up.

- A module `application/ui/modules/<type>/<module>/` takes the type of the backend module of its
  name; `api-failure`, which has none, is generic. It holds, each folder only where it has files:
  `domain/`, the models and their checks; `infra/`, the repository, which reads the module's model
  from the api's answer through `ApiCodec` of `application/ui/kernel/api-client`; `queries/` and
  `commands/`, the reads and the acts over effect/ui; `presentation/`, what the module tells its
  user in any interface, a bot's too: the texts, in files named `<subject>-text.ts`, and in a
  `.logic` the rules of what is shown, what the user may do now and what a failed call means to
  them. At its top stands its `index.ts` alone. `services/` comes with the first flow two Commands
  share.
- Order inside a module: `domain/` ← `infra/` ← `services/` ← `queries/` ← `commands/`, none of
  which imports `presentation/`; it imports `domain/` and, for the errors a call ends in, `infra/`.
  The first three import no other module's `index.ts` either, as it loads `effect/ui`.
- Of these `queries/`, `commands/` and a `.logic` alone import `effect/ui`, and none of its
  subfolders (a renderer, its kit, its test drivers), their tests aside: what an interface with no
  screen (a bot) calls, the models, the repositories and the texts, needs none of it.
- What a module takes from `@app-template/domain` is never exported again. A model derived from the
  domain's, as `interface-writes-only-what-none-defines` asks, is `Ui<Model>`, of its json variant,
  beside the contract's `Api<Model>`. The api is read as a database is, by `infra/` alone. An error
  is not declared: a repository's file exports the errors its calls end in, as the client raises
  them, a union for each method.
- A query or a Command that calls a repository takes as its `error` the union that repository's file
  gives for the method. An answer no model stands for is a struct in its query's file; a query
  that keeps no value of the api's answer (the user recognised as a page opens) calls the kernel's
  client as it is.
- A Command does a use case's work and is named for its act alone (`AskMessage`, no `UseCase`). It
  alone calls a service or a repository's write, a query a repository's read; an interface's
  component raises Commands and reads queries. The recognition of the user alone writes as a query,
  as all that needs a user waits for the one answer; it is never asked again by itself while
  something reads it.
- A text says what happened, in words any interface can say. What its user does next ("Reload the
  page.") is the interface's.
- The ports an interface closes, as `environment-comes-from-the-host` asks, are `HttpClient`, the
  api's address and, once a text shows a time, the time zone; `infra/` and the kernel read them.
- A module's one entry is its `index.ts` (`@app-template/ui/<module>`): the models and their checks,
  the services and the repository, the union of each of its methods and each class of them, the
  texts, the queries and Commands whose layers the interface provides, and what a `.logic` tells. It
  exports a class too that only an inferred type of an interface names (TS2883).
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/domain/<module>`,
  `#api-client` and, in `infra/` alone, `@app-template/api/…`, for the errors of the contract.
- A file of `queries/` ends in `.query`, of `commands/` in `.command` (effect/ui's `Command`).
