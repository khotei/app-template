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

# Records: one repository, a command in its use case, a method's own rules

### one-repository-per-record
- **Subject:** any code that reads or writes a kind of stored record. A repository is the one unit
  that reads and writes one kind of stored record. An aggregate is two or more kinds of record
  under one root, held together by one invariant; its root is the record whose id every other
  record of it carries.
- **Requirement:** each kind of record has one repository, and no code reaches those records past
  it.
- **Applicability:**
  - Inside the module that holds the records. Across modules, another module may read the records
    with a read of its own; a write goes only through what the owning module publishes.
  - A record held as a field of another model is read with it, never written through it.
  - A stored row that no model declares and that is written only in a transaction that writes its
    parent's record (a credential stored with its user, the join row of a link), is part of the
    parent's kind of record: the parent's repository reads and writes it. Written in one that does
    not, it is a kind of its own.
  - Which unit orders an aggregate's writes is outside this rule. A test reaches records as its
    case needs.
- **Purpose:** a change of a record's shape lands in one unit and no read or write skips it.
- **Tier:** strict.

### command-runs-in-its-use-case
- **Subject:** the calls of one command, wherever they are written: a handler, an actor's unit, a
  module's service, a use case. A command is a request to change the system's state, as a handler
  receives it; a use case is the unit that runs one command; a plain act is one write statement
  with no rule but the making of its record where that decides nothing else (a new record, a rename,
  a delete that takes the record's children with it), the read before it that fails a missing record
  as not found included.
- **Requirement:** one use case, named for the command, holds the order of the command's calls
  over the repositories and services it uses, the transaction it opens, the business rules it
  applies and the events it sends; no handler, actor's unit or repository orders those calls,
  opens that transaction, sends those events or applies those rules. Every write of an aggregate's
  records but a plain act's is a step of such a use case.
  - Its main function makes the reads the command's checks judge and has the domain check them, or
    calls a service that reads and checks (a quota several commands share); a write, or a group of
    writes one transaction holds, takes the values the main function prepared and reads no record
    the checks judged (a build that needs what an earlier write of the group generated stays in
    that group), but for the record it writes whole, read right before its write.
- **Applicability:** a command whose own writes stay in one module.
  - Part of the flow: a check another module answers first, and the event it sends.
  - Not part of it: a plain act.
  - A step that holds the command's work inside a record's status (it starts the record, then
    fails it on an error) checks and writes that record itself.
  - A command whose writes span two modules is outside this rule; the part each module runs is a
    command of that module.
- **Purpose:** a caller can neither bypass nor reorder the command's rules, transaction and sends;
  a command is found by its name, and every write to an aggregate that a rule governs is listed in
  the use cases of its commands, so its invariant holds whichever command writes it.
- **Tier:** strict; form: the use case's name, and where its reads and writes sit inside it.

### other-aggregate-held-by-its-id
- **Subject:** a field of a stored record's model that stands for another stored record. An
  aggregate is two or more kinds of record one invariant holds together under one root.
- **Requirement:** a record of the same aggregate may be the field itself; any other stored
  record is held by its id alone (`customer: Customer` on an order → `customerId: CustomerId`).
- **Applicability:** not a value put together for a reader, which spans records and is stored
  nowhere.
- **Purpose:** any other record, nested, goes stale while the model is held, and invites a write of
  it past the unit that keeps its invariant.
- **Tier:** strict.

### method-applies-its-own-rules
- **Subject:** a method that changes or decides on a record, the rules of that record's model, and
  any caller that could apply those rules for it.
- **Requirement:** the method applies those rules itself and relies on no other call having run
  first.
- **Applicability:** every such method, whoever calls it.
  - Who may act on a record is settled by the read that hands the record over (a read filtered by
    the user the records belong to); a method that takes the record relies on that read alone.
  - A repository's write is no such method: it holds no rule, and the use case over it applies the
    rules and hands it their result.
  - A factory's static is no such method: it refuses nothing, and the act that calls it applies
    the rules and hands it what they let through.
  - What the write itself states so a concurrent writer cannot break a rule is not decided here.
- **Purpose:** a method stays right whoever calls it, in whatever order; one that relies on an
  earlier call accepts a bad change when a new caller skips that call.
- **Tier:** strict
