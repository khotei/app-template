# ui/application

What any interface knows of the api, the web today and a terminal or a bot later: its models and
its repositories, over `ui/kernel`, in the forms of the backend's `application/`. It imports no
`effect/ui`: the reads, the acts, a screen's state and its texts are `ui/headless`'s, over it. An
interface is its host, as a process is the backend's: it closes the ports and starts up.

- A module `ui/application/<type>/<module>/` takes the type of the backend module of its name.
  It holds, each folder only where it has files: `domain/`, the models and their
  checks; `infra/`, the repository, which answers what the api did, typed as the module's model.
  `services/` comes with the first flow two Commands share.
- Order inside a module: `domain/` ← `infra/` ← `services/`.
- Of a module, the ids, the statuses, the checks and the policies are `domain/`'s, taken from its
  entry and never exported again. A model is declared here as `Ui<Model>`, made of the domain's json
  variant: the fields an interface shows, by the domain's names, as the contract's `Api<Model>` is
  all that is sent. The api is read as a database is, by `infra/` alone. An error is not declared: a
  repository's file exports the errors its calls end in, as the client raises them, a union for
  each method.
- The ports an interface closes, as `environment-comes-from-the-host` asks, are `HttpClient`, the
  api's address and, once a text shows a time, the time zone; `infra/` and the kernel read them.
- Entries: `/<module>/domain`, the models and their checks; `/<module>`, the services and the
  repository, the union of each of its methods and each class of them. Each entry exports a class
  too that only an inferred type of `ui/headless` or of a view names (TS2883).
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/domain/<module>`,
  `@app-template/ui-kernel` and, in
  `infra/` alone, `@app-template/api/…`, for the errors of the contract.
