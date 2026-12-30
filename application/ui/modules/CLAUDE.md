# application/ui/modules

What any interface knows of the api, the web today and a terminal or a bot later: its models and
its repositories, over `application/ui/kernel`, in the forms of the backend's
`application/core/modules/`. It imports no `effect/ui`: the reads, the acts, a screen's state and
its texts are `application/ui/headless`'s, over it. An interface is its host, as a process is the
backend's: it closes the ports and starts up.

- A module `application/ui/modules/<type>/<module>/` takes the type of the backend module of its
  name. It holds, each folder only where it has files: `domain/`, the models and their checks;
  `infra/`, the repository, which reads the module's model from the api's answer through `ApiCodec`
  of `application/ui/kernel/api-client`. `services/` comes with the first flow two Commands share.
- Order inside a module: `domain/` ← `infra/` ← `services/`.
- What a module takes from `@app-template/domain` is never exported again. A model derived from the
  domain's, as `interface-writes-only-what-none-defines` asks, is `Ui<Model>`, of its json variant,
  beside the contract's `Api<Model>`. The api is read as a database is, by `infra/` alone. An error
  is not declared: a repository's file exports the errors its calls end in, as the client raises
  them, a union for each method.
- The ports an interface closes, as `environment-comes-from-the-host` asks, are `HttpClient`, the
  api's address and, once a text shows a time, the time zone; `infra/` and the kernel read them.
- A module's one entry is its `index.ts` (`@app-template/ui/<module>`): the models and their checks,
  the services and the repository, the union of each of its methods and each class of them. It
  exports a class too that only an inferred type of `application/ui/headless` or of a view names
  (TS2883).
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/domain/<module>`,
  `#api-client` and, in `infra/` alone, `@app-template/api/…`, for the errors of the
  contract.
