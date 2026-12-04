---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: symbols

Files: [naming.md](naming.md). Whether a name passes: [name-and-body.md](name-and-body.md).

## Symbols

### type-names
- **Subject:** a type's name.
- **Requirement:** `PascalCase` `<Name><Role>`: `<Model><Problem>Error`, a port's
  `<Port><Problem>Error`, a module's `<Module>Error` over them
  ([error-classes.md](../effect/error-classes.md#module-error-with-reasons)), `<Model>Service`
  (`<Aspect><Model>Service` composed over it) or, for one operation of no model, that operation; the
  last grouping before a handler or use case is `<Verb><Model>Service`, its main method `<verb>`,
  the verb it names, any other named for its own act in the model's words; a use case is
  `<Verb><Object>UseCase`, its one method `<verb>`.
- **Purpose:** the role in a name says what kind of unit a caller holds.

### method-argument-types-from-the-model
- **Subject:** the type of an object a domain service's method takes.
- **Requirement:** it comes from its model: new or changed fields are a variant
  (`typeof Order.jsonCreate.Type`, `typeof Order.jsonUpdate.Type`), a where the model's one
  `<Model>Where`, which a method narrows in place (`SetRequired<OrderWhere, 'customerId'>`, a
  `Pick`). Only what neither gives is a type of its own, `<Model><Method>` with the argument's
  role when the method takes two (`OrderCreate`, `OrderUpdateWhere`).
- **Purpose:** the model's field list stays the one author of every shape a method takes.

### verb-marks-the-kind-of-work
- **Subject:** a function's name.
- **Requirement:** verb-first, and the verb marks the kind of work, by the list below.
- **Purpose:** a reader tells a pure function, a write and a read apart by the verb alone.

- `create<Thing>`: a factory that takes dependencies and assembles them, or a write that takes
  a new record's fields and stores it (a domain service's `create`, a use case's step over it);
- `layer<Variant>`: a static building one variant of a service's `Layer`; a `Layer` that runs
  work is named for it;
- `build` / `ensure`: a pure function that derives a value or guards an invariant; a pure
  transition, a static of `<Model>Move`, is named for the move, as a verb (`start`, `complete`,
  `fail`), which wins over this list;
- `generate`: an impure function that makes a fresh value; `is` / `has`: a predicate;
- `getOne` / `getMany`: a domain service's read over a `where`, returning the records or their
  `*NotFoundError`; `get<Payload>` a payload a record's store holds (its bytes), or its
  `*NotFoundError`; `delete<Payload>` that payload's removal, the record's left to its owner;
- `list`: a domain service's read by the user alone, with no `where`, of the set a user browses;
- `select<One|Many>` / `insert` / `update` / `delete`: a repository's; `update` never creates.

### job-names
- **Subject:** a job's name.
- **Requirement:** `<Verb><Object>` in the glossary's words for the work it asks of its worker
  (`ShipOrder`), never after a method, its queue or one step of the work; its queue
  (`ship-order`), its `<Job>Queue` and the handler that ends it (`shipOrder`) take that name.
- **Purpose:** one name follows the work from its sender to its handler.

### event-names
- **Subject:** an event's name.
- **Requirement:** `<Object><PastVerb>` for the fact its sender's commit made true
  (`OrderShipped`), never after a listener or the work one does; its queue (`order-shipped`),
  its `<Event>Queue` and its handler (`OrderShippedHandler.handle`) take that name, the
  handler's id in its queue's `QueueWorker` named for its own work (`notifyCustomer`).
- **Purpose:** the sender names a fact and never its listeners.

### constant-names
- **Subject:** any other constant.
- **Requirement:** `camelCase`, `as const` for literal objects and arrays; a `Layer` constant is
  `PascalCase`, `<Service><Variant>` for a service declared elsewhere.
- **Purpose:** a `Layer` reads as the service it provides, a value as a value.

### test-layer-names
- **Subject:** a test-only layer.
- **Requirement:** it ends in `Test`: a fake `<Service>Test`, a model's real services over fakes
  `<Model>Test` (`layer<Model>Test(…)`). A stateful fake `<verb><Thing>()` returns
  `{ <handle>, layer }`.
- **Purpose:** the name tells a test's layer from one a process runs.
