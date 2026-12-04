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
  names no listener; a job carries work its sender asks for and settles (a slow call, a retry),
  never a reaction to another module's write.
- **Applicability:** a fact whose refused send its sender settles (it fails the fact's record)
  may stay an event where the owner names it so
  ([decision](../../../docs/knowledge/decisions.md#jobs-as-queue-messages)).
- **Purpose:** a second module listens without a change to the sender, whose flow does not wait
  for the reaction.

### ordered-flow-is-a-use-case
- **Subject:** a flow that needs an order or one transaction over modules.
- **Requirement:** one use case, run synchronously, never a chain of events.
- **Purpose:** one path from the request to the last write, debuggable without following an
  event. Decision:
  [Use cases above the modules](../../../docs/knowledge/decisions.md#use-cases-above-the-modules).
