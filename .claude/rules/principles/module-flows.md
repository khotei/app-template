---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/queues/**/*.ts"
  - "e2e/**/*.ts"
  - "scripts/**/*.ts"
---

# Flows between modules: a call or an event, one use case

### sync-call-or-event
- **Subject:** how one module's flow reaches another module's work. A listener is the work one
  module does on another module's event.
- **Requirement:** a synchronous call of a service the other module publishes, when the caller's
  flow needs the answer or must not finish without the work (an order waits on its payment's
  answer; a paid call's usage is recorded with the call). Otherwise an event: the module whose fact
  it is sends it, and the other module listens.
- **Applicability:** a module's own flow reaching another module; the caller of a synchronous call
  takes the callee's latency and failures as its own.
  - A command whose own writes span both modules in an order is not covered here.
  - When the event is sent and what it is named are not decided here.
- **Purpose:** a call ties the caller to the callee's latency and failures, a cost only a flow that
  needs the answer should pay; an event lets a second module listen with no change to the sender,
  whose flow does not wait.
- **Tier:** strict

### cross-module-flow-is-one-use-case
- **Subject:** a command whose own writes span two or more modules in an order (place an order,
  then reserve its stock), wherever its calls are written: a handler, a module's service, a chain
  of events. Its use case sits above the modules and orders their writes in one request or
  delivery.
- **Requirement:** one use case runs it synchronously, called only by a handler: it calls each
  module's published unit in turn (a module's own use case included), holds only the order of
  those calls, and calls no other use case above modules; no transaction spans two modules.
- **Applicability:** writes of two or more modules that must happen in order within one request or
  delivery.
  - No such flow: a read alone; a check another module answers before one module's own flow; a
    record another module keeps of the caller's own work (the usage of a paid call); independent
    listeners of one event, each committing alone.
  - What each module's call holds (its rules, its transaction, its events) is that module's own
    flow, not decided here.
  - A step that must undo an earlier module's write is the use case's explicit compensation.
  - Writes that must never disagree, even for a moment, are one aggregate in one module: a need for
    one transaction over two modules means the line between them is misplaced, settled by moving
    a model.
- **Purpose:** a flow over modules has one path from the request to the last write, debuggable
  without following events; each rule stays with its module, and no transaction couples two
  modules' tables, so a module can be extracted without unpicking a shared commit.
- **Tier:** strict
