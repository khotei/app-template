---
paths:
  - "**/*.ts"
---

# Effect: layers

The services they build: [services.md](services.md); a client's settings:
[layers-clients.md](layers-clients.md).

## Layers

### layer-provides-its-dependencies
- **Subject:** a service's layers.
- **Requirement:** statics on the class. `static readonly layer` closes the service: it provides
  the services it is composed over, its repositories, the transaction and the services of other
  modules it reads, each by its own `layer`; a layer two of them hold builds once in one graph.
  `static readonly layerNoDeps` is the same build with every dependency open, which a service's
  test gives repository doubles, or a process a wrap. A
  service that yields nothing has `layer = Layer.effect(this, this.make)` alone, never a
  `layerNoDeps` equal to it.
- **Applicability:** a port's implementation a process picks (what a module's `adapters/` and
  `queues/` declare), a platform service and a client stay open through every `layer` over them;
  a service another module's entry exports is closed as the module's own are. The first two sit past
  the import guard of a module's `services/`
  ([architecture.md › Dependency rules](../../../docs/knowledge/architecture.md#dependency-rules)),
  and a client is built by an app's layer on its settings, or by its root where only the host knows
  it, a database's or bucket's client over Alchemy's binding
  ([decision](../../../docs/knowledge/decisions.md#clients-from-the-context)); the process picks
  the real port's implementation or a test's double.
- **Purpose:** the wiring sits with the service, so no app root repeats the services' graph: the
  Effect team's `layerNoDeps` with a `layer` over it, `20_layer-composition.ts` in
  `repos/effect/ai-docs/src/01_effect/03_services/` and `10_basics.ts` in
  `repos/effect/ai-docs/src/40_sql/` ("Provide the layers locally, so lots of messy wiring
  doesn't need to happen in the 'main' entrypoint").

```ts
static readonly layerNoDeps = Layer.effect(this, this.make)
static readonly layer = this.layerNoDeps.pipe(
  Layer.provide([OrderRepository.layer, StockStore.layer, Transaction.layer]),
)
```

### handler-group-provides-its-services
- **Subject:** where an app's services and the platform are provided.
- **Requirement:** the api's routes (`<App>ServicesLayer` beside `<App>RoutesLayer`) and the
  app's queues (`.provide(…)` at the end of `<App>Queues`' one chain) provide the `layer` of each
  service their handlers read; the routes stay open, as a `layerNoDeps` is, for a handler's test
  to give `Layer.mock` of its service; a queue's handler is tested alone over one. The app's root
  provides the platform only: the database's client, the queues' sends, the assistant.
- **Purpose:** each service closes its own module, so no root repeats the services' graph
  (`70_project-structure.ts`: an entry "provides platform Layers only"), and a handler's test
  reaches no repository.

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
  ([decision](../../../docs/knowledge/decisions.md#clients-from-the-context)). A middleware's
  layer is a constant `<Service>Layer` in `<folder>-middleware.layer.ts`, as the guard of the
  contract file declaring it refuses the module's entry the layer reads.
- **Purpose:** a separate file would import the class while the class referenced it, a cycle.

### provide-from-the-nearest-dependency
- **Subject:** how layers are provided to each other.
- **Requirement:** chain `Layer.provide` from the nearest dependency outward;
  `Layer.provide([a, b])` only for siblings that cannot feed each other. `Layer.provideMerge`
  only for the client a caller opens transactions on (`DatabaseClientTest`) and a test layer that
  merges what its cases read.
- **Applicability:** one is the workers' pool, which each `HandledQueue.poll` builds services on.
- **Purpose:** `Layer.provideMerge` publishes internals; a chain reads in the order layers build.
