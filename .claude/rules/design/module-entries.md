---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: a name past another module's facade

What `make check` cannot see, so review refuses it; the rest: [modules.md](modules.md).

### model-entry-exports-by-name
- **Subject:** a module's model entry, `<module>/model.ts`,
  `@app-template/application/<module>/model`.
- **Requirement:** the one path a `domain/`, the API contract and the web may take, which Biome
  holds. It exports by name, from the module's `domain/` files, only what a reader outside the
  module takes today (an id, a model, an error, the group a wire
  shape reads), never `export *`, a policy or a move group.
- **Purpose:** a reader of a model loads the domain's files alone, no service and no data layer,
  and couples to the published language only, the lowest integration strength
  ([contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)),
  kept low where the producer is volatile
  ([dimensions](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/),
  [balance](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)).

```diff
- export * from '#billing/domain/billing.model'                 // gives out its helpers too
+ export { Billing, BillingNotFoundError } from '#billing/domain/billing.model'
```

### facade-exports-top-level-services
- **Subject:** a module's facade, `<module>/index.ts`, the module's entry,
  `@app-template/application/<module>`.
- **Requirement:** it exports by name, from their own files, the module's facades
  (`<Name>Facade`, [naming.md › `.facade`](naming.md#files)), its assistant, a meter over a
  client, a setting its caller provides (a `Context.Service` in `services/` with its
  `layerFromConfig`), the types their methods take, and `export *` of the model entry; never the
  domain, an inner service, a queue or a barrel. A supporting module's `<Model>Service` may be its
  facade, when its one writer of the aggregate is all other parts call. No service is made only to
  forward a call ([minimal.md › deletion-test](minimal.md#deletion-test)).
- **Purpose:** the facade carries the services and the data layer they load, so the model entry
  stays light for every model's reader, and a caller couples to one operation in the module's
  published types, not to its inner shape.

```diff
- export * from '#billing/services/index'                     // its inner services too
+ export { ChargeOrderBillingFacade } from '#billing/services/charge-order-billing.facade'
+ export * from '#billing/model'
```

### entry-changes-by-addition
- **Subject:** a change to what a module's facade or model entry exports.
- **Requirement:** an export changes by addition; a removal or a signature change names every
  reader in its commit.
- **Purpose:** "Prefer additive evolution of contracts and events"
  ([modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)):
  a reader keeps working, and one that must change is listed where the change lands.

### queues-entry-reads-them-alone
- **Subject:** a module's queues' entry, `@app-template/application/<module>/queues`.
- **Requirement:** it maps the module's `queues/<module>.queues.ts`, which re-exports its events
  by name, and only the wiring imports it: the app's list of queues
  (`@app-template/application/queues`), the worker's handlers and a use case's send.
- **Purpose:** the stack's static graph reads the messages without the services and the data
  layer the facade loads.

### other-layers-take-the-facades-names
- **Subject:** what another module's layers take of a module.
- **Requirement:** only the names its facade or its model entry exports; never one of its files,
  a rule's group, a mapper or a namespace import (`import * as`); and only a module the
  dependency list names
  ([architecture.md › Module dependencies](../../../docs/knowledge/architecture.md#module-dependencies)):
  a new dependency is a line in that list.
- **Purpose:** a change inside a module reaches only the readers of the few names its two entries
  list. Decision:
  [Module contracts](../../../docs/knowledge/decisions.md#module-contracts).
