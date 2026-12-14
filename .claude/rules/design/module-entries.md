---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: a name past another module's contract

What `make check` cannot see, so review refuses it; the rest: [modules.md](modules.md).

### contract-exports-by-name
- **Subject:** a module's contract, the folder `<module>/contract/` with two entries: `index.ts`,
  `@app-template/application/<module>/contract`, and `facade.ts`,
  `@app-template/application/<module>/contract/facade`.
- **Requirement:** `index.ts` is the one path a `domain/` and the API contract may take, which
  Biome holds. It exports by name, from the module's `domain/` files, only what a reader outside
  the module takes today (an id, a model, an error, a type of the integration, the group a wire
  shape reads), never `export *` nor the domain's index; a name a new reader needs is added
  there first.
- **Purpose:** a reader of a model loads the domain's files alone, no service and no data layer,
  and couples to the contract only, the lowest integration strength
  ([contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)),
  kept low where the producer is volatile
  ([dimensions](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/),
  [balance](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)).

```diff
- export * from '#billing/domain/billing.model'                 // gives out its helpers too
+ export { Billing, BillingNotFoundError } from '#billing/domain/billing.model'
```

### facade-exports-top-level-services
- **Subject:** a module's facade, `<module>/contract/facade.ts`.
- **Requirement:** it exports by name, from `services/<name>.service` files only, the module's last
  groupings another module calls (a `<Verb><Model>Service` or a service of one operation), whose
  input and output are the contract's types, never its inner models; never `export *`, the
  services' index or an inner service. No service is made only to forward a call
  ([minimal.md › deletion-test](minimal.md#deletion-test)). Another module's services take a
  module's service only from its facade, its domain only from `index.ts`.
- **Purpose:** the facade carries the services and the data layer they load, so `index.ts` stays
  light for every model's reader, and a caller couples to one operation in the contract's types,
  not to the module's inner shape.

```diff
- export * from '#billing/services/index'                     // its inner services too
+ export { ChargeOrderBillingService } from '#billing/services/charge-order-billing.service'
```

### entry-changes-by-addition
- **Subject:** a change to what a contract's `index.ts` or `facade.ts` exports.
- **Requirement:** an export changes by addition; a removal or a signature change names every
  reader in its commit.
- **Purpose:** "Prefer additive evolution of contracts and events"
  ([modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)):
  a reader keeps working, and one that must change is listed where the change lands.

### queues-entry-reads-them-alone
- **Subject:** a module's queues' entry, `@app-template/application/<module>/queues`.
- **Requirement:** it maps the module's `queues/<module>.queues.ts` alone, and only
  the app's list of queues (`@app-template/application/queues`) imports it; every
  other reader takes the module's entry.
- **Purpose:** the stack's static graph reads the messages without the services and the data
  layer the module's entry loads.

### other-layers-take-the-contracts-names
- **Subject:** what another module's layers take of a module.
- **Requirement:** only the names its contract's two entries export, through them; never its
  entry, an inner service, a rule's group, a mapper or a namespace import (`import * as`); and
  only a module the dependency list names
  ([architecture.md › Module dependencies](../../../docs/knowledge/architecture.md#module-dependencies)):
  a new dependency is a line in that list.
- **Purpose:** a change inside a module reaches only the readers of the few names its two entries
  list. Decision:
  [Module contracts](../../../docs/knowledge/decisions.md#module-contracts).
