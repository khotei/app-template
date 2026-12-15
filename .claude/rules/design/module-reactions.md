---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: a sync call or an event, an ordered flow a use case

What `make check` cannot see, so review refuses it; the rest of what it refuses:
[modules.md](modules.md).

### reaction-is-an-event
- **Subject:** a module's reaction to another module's fact.
- **Requirement:** it listens to an event the fact's module sends after its commit, a send that
  names no listener.
- **Purpose:** a second module listens without a change to the sender, whose flow does not wait
  for the reaction ([decision](../../../docs/knowledge/decisions.md#events-as-queue-messages)).

### ordered-flow-is-a-use-case
- **Subject:** a flow that orders two modules' writes.
- **Requirement:** one use case, run synchronously, never a chain of events; each module's call
  commits in its own transaction, none spans two modules. A check another module answers before
  one module's flow is no use case: that module's facade service calls it
  ([sync-call-or-event](#sync-call-or-event)), then its own flow.
- **Purpose:** one path from the request to the last write, debuggable without following an
  event. Decision:
  [Use cases above the modules](../../../docs/knowledge/decisions.md#use-cases-above-the-modules).

### sync-call-or-event
- **Subject:** how a module reaches another module's work.
- **Requirement:** a synchronous call of the other's top-level service, through its
  facade, when the caller needs the answer in its own flow and the callee's failure may fail the
  caller (an order waits on its payment's answer); otherwise an event the other listens to.
- **Purpose:** "Use synchronous calls when the SLA is tight and failure coupling is acceptable;
  use events to decouple"
  ([modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)):
  a call ties the caller to the callee's latency and failures, which only a flow that needs the
  answer should pay.
