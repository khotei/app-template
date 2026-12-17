---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Flows at a boundary: the handler, one unit per actor, argument shapes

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
- **Requirement:** each actor and aggregate root has one unit (`CustomerOrderController`: `getOne`,
  `list`, `getLines`, `cancel`) that serves that actor's reads and plain acts on the root and its
  children.
  - A new operation of that actor is a method of this unit, never a service per child.
  - Where the actor's records are its own (a customer's), every read it makes filters by the user
    the records belong to; an actor that reads every user's records (an administrator) filters by
    none. Where a missing root must fail as not found, the root is read first.
  - A plain act, one call of one service of its module, is forwarded to that service.
- **Applicability:** an aggregate that an actor's records make up; an aggregate no actor's records
  make up has no such unit. A command that orders more than one call (a check and a write, writes
  of several records, a send) is not forwarded through this unit: the handler calls that command's
  own service after this unit's read. This unit is a service of its module, not a transport's
  controller.
- **Purpose:** every read and act of the actor passes the check of whose records they are in one
  unit, never in a handler, so no endpoint skips it, and a handler group depends on one unit per
  resource. A read that skips that filter serves one user's records to another, and a child read
  before its missing root answers an empty list where the caller is owed a not-found.
- **Tier:** strict: every read of an actor's own records filters by the user they belong to, and
  a root that must fail as not found is read first; form: one unit per actor and root, a new
  operation a method of it, a plain act forwarded through it.

### argument-shapes-derive-from-the-model
- **Subject:** the type of an object that a domain service's method takes, and the literal its
  caller writes. A domain service is a module's service that owns its model's records, or one
  composed over their record owner. A record key is a field whose value names the records a
  question is about (the record's id, its parent's id).
- **Requirement:** the type is derived from the model's own field declarations.
  - New or changed fields: the model's create variant, or a pick of the update variant's fields,
    or of the model's where the variant holds them alike.
  - A filter holds model values alone (a branded id, an optional value, a list, a range). Its
    record key is required, so no filter matches every record; the user the records belong to is
    required on a type that only that user's calls take.
  - The record owner's filter is `<Model>Where`, a pick of the model's fields; a method that needs
    more narrows it in place (a record key made required, a smaller pick), or takes
    `<Model><Method>Where`, `<Method>` the word that tells the method apart (`OrderCountWhere` for
    `count`, `OrderManyWhere` for `getMany`). Any other service of the module names its own filter
    `<Aspect><Model>Where`, its `<Aspect>` the actor or aspect its class adds to the model's name,
    else the verb its role's noun is made from (`CustomerOrderWhere` for
    `CustomerOrderController`, `AggregateOrderWhere` for `OrderAggregator`).
  - Only what no derivation gives is a type of its own, named as that service's filter is, with
    the method in place of `Where`: the record owner's `<Model><Method>` (`OrderCreate`), another
    service's `<Aspect><Model><Method>` (`AggregateOrderComplete`).
  - Each such type is declared in the file of the service that takes it, never in the model's
    file.
  - A caller writes the filter as a literal of the fields it filters by, never as a whole record
    passed in.
- **Applicability:** the methods of domain services; a type no service's method takes (one only a
  business rule takes) is outside this rule.
  - A question over every user's records (a total across the whole system) has no record key: its
    filter requires the bound that narrows it (a lower time) in the key's place, so it still
    matches no more than that bound selects.
  - A filter of a unit that faces an actor is picked from the model, never from its record owner's
    filter.
  - A shape that a business rule or an adapter takes as well is a domain value, declared in its
    model's file; the file clause binds a type only the module's services take.
  - How an omitted narrowing is spelled, and how a filter crosses to storage, are outside this
    rule.
- **Purpose:** the model's field list is the one author of every shape a method takes, and every
  field a filter lists becomes a condition, so a whole record passed in would filter by each of its
  fields. The model's file says what the concept is, not how a service is called.
- **Tier:** strict: a filter's record key, or over every user's records its bound, and the user on
  a type only that user's calls take are required; a caller passes a literal, never a whole
  record; form: the derivation, the type names, the declaring file.
