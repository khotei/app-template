---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Records: one owner, a module's flow in its service, a method's own rules

### one-owner-per-record
- **Subject:** any code that reads or writes a kind of stored record. The record owner is the one
  unit that owns a kind of record: its reads, its writes and how its rows are coded. A repository
  is the data access object of one table or one object store, the storage: it reads and writes one
  kind of record in its stored shape, the entity, typed from the table and never the domain model,
  which decodes it; what domain-driven design calls a repository is the record owner over it. An
  aggregate is two or more kinds of record under one root, held together by one invariant; its
  root is the record whose id every other record of it carries.
- **Requirement:** each kind of record has one record owner, and no code reaches those records past
  it: a unit composed over the record owner reads and writes them only through it. Each record
  under an aggregate's root is written only by the aggregate's one writer, a unit over the records'
  owners whose each method is one act of the aggregate.
- **Applicability:**
  - Inside the module that holds the records. Across modules, another module may read the records
    with a read of its own; a write goes only through what the owning module publishes.
  - A record held as a field of another model is read with it, never written through it.
  - A write of the root alone stays with the root's record owner; readers read through the
    record owner of each kind; a model of one kind of record needs no aggregate writer.
  - A stored row that no model declares and that is written only with its parent's record, in that
    record's own write (a credential stored with its user, the join row of a link), is part of the
    parent's kind of record, and its table part of the parent's storage: the parent's record
    owner owns it, and the parent's repository reads and writes it. Written apart from that write,
    it is a kind of its own.
  - How a writer's writes commit together is not decided here. A test reaches records as its case
    needs.
- **Purpose:** a change of a record's shape, or of a check on its write, lands in one unit, no write
  skips it, and every write to an aggregate is listed in one place, so its invariant holds
  whichever command writes it.
- **Tier:** strict

### module-flow-in-its-own-service
- **Subject:** the calls of one module's command, wherever they are written: in the module's
  service, a handler, or a use case. A command is a request to change the system's state, as a
  handler receives it.
- **Requirement:** the order of the command's calls over the module's units, its transaction, the
  events it sends and the module's rules it applies sit in a service of that module, composed over
  the record owners and the aggregate's writer; no handler and no use case orders those calls,
  opens that transaction, sends those events or applies those rules.
- **Applicability:** a command whose own writes stay in one module.
  - Part of the flow: a check it asks of another module first, and the event it sends.
  - Not part of it: a handler's read that resolves what the caller names, before it calls the
    flow.
  - A command whose writes span two modules is not one module's flow; each module's part of it
    still is.
- **Purpose:** a caller can neither bypass nor reorder the module's rules, transaction and sends,
  and a module's flow is found in the module.
- **Tier:** strict

### method-applies-its-own-rules
- **Subject:** a method that changes or decides on a record, the rules of that record's model, and
  any caller that could apply those rules for it.
- **Requirement:** the method applies those rules itself and relies on no other call having run
  first.
- **Applicability:** every such method, whoever calls it.
  - Who may act on a record is settled by the read that hands the record over (a read filtered by
    the user the records belong to); a method that takes the record relies on that read alone.
  - A record owner's plain write is no such method: it holds no rule, and the method composed over
    it applies the rules and hands it their result.
  - What the write itself states so a concurrent writer cannot break a rule is not decided here.
- **Purpose:** a method stays right whoever calls it, in whatever order; one that relies on an
  earlier call accepts a bad change when a new caller skips that call.
- **Tier:** strict
