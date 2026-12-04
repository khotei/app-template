---
paths:
  - "**/*.ts"
---

# Effect: layers

The services they build: [services.md](services.md).

## Layers

### layer-provides-single-implementations
- **Subject:** a service's layers.
- **Requirement:** statics on the class. `static readonly layer` provides each dependency that
  has one implementation, the services it is composed over included, and leaves open the leaves
  that vary (a port, a client, a platform service, the transaction). A service composed over
  services builds its `layer` on `layerNoDeps`, every dependency open, which a process or test
  provides instead when it gives a wrap or a double of one of those services; one over leaves
  alone has `layer = Layer.effect(this, this.make)`, never a `layerNoDeps` equal to it.
- **Purpose:** no root repeats the services' graph in levels of provides
  ([decision](../../../docs/knowledge/decisions.md#composition-wrap-or-compose)).

```ts
static readonly layerNoDeps = Layer.effect(this, this.make)
static readonly layer = this.layerNoDeps.pipe(Layer.provide([OrderService.layer, StockService.layer]))
```

### root-provides-what-it-reads
- **Subject:** what a root provides.
- **Requirement:** only what its handlers and flows read.
- **Purpose:** the same layer value, given twice, builds once, so a root need not provide what a
  service's `layer` already carries.

### layer-variant-is-a-static
- **Subject:** a variant of a service's layer, and a layer for a service declared elsewhere.
- **Requirement:** a variant that closes a leaf, or wraps the service, is `static layer<Variant>`,
  a function when it takes options, in the service's file; a layer for a service declared
  elsewhere (a domain port) is a constant in the workspace that implements it
  ([naming-symbols.md](../design/naming-symbols.md#constant-names)).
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
  `<Event>Queue`'s URL aside; the kernel hands a library's client its settings, through its
  `layerConfig` if any:
  [tooling.md › Environment](../../../docs/knowledge/tooling.md#environment).
- **Purpose:** one place reads the environment, and a test builds a client from plain options.
