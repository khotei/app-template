---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: a reaction is an event, an ordered flow a use case

What `make check` cannot see, so review refuses it; the rest of what it refuses:
[modules.md](modules.md).

### reaction-is-an-event
- **Subject:** a module's reaction to another module's fact.
- **Requirement:** it listens to an event the fact's module sends after its commit, a send that
  names no listener.
- **Purpose:** a second module listens without a change to the sender, whose flow does not wait
  for the reaction ([decision](../../../docs/knowledge/decisions.md#events-as-queue-messages)).

### ordered-flow-is-a-use-case
- **Subject:** a flow that needs an order over modules.
- **Requirement:** one use case, run synchronously, never a chain of events; each module's call
  commits in its own transaction, none spans two modules.
- **Purpose:** one path from the request to the last write, debuggable without following an
  event. Decision:
  [Use cases above the modules](../../../docs/knowledge/decisions.md#use-cases-above-the-modules).
