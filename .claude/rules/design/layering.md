---
paths:
  - "application/**"
  - "apps/**"
---

# Layering: models, ports and domain services

Words: [glossary.md › Architecture
language](../../../docs/knowledge/glossary.md#architecture-language).
The rules a service calls: [domain-rules.md](domain-rules.md); its writes and sends:
[writes-and-sends.md](writes-and-sends.md); above it: [use-cases.md](use-cases.md),
[handlers.md](handlers.md).

## Ports and domain services

### model-imports-only-utils
- **Subject:** what a model imports of another model.
- **Requirement:** only its `.util` file, save a model it holds as a field it never writes; a
  port may `import type` another model.
- **Purpose:** a `.util` file is a leaf that imports only `effect`, so a model takes another's
  id without its class and its rules.

### port-speaks-the-domain
- **Subject:** the values and errors of a port, or of a service over a client that has none.
- **Requirement:** the domain's words, never a client's type or error
  ([failures](../effect/failures.md)); the client's answer decoded through the module's own
  schema, so a field it leaves out fails as the service's typed error.
- **Purpose:** the domain names no client, so another implementation fits the same port.

### store-owns-its-records
- **Subject:** a store, `<Model>Store` ([its role](service-roles.md#service-named-by-its-role)).
- **Requirement:** it owns its model's records for every caller above it: the reads a rule needs
  and the plain reads and writes a service above it hands on for a handler (a list, a create, a
  record by key with its `*NotFoundError`), coding the rows through `RowCodec` over the model
  ([row-codec.md](../drizzle/row-codec.md); no port between,
  [why](../effect/services.md#services)). It sees the repositories, its ports, the clock,
  `SecureRandom`, `Digest` and `Transaction`; never another model's store, its
  module's `queues/` or `adapters/` but as the blocks below say ([composition.md](composition.md)),
  save a `Controller`, which reads its aggregate's stores as
  [one-controller-per-aggregate](service-roles.md#one-controller-per-aggregate) says. It holds
  no rule: a policy, a cost or a move is called by the services composed over it (an
  `Aggregator`, a `Dispatcher`, a `Limiter`, a `Meter`), and its write takes the record's fields
  as they are derived there.
- **Purpose:** each record has one owner every caller goes through, so a change of the model's
  row lands in one service, and a change of a rule in the service that calls it.

### composed-service-reaches-records-through-the-store
- **Subject:** a service composed over `<Model>Store`.
- **Requirement:** it holds the purpose it adds and reaches the model's records only through
  `<Model>Store`, a repository only for what it adds.
- **Purpose:** each row has one owner.

### aggregator-writes-its-models
- **Subject:** an aggregate of two models or more, each with its `<Model>Store`, that more than
  one service above them writes (Aggregate in
  [the glossary](../../../docs/knowledge/glossary.md#architecture-language)).
- **Requirement:** a `<Root>Aggregator` over those stores and `Transaction` writes the
  records of the models under the root, with a root's write that commits with them, and no other
  service does; a write of the root alone stays its `<Model>Store`'s. Each method is an act of
  the aggregate, [applies its rules](domain-rules.md#method-applies-its-own-rules) and commits its
  writes in one transaction. The services above it read through the `<Model>Store`s and keep
  the command's order: another module's check, the sends, interruption.
- **Purpose:** every write to the aggregate is listed in one file, so its invariant holds
  whichever command writes it.

### role-service-is-the-last-grouping
- **Subject:** the last grouping of a module's logic, which handlers and use cases share.
- **Requirement:** a service of a role over the stores and the aggregator (a `Controller`, a
  `Dispatcher`, a `Replier`, …, [service-roles.md](service-roles.md#service-named-by-its-role)):
  it composes the module's services, rules, `Transaction` and what one process provides, the
  api's its queues' classes (`<Message>Queue`), the workers' its `.llm` file, each admitted by an
  override of its own file, its path excluded from the services' override
  ([architecture.md › Add a module](../../../docs/knowledge/architecture.md#add-a-module)), and
  calls no use case.
- **Purpose:** each such service holds what one process provides for its module, and no flow
  above it holds the module's rules, transaction or sends; a use case adds only what spans
  modules' writes: their order, and the event a fact raises for another module after the call,
  a check of another module before the flow staying the service's that its entry exports
  ([decision](../../../docs/knowledge/decisions.md#the-chats-work-in-its-services)).
