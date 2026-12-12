---
paths:
  - "**/*.ts"
---

# Effect: layers

The services they build: [services.md](services.md).

## Layers

### layer-provides-its-dependencies
- **Subject:** a service's layers.
- **Requirement:** statics on the class. `static readonly layer` provides the services the
  service is composed over, its repositories and the transaction, each by its own `layer`.
  `static readonly layerNoDeps` is the same build with every dependency open, which a test, a
  handler group, a per-message root, or a process giving a wrap or a double provides. A
  service that yields nothing has `layer = Layer.effect(this, this.make)` alone, never a
  `layerNoDeps` equal to it.
- **Applicability:** a port's implementation, a platform service and a client stay open through
  every `layer` over them: the first two sit past the import guard of a module's `services/`
  ([architecture.md › Dependency rules](../../../docs/knowledge/architecture.md#dependency-rules)),
  and a client is built by an app's layer on its settings, or by its root where only the host knows
  it, a store's client over Alchemy's binding
  ([decision](../../../docs/knowledge/decisions.md#clients-from-the-context)). A module's
  queues' sends and its assistant, what `queues/` and `adapters/` declare, stay open as a
  port's implementation does: the process picks the real one or a test's double.
- **Purpose:** the wiring sits with the service, so no app root repeats the services' graph: the
  Effect team's `layerNoDeps` with a `layer` over it, `20_layer-composition.ts` in
  `repos/effect/ai-docs/src/01_effect/03_services/` and `10_basics.ts` in
  `repos/effect/ai-docs/src/40_sql/` ("Provide the layers locally, so lots of messy wiring
  doesn't need to happen in the 'main' entrypoint").

```ts
static readonly layerNoDeps = Layer.effect(this, this.make)
static readonly layer = this.layerNoDeps.pipe(
  Layer.provide([OrderRepository.layer, StockService.layer, Transaction.layer]),
)
```

### handler-group-provides-its-services
- **Subject:** where an app's services and their leaves are provided.
- **Requirement:** an `HttpApiBuilder.group` provides the services it reads by their
  `layerNoDeps`, as do the worker's queue handlers (`.provide(…)` of the app's chain); the app's
  root provides only the leaves they leave open.
- **Purpose:** domain wiring sits beside its reader, the environment in the root, each provided
  at one site, so a reader sees which site serves whom.

### layer-variant-is-a-static
- **Subject:** a variant of a service's layer, and a layer for a service declared elsewhere.
- **Requirement:** a variant that gives a dependency another implementation, or wraps the
  service, is `static layer<Variant>`, a function when it takes options, in the service's file;
  a layer for a service declared elsewhere (a domain port) is a constant in the workspace that
  implements it ([naming-symbols.md](../design/naming-symbols.md#constant-names)).
- **Applicability:** a client's class holds each host's layer of its client as a static
  (`<Client>.layerClientFrom<Source>`, a library's `PgClient` included); `<App>App` holds its
  `layer`, the same on every host, its host variants `layer<Host>`, and `<work><Host>` where a
  host's run is a program, never `run`, which names Alchemy's and Effect's runners. A Lambda's
  layer is a constant `<App>AppLambda` beside its function in the stack, as an app cannot resolve
  Alchemy's tags, built on `layer`, never a host variant: Alchemy runs its init at the plan, on
  Bun, so it opens nothing and reads no `Config` the stack owns, bound from the deployer's shell
  ([decision](../../../docs/knowledge/decisions.md#clients-from-the-context)).
- **Purpose:** a separate file would import the class while the class referenced it, a cycle.

### provide-from-the-nearest-dependency
- **Subject:** how layers are provided to each other.
- **Requirement:** chain `Layer.provide` from the nearest dependency outward;
  `Layer.provide([a, b])` only for siblings that cannot feed each other. `Layer.provideMerge`
  only for the client a caller opens transactions on (`DatabaseClientTest`) and a test layer that
  merges what its cases read.
- **Purpose:** `Layer.provideMerge` publishes internals; a chain reads in the order layers build.

### client-takes-settings-from-its-caller
- **Subject:** how a client gets its settings.
- **Requirement:** a client of ours takes its settings as options, or as `Config` values its
  caller names (`static layerConfig(url: Config.Config<string>)`), never a key of its own; a
  library's client is built through its own `layerConfig` where it has one:
  [tooling.md › Environment](../../../docs/knowledge/tooling.md#environment).
- **Purpose:** a client stays generic, the app's layer names the variable, and a test builds a
  client from plain options or a `ConfigProvider`.
