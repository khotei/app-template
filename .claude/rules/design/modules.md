---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: what review refuses

What `make check` cannot see, so review refuses it. The imports review refuses:
[module-imports.md](module-imports.md); a reaction and an ordered flow:
[module-reactions.md](module-reactions.md).

### decision-read-before-an-exception
- **Subject:** an exception argued to a block of this rule.
- **Requirement:** read its decision in `docs/knowledge/decisions.md` first.
- **Purpose:** the decision says why the boundary holds and what its reversal breaks.

## A name past another module's contract

### contract-exports-by-name
- **Subject:** a module's contract entry, `@app-template/application/<module>/contract`.
- **Requirement:** it exports by name what a reader outside the module takes today: from
  `domain/` an id, a model, an error, the group a wire shape reads; from `services/` a top-level
  service, each one operation over the module's own words that hides its inner shape (its
  models' services, rules and rows). Never `export *`, the domain's or the services' index, a rule
  group, a helper or an inner service; a name a new reader needs is added there first. It is the
  one path a `domain/` and the API contract may take; Biome holds the files it may re-export.
- **Purpose:** another module couples to the contract alone, the lowest integration strength
  ([contract coupling](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)):
  a module that changes often keeps that strength low, so a change inside it reaches no reader
  ([dimensions](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/),
  [balance](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/),
  [modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)).

```diff
- export * from '#billing/services/index'                    // its inner services and rows too
+ export { Billing, BillingNotFoundError } from '#billing/domain/billing.model'
+ export { ChargeOrderBilling } from '#billing/services/charge-order-billing.service'
```

### queues-entry-reads-them-alone
- **Subject:** a module's queues' entry, `@app-template/application/<module>/queues`.
- **Requirement:** it maps the module's `queues/<module>.queues.ts` alone, and only
  the app's list of queues (`@app-template/application/queues`) imports it; every
  other reader takes the module's entry.
- **Purpose:** the stack's static graph reads the messages without the services and the data
  layer the module's entry loads.

### other-layers-take-the-contracts-names
- **Subject:** what another module's layers take of a module.
- **Requirement:** only the names its contract exports, a top-level service among them, through
  the contract or the module's entry; never an inner service, a rule's group, a mapper or a
  namespace import (`import * as`).
- **Purpose:** a change inside a module reaches only the readers of the few names its contract
  lists. Decision:
  [Module contracts](../../../docs/knowledge/decisions.md#module-contracts).

## A service rule or a model in the kernel

### rules-and-models-stay-in-modules
- **Subject:** a check that refuses a write, a status move, a choice between outcomes or a domain
  model.
- **Requirement:** it belongs in a module's `domain/` or `services/`, even when every module
  needs it; an entity keeps only what the store enforces (a column, a check, an index), and a
  kernel part's `.model` file only the errors the part fails with.
- **Purpose:** the kernel is the app's tools and data, and the vocabulary is the domain's.
  Decisions: [One kernel](../../../docs/knowledge/decisions.md#one-kernel),
  [The data at the centre](../../../docs/knowledge/decisions.md#the-data-at-the-centre).

## Another module's rule copied

### rule-called-never-copied
- **Subject:** a rule another module owns.
- **Requirement:** it is called through a use case or the top-level service its module's contract
  exports, never repeated, though a module may read and write any record. The test: if the
  owner changes the rule, must this module change too? Yes: one rule, call it. No: two rules that
  only look alike, each kept by its module.
- **Purpose:** a rule kept in one place changes in one place. Decision:
  [Records open, rules called](../../../docs/knowledge/decisions.md#records-open-rules-called).
