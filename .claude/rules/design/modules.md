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
- **Requirement:** it is the one path a `domain/` and the API contract may take, which Biome
  holds. It exports by name, from the module's `domain/` files, only what a reader outside the
  module takes today (an id, a model, an error, the group a wire shape reads), never `export *`
  nor the domain's index: a rule group, a helper or a constant no outside reader takes stays out,
  and a name a new reader needs is added there first.
- **Purpose:** a module's entry opens it whole, its services and the data layer with them; the
  contract gives a model's reader the domain's files alone.

```diff
- export * from '#order/domain/order.model'                       // gives out its helpers too
+ export { Order, OrderNotFoundError } from '#order/domain/order.model'
```

### queue-messages-entry-reads-them-alone
- **Subject:** a module's queue messages' entry, `@app-template/application/<module>/queue-messages`.
- **Requirement:** it maps the module's `infrastructure/<module>-queue.messages.ts` alone, and only
  the app's list of queue messages (`@app-template/application/queues/messages`) imports it; every
  other reader takes the module's entry.
- **Purpose:** the stack's static graph reads the messages without the services and the data
  layer the module's entry loads.

### other-layers-take-the-contracts-names
- **Subject:** what another module's other layers take through its whole entry.
- **Requirement:** only the names its contract exports, never a service, a rule's group, a mapper
  or a namespace import (`import * as`).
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
- **Requirement:** it is called through a use case, never repeated, though a module may read and
  write any record. The test: if the owner changes the rule, must this module change too? Yes:
  one rule, call it. No: two rules that only look alike, each kept by its module.
- **Purpose:** a rule kept in one place changes in one place. Decision:
  [Records open, rules called](../../../docs/knowledge/decisions.md#records-open-rules-called).
