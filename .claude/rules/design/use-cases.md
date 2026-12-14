---
paths:
  - "application/**"
  - "apps/**"
---

# Use cases

### use-case-is-what-a-handler-calls
- **Subject:** which flow is a use case.
- **Requirement:** what a handler calls, and only a handler: an order over modules, or one
  service's call with an entry's steps around it (the read of the record it takes, the event its
  fact raises), never that read alone or a handling's end.
- **Purpose:** a flow over modules has one home, and a unit of no purpose of its own is not made.

### use-case-is-a-service
- **Subject:** the form of a use case.
- **Requirement:** a `Context.Service`, `<Verb><Object>UseCase`, with one method, `<verb>`, by
  default; it has more methods when its logic is complex enough to split, each named for its own
  act. Its `make` yields the services, ports, `Transaction` and queues' classes it composes,
  and its layers are as [effect/layers.md](../effect/layers.md) says.
- **Purpose:** services are how the Effect team structures behaviour, "modular, testable, and
  maintainable" (`repos/effect/LLMS.md › Writing Effect services`): a handler requires the use
  case alone, and a test or a wrap stands in for it by its tag. Decision:
  [Use cases as services](../../../docs/knowledge/decisions.md#use-cases-as-services).

### use-case-holds-only-its-flow
- **Subject:** what a use case holds.
- **Requirement:** only its flow: the calls' order and its sends. It reads and writes through
  domain services, never a repository: a read, a write or a rule no service offers goes to its
  service or model, and a step two use cases share is a service's method; it holds no rule and
  calls no use case. It opens no transaction over modules: each module's call commits in that
  module's own, and a step that must undo another's write is the flow's own compensation.
- **Purpose:** one path from the request to the last write, each rule kept in the unit that owns
  it, and "Transactions are local to a module"
  ([modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/),
  [decision](../../../docs/knowledge/decisions.md#use-cases-above-the-modules)).

### sets-in-one-batch-call
- **Subject:** a read or a delete of a set, and the model a use case returns.
- **Requirement:** read or delete a set through one batch call, never one call per id; return a
  model as is.
- **Purpose:** one statement serves the set, and the model's wire shape is the api's to add.
