---
paths:
  - "**/*.ts"
---

# Effect: services

Their functions: [functions.md](functions.md). Their layers: [layers.md](layers.md).

## Services

### service-is-one-of-five-kinds
- **Subject:** what is a `Context.Service`.
- **Requirement:** one of the five kinds below; anything else is a plain function or constant.
- **Purpose:** each kind is something only the context gives a holder: another implementation,
  one shared build, or a value provided to it.

- one a test or a second implementation stands in for: a port, a repository, `Transaction`, a
  queue's send (its class, `<Message>Queue`);
- a client, or a service over a leaf, its layer builds once for every holder: the database, a
  bucket, the API client;
- a value a caller provides to the calls under it: a middleware's to the handlers behind it
  (`HttpApiMiddleware`'s `provides`), a setting the owner sets per stage, which the app provides
  by its `layerFromConfig`, or a `Context.Reference` with a default for calls none is
  provided to, which a caller gives the calls it wraps by `Effect.provideService` and a unit far
  below reads with `yield*` (`yield* <Order>AuditSink` in a client's send: tsc requires no provide,
  so a missing one is the default's behaviour);
- a domain service ([layering.md](../design/layering.md)) or a use case
  ([use-cases.md](../design/use-cases.md#use-case-is-a-service)).
- a value with a default that a test provides lower or higher, a `Context.Reference` (a chat's
  context's limit of tokens).

### setting-by-who-knows-it
- **Subject:** a value code reads that is not its argument: a limit, a timeout, an address, a key.
- **Requirement:** the first that fits: ours (a limit, a model's name) → an argument, or a
  `Context.Reference` with its default; one the owner sets per stage (an allowance) → a
  `Context.Service` whose static `layerFromConfig` reads its `Config`, beside it; the stack's (an
  address, a queue's URL) → a binding in a Lambda, `AppEnv` in a process; neither's (a secret, a
  log level) → a `Config`. How each is read, with its example:
  [tooling.md › service-reads-its-settings](../workflow/tooling.md#service-reads-its-settings).
- **Purpose:** a `Config` of a value the stack knows binds the deployer's value into the Lambda.

### no-port-before-one-implementation
- **Subject:** a service over a client (a language model, a bucket).
- **Requirement:** no port in front of one implementation: it is its own class with its layer,
  and a test provides a layer of that class; a port comes with the second implementation.
- **Purpose:** a port over one implementation repeats its methods
  ([decision](../../../docs/knowledge/decisions.md#a-modules-layers)).

### service-method-requires-nothing
- **Subject:** the type of a service's method.
- **Requirement:** its effect requires nothing (`R` is `never`): what the method needs, the
  service's `make` yields once, at build.
- **Applicability:** a method handed an effect passes that effect's `R` through and adds none.
- **Purpose:** a requirement on a method leaks the service's dependencies to every caller: the
  Effect team's
  [Avoiding Requirement Leakage](https://effect.website/docs/requirements-management/layers/#avoiding-requirement-leakage)
  ("service operations should have the `Requirements` parameter set to `never`"), as the service
  of `repos/effect/LLMS.md › Writing Effect services` is typed.

### service-key-names-its-folder
- **Subject:** a service's key.
- **Requirement:** `'@app-template/<folder>/<Name>'`, `<folder>` its file's folder from the
  repository root.
- **Purpose:** the key says where to look.

### service-built-beside-its-declaration
- **Subject:** how a service is declared and built.
- **Requirement:** one built in a body beside its declaration is
  `Context.Service<Self, Shape>()(key, { make })`. A one-expression build
  (`HttpApiClient.make(…)`, `Ref.make(…)`) goes straight into `Layer.effect`.
- **Purpose:** the explicit `Shape` keeps the contract and its docs.
