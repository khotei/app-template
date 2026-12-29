---
paths:
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Effect: service keys, layers as statics, provides, wraps

### service-key-is-unique-by-its-path
- **Subject:** the key of a service or of a context reference.
- **Requirement:** it is the package scope the project's instructions name, the folder path of
  the file that declares it from the repository's root, and its name:
  `'@<scope>/<folder>/<Name>'`.
- **Applicability:** Effect 4 services and references the codebase declares, those a test declares
  included; a library's keep the library's keys.
- **Purpose:** the context finds a service by its key string, so two services with one key share
  one slot without an error; a key built from the path is unique and says where to look.
- **Tier:** strict: no two keys equal; form: the path's spelling.

### layers-are-statics-of-their-service
- **Subject:** the name and the place of an Effect `Layer`, and of a program a host runs.
- **Requirement:** each `Layer` sits and is named by its kind:
  - a service of ours: statics of its class, `layerNoDeps = Layer.effect(this, <its
    construction>)` with every dependency open, and
    `layer = this.layerNoDeps.pipe(Layer.provide([...]))` closed over it, the construction being
    `this.make`, the class's `make` option, but for a plain value (a setting) and for a class that
    a library's or a generic's constructor builds, written in the `Layer`; a service whose every
    dependency stays open in every construction (it reads none, or only what the composition
    root provides: a client, a platform service, a per-stage setting, an implementation the
    process picks) has `layer = Layer.effect(this, <its construction>)` alone, never a
    `layerNoDeps` equal to it;
  - a variant of it (another implementation, a wrap, a setting read from configuration):
    `static layer<Variant>` (`layerMetered`, `layerFromConfig`), and `layer<Variant>NoDeps` for
    its open twin; its double that runs the work as it is, where tests in more than one file use
    it, or that holds the plain value a test hands it: `static layerTest`, a second one
    `layerTest<Variant>`; a setting given its value where it is provided
    (`Layer.succeed(ShopLimit, limit)`) needs no static;
  - a library's client: statics of a class of ours named for that client, one per source of its
    settings, the source named even where there is one (`GatewayClient.layerClientFromConfig`,
    `GatewayClient.layerClientFromToken(token)`, `QueueClient.layerClientFromEnvironment`);
  - a process's assembly: statics of one class of its own named for the process (`ShopApp.layer`,
    the same on every host; `layer<Host>` for a host's variant);
  - a `Layer` no class of ours owns (one for a service declared elsewhere, a library's or a
    contract's middleware, or the group a framework's builder returns): a constant beside the
    code that implements it, named for what it provides (`OrdersHandler`, `AuthMiddlewareLayer`,
    `LogLevelFromConfig`);
  - a part of a process's assembly that a test recomposes: a constant beside the class that
    assembles it (`ShopRoutesLayer`);
  - a test's `Layer` that no class outside the test owns (a double of a library's service, a layer
    of a service the test declares, an assembly of real `Layer`s over doubles), a double one test
    file or one test assembly builds for its own cases, unless it holds a plain value the test hands
    it, and a stub of answers several files share: a constant `<Subject>Test`, or
    `layer<Subject>Test(…)` when it takes options;
  - a `Layer` or a program that runs work: named for that work, never `run`.

  A static `Layer` whose construction takes options is a function of them (`layer(options)`).
- **Applicability:** Effect 4 `Layer`s. A service whose only closed construction is a wrap has no
  `layer`: the wrap's variant keeps its name (`layerMetered`) and is not renamed `layer`.
- **Purpose:** the wiring sits with what it builds, a variant beside its class needs no file that
  imports the class back (a cycle), a double sits with what it stands in for, and a runner's word
  never names what it runs.
- **Tier:** form

### provide-from-the-nearest-dependency
- **Subject:** how Effect `Layer`s are provided to each other.
- **Requirement:** a chain of `Layer.provide`, from the nearest dependency outward.
  `Layer.provide([a, b])` is only for siblings that cannot feed each other. `Layer.provideMerge`
  is only where the consumer also reads what it provides: a client it opens transactions on or
  builds services on per run, a test's `Layer` whose cases read what it merges, a composition root
  whose runner reads the same services.
- **Applicability:** Effect 4 `Layer`s. Services set side by side, none feeding another, are merged
  (`Layer.mergeAll`), which provides nothing.
- **Purpose:** `Layer.provideMerge` publishes internals, and a chain reads in the order `Layer`s
  build.
- **Tier:** form

### wrap-provides-the-same-tag
- **Subject:** a wrap of an Effect service.
- **Requirement:** it is a `Layer` of the same service's tag, built over the inner
  implementation's open construction (`Layer.provide(this.layerNoDeps)`): it reads that
  implementation by `yield*` and provides the tag again (`PaymentGateway.of({ … })`), so every
  holder of its `Layer` gets the wrapped service and the inner `make` stays unedited.
- **Applicability:** Effect 4 services wrapped for every holder. A unit composed over a service for
  some of its callers is a service of its own, under its own tag.
- **Purpose:** every holder of the wrapped layer gets the behaviour, and the inner implementation
  stays as it was tested; a wrap under another tag leaves every holder of the service's own tag
  unwrapped, with no error.
- **Tier:** strict: the wrap provides the same tag (another tag leaves its holders unwrapped);
  form: the `layerNoDeps` it is built over and the `.of` spelling.

```ts
static readonly layerNoDeps = Layer.effect(this, this.make)

static readonly layerMeteredNoDeps = Layer.effect(
  this,
  Effect.gen(function* () {
    const inner = yield* PaymentGateway
    const meter = yield* CallMeter
    const charge = Effect.fnUntraced(function* (payment: Payment) {
      yield* meter.record('charge')
      return yield* inner.charge(payment)
    })
    const refund = Effect.fnUntraced(function* (payment: Payment) {
      yield* meter.record('refund')
      return yield* inner.refund(payment)
    })
    return PaymentGateway.of({ charge, refund })
  }),
).pipe(Layer.provide(this.layerNoDeps))

// the only closed construction, so no holder reaches the gateway unmetered
static readonly layerMetered = this.layerMeteredNoDeps.pipe(Layer.provide(CallMeter.layer))
```
