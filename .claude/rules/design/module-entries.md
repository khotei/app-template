---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: a name past another module's entry

What `make check` cannot see, so review refuses it; the rest: [modules.md](modules.md).

### model-entry-exports-by-name
- **Subject:** a module's model entry, `<module>/domain/index.ts`,
  `@app-template/application/<module>/domain`.
- **Requirement:** the one path a `domain/`, the API contract and the web may take, which Biome
  holds. It exports by name, from the module's `domain/` files, only what a reader outside the
  module takes today (an id, a model, an error, the group a wire shape reads), from a model
  folder's `.model`, `-state` and `.util` files alone; never `export *`, a policy or a move group.
- **Purpose:** a reader of a model loads the domain's files alone, no service and no data layer,
  and couples to the published language only, the lowest integration strength
  ([contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)),
  kept low where the producer is volatile
  ([dimensions](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/),
  [balance](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)).

```diff
- export * from '#billing/domain/billing/billing.model'         // gives out its helpers too
+ export { Billing, BillingNotFoundError } from '#billing/domain/billing/billing.model'
```

### entry-exports-the-services-others-call
- **Subject:** a module's entry, `<module>/index.ts`,
  `@app-template/application/<module>`.
- **Requirement:** it exports by name, from their own files in `services/facade/`, the services
  another module, an app or a script calls, whatever their role ([naming.md ›
  `.service`](naming.md#files)), and a setting its caller provides
  ([modules.md](modules.md#layer-folders-by-entry-and-model)); its assistant and the types their
  methods take; never the domain, which the model entry exports, an inner service, a queue or a
  barrel; a supporting module's `<Model>Store` only when it is all other parts call. No service is
  made only to forward a call ([minimal.md › deletion-test](minimal.md#deletion-test)).
- **Purpose:** the entry carries the services and the data layer they load, so the model entry
  stays light for every model's reader, and a caller couples to one operation in the module's
  published types, not to its inner shape.

```diff
- export * from '#billing/services/index'                     // its inner services too
+ export { ChargeCaptureMessager } from '#billing/services/facade/charge-capture-messager.service'
```

### entry-changes-by-addition
- **Subject:** a change to what a module's entry or model entry exports.
- **Requirement:** an export changes by addition; a removal or a signature change names every
  reader in its commit.
- **Purpose:** "Prefer additive evolution of contracts and events"
  ([modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)):
  a reader keeps working, and one that must change is listed where the change lands.

### queues-entry-reads-them-alone
- **Subject:** a module's queues' entry, `@app-template/application/<module>/queues`.
- **Requirement:** it maps `<module>/queues/index.ts`, which exports by name the module's events and
  queues from their files, and only the wiring imports it: the app's list of queues
  (`@app-template/queues`), the app's one chain of queues in `apps/queues` and a use case's
  send.
- **Purpose:** the stack's static graph reads the messages without the services and the data
  layer the entry loads.

### other-layers-take-the-entries-names
- **Subject:** what another module's layers take of a module.
- **Requirement:** only the names its entries export: the entry, the model entry, the queues'
  entry and, in tests, `/testing` (`<module>/__tests__/testing/index.ts`); never one of its files,
  a rule's group, a mapper or a namespace import (`import * as`).
- **Purpose:** a change inside a module reaches only the readers of the few names its entries list.
  Decision: [Module contracts](../../../docs/knowledge/decisions.md#module-contracts).
