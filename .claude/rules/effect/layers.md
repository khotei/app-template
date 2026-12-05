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
  `static readonly layerNoDeps` is the same build with every dependency open, which a test, or a
  process that gives a wrap, a double or another implementation of one, provides instead. A
  service that yields nothing has `layer = Layer.effect(this, this.make)` alone, never a
  `layerNoDeps` equal to it.
- **Applicability:** a port's implementation, a platform service and a client stay open through
  every `layer` over them: the first two sit past the import guard of a module's `services/`
  ([architecture.md › Dependency rules](../../../docs/knowledge/architecture.md#dependency-rules)),
  and a client is built from the settings by a process's entry or a Lambda's init
  ([decision](../../../docs/knowledge/decisions.md#clients-from-the-context)). A module's
  `<Module>EventQueue` and its assistant, each what its `infrastructure/` implements, stay open as a
  port's implementation does: the process picks the implementation, the real one or a test's
  double.
- **Purpose:** the wiring sits with the service, so no root repeats the services' graph: the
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

### root-provides-what-it-reads
- **Subject:** what a root provides.
- **Requirement:** only what its handlers and flows read, and what their layers leave open.
- **Purpose:** the same layer value, given twice, builds once, so a root need not provide what a
  service's `layer` already carries.

### layer-variant-is-a-static
- **Subject:** a variant of a service's layer, and a layer for a service declared elsewhere.
- **Requirement:** a variant that gives a dependency another implementation, or wraps the
  service, is `static layer<Variant>`, a function when it takes options, in the service's file;
  a layer for a service declared elsewhere (a domain port) is a constant in the workspace that
  implements it ([naming-symbols.md](../design/naming-symbols.md#constant-names)).
- **Purpose:** a separate file would import the class while the class referenced it, a cycle.

### provide-from-the-nearest-dependency
- **Subject:** how layers are provided to each other.
- **Requirement:** chain `Layer.provide` from the nearest dependency outward;
  `Layer.provide([a, b])` only for siblings that cannot feed each other. `Layer.provideMerge`
  only for the client a caller opens transactions on (`DbTest`) and a test layer that merges what
  its cases read.
- **Purpose:** `Layer.provideMerge` publishes internals, and a chain reads in the order the
  layers build.

### client-takes-settings-as-options
- **Subject:** how a client gets its settings.
- **Requirement:** a client of ours takes its settings as options and never reads `Config`, an
  `EventQueue` its queue's URL too; the kernel hands a library's client its settings, through its
  `layerConfig` if any:
  [tooling.md › Environment](../../../docs/knowledge/tooling.md#environment).
- **Purpose:** one place reads the environment, and a test builds a client from plain options.
