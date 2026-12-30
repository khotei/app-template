---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Flows at a boundary: the handler, one unit per actor

### transport-stays-in-the-handler
- **Subject:** the boundary between a transport and the application: the handler that receives
  the transport, and every unit below it, which may not know what called it. A transport is an
  HTTP request, a delivered message, a CLI command or a scheduled job; the wire is the encoded form
  it carries; the handler is the unit that holds one transport. The contract is the declared
  description of a transport's surface (its routes, inputs, outputs and errors), from which its
  clients may be generated.
- **Requirement:** the handler holds all of the transport and nothing else.
  - It decodes the input.
  - It makes at most one call into the application: one service's method, or one use case.
  - Before that call it makes at most one read: the read that resolves what the caller names (a
    record by the user it belongs to, or a command's target by its name).
  - It maps the outcome to its transport (a status, a logged skip, the shape on the wire). An
    unexpected failure is left to the transport's own failure path (an error response, a
    redelivery).

  Below the handler, no unit knows what called it: no request, status or inbound message, nor
  whether this handling is a redelivery or a repeat of the same request.
- **Applicability:** every handler of every transport.
  - A handler that only returns what the transport's own pipeline already resolved (the caller a
    middleware recognised) makes no call: no rule can sit in it.
  - A delivered event with several independent listeners (no order between them, no value passed
    from one to another) takes one call per listener, each ended on its own. Listeners that must
    run in order are one flow over them, taken by one call.
  - A wire shape is mapped only where it differs from the model (`OrderMapper.build(order)`);
    otherwise the model is returned as it is.
  - It does not hold for a failure whose transport answer is declared on the error or on the
    contract, nor for where each failure is settled.
  - Code that wires the handlers once at start is no handler. A web framework's controller is a
    handler.
  - A command-line subcommand that runs as its own process is also that process's composition
    root (the code that assembles its units and starts it): it may assemble the units its one
    call needs.
- **Purpose:** a rule lives once, in the application, so one service serves an API, a worker and a
  script unchanged; a rule held in one handler is skipped by every other transport. What a
  request or a delivery makes of an outcome has one home, and a reviewer judges a handler as
  transport alone.
- **Tier:** strict: no rule in the handler, at most one application call and one resolving read
  before it, no transport known below it; form: where a wire shape is mapped.

### one-unit-per-actor-and-aggregate
- **Subject:** the reads and plain acts one actor makes on an aggregate: the unit that serves
  them, the handlers that call it, and any service added for one of its children. The actor is the
  kind of caller whose records a unit serves (a customer, an administrator).
- **Requirement:** each actor and aggregate root has one unit (`CustomerOrderController`:
  `getOrder`, `listOrders`, `listLines`, `renameOrder`, `cancelOrder`) that serves that actor's
  reads and plain acts on the root and its children (`renameOrder`) and forwards its commands
  (`cancelOrder`).
  - A new operation of that actor is a method of this unit, never a service per child.
  - Where the actor's records are its own (a customer's), every read it makes filters by the user
    the records belong to; an actor that reads every user's records (an administrator) filters by
    none. Where a missing root must fail as not found, the root is read first.
  - A plain act, one write statement with no rule but a making of its record that decides nothing
    else, is forwarded to its repository, after the root's read where one is made.
- **Applicability:** an aggregate that an actor's records make up; an aggregate no actor's records
  make up has no such unit. A command that orders more than one call (a check and a write, writes
  of several records, a send) is forwarded to its use case as one call; one whose writes span two
  modules is not: the handler calls its use case, after this unit's read where one is made. This
  unit is a service of its module, not a transport's controller.
- **Purpose:** every read and act of the actor passes the check of whose records they are in one
  unit, never in a handler, so no endpoint skips it, and a handler group depends on one unit per
  resource. A read that skips that filter serves one user's records to another, and a child read
  before its missing root answers an empty list where the caller is owed a not-found.
- **Tier:** strict: every read of an actor's own records filters by the user they belong to, and
  a root that must fail as not found is read first; form: one unit per actor and root, a new
  operation a method of it, a plain act forwarded through it.
