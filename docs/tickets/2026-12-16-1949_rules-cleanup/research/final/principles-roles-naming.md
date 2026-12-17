Placement, not rule text: names, failures and flows load on every own TypeScript source file, tests included, since a unit below a handler can break the flows file anywhere (a domain file, a shared part, a package); deployed names load on the files that declare a message, a route, a table or a resource. The `paths:` patterns are the project's, kept with its lines and rewritten when the set is pasted elsewhere.

# principles-roles-naming

What each unit at a boundary does, the protocol of its outcomes, and names. 20 rules in seven
files, each under the 120 lines a rule file may hold; all but `deployed-names.md` share one scope.
Each rule carries its tier. No rule names this application: its facts are lines of the project's
instructions.

| file | scope | rules |
|---|---|---|
| `flows.md` | every own source file | transport-stays-in-the-handler, one-unit-per-actor-and-aggregate, argument-shapes-derive-from-the-model |
| `writes.md` | the same | record-written-by-its-producer, flow-commits-whole-or-writes-nothing, concurrent-rule-is-a-guard-in-the-write |
| `deliveries.md` | the same | fact-sent-after-its-commit, started-work-always-ends, delivery-is-safe-to-repeat |
| `deployed-names.md` | the files that declare a message, a route, a table or a resource | message-names-the-fact, deployed-name-renamed-by-migration, nested-route-is-the-link |
| `names.md` | every own source file | name-carries-its-role, verb-marks-the-kind-of-work |
| `words.md` | the same | name-and-body-say-one-thing, one-concept-one-form |
| `failures.md` | the same | error-channel-holds-what-callers-settle, not-found-is-a-value-below-its-reader, failures-handled-once-in-a-tail, failed-record-keeps-its-text |

---

## flows.md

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

---

## writes.md

### record-written-by-its-producer
- **Subject:** a stored record, the flow that writes it, and stored content used a second time.
- **Requirement:** each fact is stored once, by the step that produces it.
  - A flow never writes ahead a record that a later step produces (a reserved id, a pending
    placeholder).
  - Content used again is a new record that references its source
    (`invoices(id, orderId, objectKey, sourceId)`), never a copy of the content.
- **Applicability:** the system's own stored state, in every flow and kind of record.
  - A record of work started is itself a fact its starting step produces; the work's output is
    what may not be written ahead of it.
  - A cache, a projection (a stored copy rebuilt from its source) and an append-only log of writes
    are no second place.
  - A parent's key copied into a child row so a read filters by it, held equal by a foreign key
    over the pair, is no second place.
  - A value other rows imply, kept by the same writes that change those rows, is outside this
    rule.
- **Purpose:** no two places must agree on one fact, and a failure has one home: the step that
  produces the record. A copy cannot drift.
- **Tier:** strict.

### flow-commits-whole-or-writes-nothing
- **Subject:** the checks and writes of one module's flow, and the unit that orders them.
- **Requirement:** a refused flow writes nothing, and an accepted one commits whole.
  - Every check that can refuse runs before the flow's first write.
  - The writes commit in one transaction of this module, opened through the codebase's one way to
    open a transaction, which the project's instructions name.
  - A check over the aggregate the flow writes runs in the unit that writes it, and reads inside
    that transaction.
- **Applicability:** relational rows.
  - No call to the outside (a language model, a remote API) runs inside the transaction; its
    answer is stored afterwards, in a transaction of its own. When a message is sent is outside
    this rule.
  - Object storage joins no transaction: its bytes are kept before the row that binds them, and
    deleted once the rows are gone.
  - A check over records beyond the one aggregate the flow writes (another module's answer, a
    count across all of one user's records, the record the flow adds among them) runs before the
    transaction, over a plain read.
  - A decision that reads what an earlier write of the same flow stored (each item compared with
    the rows stored before it) runs after that write, inside the same transaction.
  - A write's own guard may repeat a check the flow made.
  - It does not cover writes that span two modules, nor whether a race may pass a check.
- **Purpose:** a refused flow leaves nothing behind, a check judges what its commit will see, and
  no transaction holds rows through a call to the outside.
- **Tier:** strict.

### concurrent-rule-is-a-guard-in-the-write
- **Subject:** a rule that a rival writer could break between a read and a write, and the write
  that must hold it. A guard is the condition a write states so that the database refuses it when
  what was read has changed.
- **Requirement:** the writing statement holds the rule as its guard: a conditional insert under a
  unique index, or an update conditioned on the status the record must still be in, as its caller
  read it (`UPDATE orders SET status = 'paid' WHERE id = $1 AND status = 'pending'`). Never a lock:
  neither one held in the process nor a row lock a read takes (`SELECT … FOR UPDATE`).
- **Applicability:** stored state with more than one possible writer; a single writer needs no
  guard.
  - A rule that no single statement can hold, such as a count across records, takes no lock: a
    concurrent overshoot is accepted.
  - What a write does when its guard changes no row, which fields it sets, a constraint the table
    declares, and a typed answer to a lost race are outside this rule.
- **Purpose:** checks stay pure functions over a plain read and no row is held while other work
  runs: the database stays the last judge. A check made only before the write lets a rival writer
  break the rule in between, and a lock held in one process stops no other instance.
- **Tier:** strict.

---

## deliveries.md

### fact-sent-after-its-commit
- **Subject:** the send of a message that announces what a commit made true, and the flow between
  that commit and the send. An outbox is a table the commit writes a message into, which a
  separate sender drains.
- **Requirement:**
  - The message is sent after the commit of the writes it reports, never inside the transaction.
    That commit is the outermost one: a flow whose transaction nests in a caller's has not
    committed at its own end, so its send waits for the outer commit, or the flow never runs
    inside another's transaction.
  - It names the records it reports by their ids and carries no copy of their data; its consumer
    reads them.
  - Nothing the process controls (a shutdown, a timeout, a cancellation) stops the flow between
    that commit and the send.
  - Only an outbox closes the gap a crash leaves between the commit and the send: never a retry of
    the send, a sweep by age, or a send moved inside the transaction.
- **Applicability:** any message whose consumer reads the record it names. Until the project
  adopts an outbox, as its instructions say, a crash in that gap leaves the record waiting, its
  accepted cost; once it adopts one, the outbox's own transaction holds the send. Which module
  sends, and what the record becomes when the send is refused, are outside this rule.
- **Purpose:** a delivery always finds its record committed, and no send announces a
  write that rolled back. The one remaining gap has a known cost.
- **Tier:** strict.

### started-work-always-ends
- **Subject:** a record that marks work as started (pending, running), and each unit on the path
  that moves it.
- **Requirement:** every outcome but success is ended by the unit on that path, with a write of
  its own that records the failed status. Such an outcome is a failure, an interrupt, or a refused
  send of the message that would carry the work.
  - The unit ends the record it started or stored, as it holds it from that write and under the
    status it wrote, never one found again by a wider key (the newest record of a request), which
    may be a later attempt's.
  - Work that a dead handling left started is ended by the next handling that finds it, with
    the failed status, as above.
- **Applicability:** work that a user or another step waits on.
  - A message no one waits on (a notification with no record) has nothing to end: its refused
    send is logged.
  - A record whose announcing message was lost to a crash after the commit reaches no handling: it
    stays, the send's accepted gap.
  - What the record keeps of the cause is outside this rule.
- **Purpose:** no outcome the process sees leaves work started, so a reader of its status always
  gets an answer.
- **Tier:** strict.

### delivery-is-safe-to-repeat
- **Subject:** the handling of a message that may arrive more than once. A delivery is one arrival
  of a message at its handler; a handling is one run of a handler on it; an at-least-once
  transport may deliver a message twice.
- **Requirement:** a handling of a message whose work an earlier handling ended changes nothing.
  - It decides from the work's own record and its status, never from a table of handled message
    ids.
  - An outside call whose repeat harms (a charge, an email) runs only after the conditional write
    that claims the work (`pending → charging`).
  - For an outside call whose repeat only costs money, the change's message says that it is paid
    again per delivery.
- **Applicability:** at-least-once delivery: queues, webhooks, retried jobs. That includes each
  listener run inside one delivery, since a failure of one redelivers to all. An in-process call
  made once is no such handling. What a handling does with work an earlier handling left
  started is outside this rule.
- **Purpose:** a redelivery neither repeats harm nor writes twice.
- **Tier:** strict.

---

## deployed-names.md

### message-names-the-fact
- **Subject:** the name of an event, its tag and its queue, and the names of its listeners. An
  event is a message announcing a fact a commit made true, which one part of a system sends for
  others to react to.
- **Requirement:** the event is named `<Object><PastVerb>` (`OrderShipped`) for the fact its
  sender's commit made true.
  - It is never named for a listener or the work a listener does (`OrderPlaced`, not
    `ShipOrder`).
  - Its tag and its queue take that name.
  - Each listener is named for its work (`notifyCustomer`).
- **Applicability:** events. Where the project's instructions admit commands sent as messages, a
  command sent to one known recipient is named for its work. The class name of a handler is
  outside this rule.
- **Purpose:** a second listener is added without a new name or a change to the sender, and no
  message is ambiguous between a fact and an order. A tag or a queue named for a listener stays
  wrong once deployed, as only a migration renames it.
- **Tier:** strict: an event, its tag and its queue are named for the fact, never for a listener
  (once deployed, the name changes only by a migration); form: a listener's name, the spelling.

### deployed-name-renamed-by-migration
- **Subject:** a change to a name or field that another deployed party reads: a message's tag or
  field, a queue's name, an API route, a stored value, a deployed resource's id, a schema
  migration a deployed database has applied.
- **Requirement:** the change is a migration, not a refactor.
  - It names each deployed environment that holds the old name, and what would be lost there
    (work queued under it, a caller of it, the data of a replaced resource).
  - It lands only with the owner's explicit approval, which the change's message records (who
    approved, for which environments).
  - An applied schema migration is never edited: a change is a new migration.
- **Applicability:** once an environment that must keep what it holds (a shared or a production
  stage) has deployed the name. Before that, and in an environment rebuilt from nothing at will (a
  developer's, a test run's), it is a plain rename.
- **Purpose:** a refactor never drops queued work or breaks a caller. Only the change itself can
  show this loss: the type checker accepts any rename, and a declarative deploy treats a renamed
  queue or resource as a new one and removes the old one with what it holds.
- **Tier:** strict.

### nested-route-is-the-link
- **Subject:** HTTP routes for a thing, and for its link to another thing.
- **Requirement:** the top-level route acts on the thing itself (`DELETE /addresses/:id`). The
  route nested under the other thing acts on the link: `PUT` and
  `DELETE /orders/:orderId/addresses/:id` link and unlink, and the address stays.
- **Applicability:** HTTP resource APIs, for a thing that exists apart from the other and may be
  linked to several (an address used by orders). A child that lives only under its parent (an
  order's line) is reached by its nested route, which acts on the child. A remote-procedure
  contract names the act instead.
- **Purpose:** the path alone says whether a delete removes the thing or the link, so the thing
  needs no second noun where it is used.
- **Tier:** strict.

---

## names.md

### name-carries-its-role
- **Subject:** the name of a type, class or file that plays a role (a service, an error, a
  handler, a use case, a client, a mapper, a deployed resource), and of each method of a service.
  A role is the last noun of a unit's name, taken from a closed list: for a module's services, the
  table below and then the roles the project's instructions add after it; for files, the suffix
  list the project's instructions name.
- **Requirement:**
  - A type or class is `PascalCase` `<Name><Role>`, its last noun the role it plays
    (`OrderNotFoundError`, `OrderStore`, `PlaceOrderUseCase`, `OrderShippedHandler`).
  - A file is `kebab-case` `<name>.<suffix>` plus the language's extension (`order-store.service.ts`);
    its suffix comes from the project's closed list, and `<name>` is singular like its folder.
  - A service inside a module is `[<Actor>]<Model>[<Aspect>]<Role>`. Its role is the noun of the
    first row, of the table below and then of the project's own roles, whose "Picked when" is yes,
    never a bare `Service`, `Manager` or `Facade`, and its methods use that row's verbs.
  - A new role joins the project's list before it is used; its noun is by default the agent noun
    of its main verb (`notify` → `Notifier`). A new suffix joins its list before it is used, and
    only for a kind two or more files share; a file of a kind no other file shares takes no suffix
    of its own.
- **Applicability:**
  - A model, a value or a message is named for what it is (`Order`, `OrderId`, `OrderShipped`)
    and takes no role noun.
  - A resource a deployment stack declares is named for its role in the system (`Uploads`,
    `Archive`); its file's suffix says it is a resource.
  - A handler is named for the message it handles or for the work its messages share
    (`OrderShippedHandler`, `NotifyCustomerHandler`).
  - A flow over modules is `<Verb><Object>UseCase`, its one method that verb. A client of an
    outside system is `<System>Client`. A setting takes no role.
  - An adapter, a service over an outside system's client that its module calls, is named for the
    party that system plays in the domain (`PaymentGateway`); its methods are the acts or outputs
    it asks for.
  - A factory of one kind of resource that knows no instance (a template) is named for the kind it
    makes (`RedisCache`); its instances are named for their role.
  - A class a framework declares for one operation of a contract (one endpoint's query) is named
    for that operation (`GetOrder`).
  - A file that no suffix fits is `<part>-<what>`, named for the package, folder or process it
    belongs to, or the kebab form of the one name it exports. Entry files, a tool's config and
    generated files keep the names their tool expects.
  - A group (a class that holds only statics and is never instantiated), whatever its functions
    do, and a library's dependency-injection construction are outside this rule.

  | Role | Picked when (first yes) | Verbs |
  |---|---|---|
  | `Controller` | it serves one actor's reads and plain acts on an aggregate, for a handler | `getOne`, `list`, `get<Child>`, `get<Child>s`, the act it forwards |
  | `Aggregator` | it is the one writer of an aggregate of two or more models | `create<Child>`, a move's verb (`ship`, `cancel`), the verb of the command it writes (`reorder`) |
  | `Store` | it is the record owner of one model's records | `getOne`, `getMany`, `getFirst`, `list`, `count`, `aggregate`, `create`, `update`, `delete` |
  | `Repository` | it is the data access object of one table or one object store, under its record owner | a kind of statement's verb (`selectOne`, `selectMany`, `insert`, `update`, `delete`, `count`, `aggregate`); `download` for the bytes an object store holds; the verb with the child's noun for a statement over a child table its parent's storage holds (`insertLine`) |
- **Purpose:** the name says what kind of unit a caller holds, what it may do and what a file may
  import, and a method outside its role's verbs shows a unit doing another role's work (one
  responsibility per role, one reason to change).
- **Tier:** form.

### verb-marks-the-kind-of-work
- **Subject:** a function's or method's name.
- **Requirement:** the name starts with a verb; where its work is one of the kinds below, the verb
  is that kind's, and a verb below never names another kind of work (a `get` that writes, a
  `build` that reads).
  - **Pure:** `build` derives a domain value from others (a total, a label, a list with one item
    added); `ensure` checks a condition and fails when it does not hold, handing back nothing or
    the value it checked, narrowed by the check (an optional value made present);
    `diff(wanted, stored)` returns what to create and what to update; `is`/`has` is a predicate;
    `get<Field>` reads one field off a value it is given, a default for its absence included.
  - **Impure fresh value:** `generate`.
  - **Reads of the system's own stored records:**
    - `get…` reads one named thing (`getOne`, a child, a stored payload, a value derived in one
      place) and fails with a not-found failure where it can be absent; `getMany(where)` reads
      the records a where finds;
    - `getFirst` returns an optional, and its absence is an answer;
    - `list` takes no where: every record, those of the one user it is given, or a browsed page;
    - `count` and `aggregate` read totals (`aggregate<By>` for a grouping).
  - **Writes:** `create` stores a new record, `update` never creates, `delete` removes. A
    one-field write is named for its intent (`rename`).
  - **Data access:** the database's own verbs (`selectOne`, `insert`, `update`, `delete`).
  - **Domain act:** its own verb (`ship`, `cancel`) in place of this list.
- **Applicability:** functions and methods. A service's `ensure<Condition>` reads what the pure
  check needs, calls it and writes nothing. A role's own verbs hold for its methods in place of
  this list. Classes, types and files are named for their role, and a value that is no function
  and a library's dependency-injection construction (a layer, a provider) by their own rules, all
  outside this rule.
  - A name a library, a format or a protocol fixes for its kind of work stays, verb or not:
    `encode`, `decode`, `parse`; a client's method named for the protocol operation it sends
    (`head`, `put`); a combinator that runs the computation it is given with a value provided,
    `with<Thing>`, as a library's `withSpan`; a fallback `or<Outcome>`, as a library's `orDie`; a
    builder of one schema declaration named for what it declares (`createdAt()`), as a library
    names its own column builders (`timestamp()`). A plain verb for a technical step no kind above names stays (`split`, `join`,
    `describe` for a value's text, `read` for an outside source: a page, a file, a process's
    output).
  - A test's own helper is named for what it gives: an input, an environment, or a value it reads
    off the outcome (`asCustomer(doubles)`, `placedAt(time)`, `totalsOf(rows)`).
  - A conversion of a value into another type that stands for the same thing (a library's error
    into the codebase's own, a cast the type checker needs) is named `to<Result>`, as libraries
    name their conversions (`toArray`).
- **Purpose:** a reader tells a pure function, a read and a write apart by the verb alone.
- **Tier:** form.

---

## words.md

### name-and-body-say-one-thing
- **Subject:** a public name that a change adds or renames, or whose body it changes.
- **Requirement:** the name, its parameters, its result and its errors read as one true sentence
  about the body.
  - **The name says the intent:** what is true after the call or what it returns, not how
    (`orders.update(order, { status: 'shipped' })` → `shipments.ship(order)`). A call that needs a
    comment to say what it does fails; a comment that says why may stay.
  - **The body does exactly that,** in steps one level below the name: no more, no less, never the
    opposite. A `getProfile()` that also stamps the visit becomes `getProfile()` and
    `touchLastSeen()`.
  - **The sentence needs no "and".** A unit that needs one is split, or named by the word one level
    up that is true of every part (validates the order and saves it → `placeOrder`).
  - **A name that will not come** is reported as a design finding, never settled with a vaguer
    word.
- **Applicability:** exported functions, methods, types and errors. A private one-line helper is
  judged at its call site. `process`, `handle`, `manage`, `data` and `helper` fail as the name of
  what a unit does; the one method a framework or a role's interface calls a unit by keeps that
  word (a message handler's `handle`). Where a step is written, in the body or apart under a name,
  is not decided here; a step written in place counts as one step.
- **Purpose:** a reader acts on the call, not the body: the name, the parameters, the result and
  the errors are all a reader trusts, so a write or a send the name hides runs where its caller
  believed it only read or computed.
- **Tier:** strict: no write or send in a body its name and result do not announce (a read or a
  pure function that writes); form: the intent's wording, no "and", the vague words.

### one-concept-one-form
- **Subject:** a new name or signature, against the words and forms the codebase already has. A
  neighbour is a unit of the same kind beside it (the same verb in its module, its folder's files
  of that kind, the library's module for its value).
- **Requirement:** one concept has one word and one form across the codebase.
  - A new name is not a synonym of the word already used for its concept, and not a word already
    used for another concept: one verb for two acts is a pun. A thing keeps one noun wherever it
    is used.
  - A new function or type takes the form its neighbours of the same kind have: verb, argument
    order, absence form, case, file kind, and how its name follows its file's name. An operation
    a neighbour already offers is called, never made again under a new name.
  - The neighbours are found before the name or signature is written; where none exists, the
    change's message names the search that found none.
  - Where a domain word collides with a library's or a protocol's word the code cannot avoid, each
    sense keeps one form: in prose the domain word capitalised and the other qualified (a Session,
    an HTTP session); in code the library's own name or a qualifier in the identifier
    (`httpSessionId`).
- **Applicability:** wherever a neighbour of the same kind exists.
  - A neighbour that breaks a rule of its kind is no precedent; a first of its kind follows the
    rules for its kind.
  - A word the project's instructions define means only what that line says; a word list kept in
    a document read on demand binds nothing.
  - A rename to a synonym fixes nothing.
- **Purpose:** the agent that writes and the agent that reviews copy one form, and no reader meets
  a pun or a synonym.
- **Tier:** form.

---

## failures.md

### error-channel-holds-what-callers-settle
- **Subject:** a failure an operation can end in (a refused operation, a client's error, a stored
  value that no longer decodes), the site that raises it, and the declared error type of an
  operation a caller calls. A typed failure is one some caller settles; a defect is one none
  settles, which ends the work as a crash; to settle a failure is to turn it into an outcome (fail
  a record, answer a status, take another path).
- **Requirement:** the declared error type is exactly the typed failures the body raises.
  - A failure some caller settles is a typed failure, one flat class per distinct settlement,
    raised as it is after the call's own retries and never wrapped again: no new error of the
    codebase carries it as its cause or a field. A client's failure re-typed once at the edge
    where the code takes the client's answer is no wrap, nor is a unit's own failure raised where
    a call below it failed (a credential that finds no user becomes an unknown caller).
  - A failure no caller settles is a defect where it is read.
  - A failure is never an empty value that carries no reason. A failure some caller settles is
    never a `throw`; one no caller settles is not thrown either, but raised as a defect. The error
    type is never `unknown` or `any`, and a unit no caller answers (a message handler, a program's
    main) declares none.
- **Applicability:** every operation a caller calls, its raising sites and its declared type.
  - An answer that may be empty (a lookup that finds nothing) is no failure at its source.
  - One failure whose reason is a union of kinds from one source is right where the kinds share
    fields or behaviour and some caller handles them as one.
  - A wrap installed under its service's own name declares the failures it adds on the service's
    shared shape; the inner implementation's type is then wider than its body.
- **Purpose:** only a failure some branch reads is typed, a settled failure is never a defect
  retried forever, a refusal carries its reason to the caller and the log, and a new failure is a
  compile error at each caller that leaves it out.
- **Tier:** strict: a failure some caller settles is typed, never a defect, a `throw` or
  `unknown`; no failure is an empty value; form: a failure no caller settles raised as a defect
  rather than thrown (a throw there ends the work as the defect would), flat classes, no re-wrap,
  unions.

### not-found-is-a-value-below-its-reader
- **Subject:** an absence from a repository, a port or another data source, and the record owner
  that reads it.
- **Requirement:** the source returns the absence as a value (an empty option, an id left out of a
  list). The record owner turns it into one not-found failure that carries the record key of its
  read alone (`OrderNotFoundError { id }`), the same failure whichever record key the read takes.
- **Applicability:** every read whose absence fails its caller.
  - A read by a credential fails without the record key: the key would echo the credential into
    every log and failed record that carries the failure.
  - A read whose absence is an answer (the earliest record, if any) stays a value to its caller.
- **Purpose:** the source answers what it holds, and the unit that owns the records says what an
  absence means; a credential carried as the key would reach every log and failed record that
  carries the failure.
- **Tier:** strict: a not-found from a read by a credential never carries the credential; form:
  which unit turns the absence into a failure, and the key it carries otherwise.

### failures-handled-once-in-a-tail
- **Subject:** where a flow settles its failures, and every step before that place. A tail is the
  end of a flow, where its failures are settled.
- **Requirement:** each failure is settled once, in the tail of the smallest flow that knows what
  it means for the outcome, beside the logic it ends, never mid-flow. A unit below the one that
  receives the transport fails what it owns (its record) and passes the failure on.
- **Applicability:** every flow that can fail.
  - A failure re-typed or logged on its way is not settled.
  - A failure whose transport answer is declared once, on the error or on the contract, passes
    through the handler as it is, and the transport's framework serves it.
  - A unit no caller answers settles each failure, or makes it a defect, in its own tail.
  - A failure whose meaning one step's outcome decides (a refused send failing its record) is
    settled on that step, the tail of the smallest flow; the flow goes on with the value it
    returns.
- **Purpose:** the main path reads as if nothing fails, with no branch around a failure, and each
  outcome has one place. A lower unit that swallows a failure reports as done work that failed (a
  send never made), and its caller cannot tell.
- **Tier:** strict: each failure settled once, by the flow that knows its meaning, and a lower
  unit fails what it owns and passes the failure on, never swallowing it; form: that the settling
  is written at the flow's tail, not mid-flow.

### failed-record-keeps-its-text
- **Subject:** a stored record of work that failed, and every shape of it the API serves.
- **Requirement:** the record keeps the full text of what ended it, for operators, and carries no
  code or tag beside that text until some reader branches on one. Every shape the API serves of it
  omits the text.
- **Applicability:** records that store a failure's outcome; not a log line, which carries the
  failure as it is. Which unit writes the failed status is outside this rule.
- **Purpose:** an operator reads the cause on the record, no caller of the API sees internal
  detail, and no field is kept in step that nothing reads.
- **Tier:** strict: the full text kept on the record, and omitted from every shape the API
  serves; form: no code or tag beside the text until a reader branches on one.

---

## Derived, not written

- A handler of one event with two modules' independent listeners: transport-stays-in-the-handler
  (one call per listener) + delivery-is-safe-to-repeat (each listener safe to run twice).
- A handler named for the message or for the shared work, both true: name-carries-its-role +
  message-names-the-fact (a listener's function named for its work).
- A command posted on a user's order: one-unit-per-actor-and-aggregate (the controller's read) +
  transport-stays-in-the-handler (that read, then the command's own service).
- A quota across all of one user's records on a command: flow-commits-whole-or-writes-nothing (read
  before the transaction) + concurrent-rule-is-a-guard-in-the-write (overshoot accepted).
- A claim before a harmful outside call, raced by a redelivery: delivery-is-safe-to-repeat (claim
  first) + concurrent-rule-is-a-guard-in-the-write (the loser's guarded write changes no row).
- A reply that fails mid-work: started-work-always-ends (the unit writes the failed status) +
  failed-record-keeps-its-text (the cause's text on the record, not served).
- A delivery that finds its record gone: not-found-is-a-value-below-its-reader (the owner's
  not-found) + failures-handled-once-in-a-tail (settled as a logged skip in the handler's tail).
- A message the consumer reads after a commit: fact-sent-after-its-commit (ids, after the commit) +
  delivery-is-safe-to-repeat (the handling decides from the record's status).
- Renaming a deployed event: message-names-the-fact (the new name is the fact) +
  deployed-name-renamed-by-migration (a migration with approval).
- A thing linked under another resource: nested-route-is-the-link + one-concept-one-form (one noun
  for the thing).
- Content reused under a new owner: record-written-by-its-producer (a new record with `sourceId`)
  + one-concept-one-form (the link record is no second noun for the content).
- A store's read of many by a filter: verb-marks-the-kind-of-work (`getMany`, not `list`) +
  argument-shapes-derive-from-the-model (`<Model>Where`).
- A service's `ensure<Condition>`: verb-marks-the-kind-of-work + name-carries-its-role (the verbs
  of the project's role for a quota checked for another module).
- A wrap that adds a check's failure to a service: error-channel-holds-what-callers-settle (on the
  shared shape) + name-carries-its-role (the class keeps its role; the wrap takes no new name).
- One level of abstraction in a body: name-and-body-say-one-thing (one level below the name) +
  the flow's run-order rule of `principles-structure`.

## Left out

- **"Each failure is declared beside its model"**: placement of a file, which the structure
  folder's file rule and the project's module map hold.
- **The `run` ban and every layer name**: the `effect` folder's layer rule; name-carries-its-role
  and verb-marks-the-kind-of-work name a library's construction as outside them.
- **The Effect tail by tag and the uninterruptible span**: the `effect` folder; their principle
  halves stay in transport-stays-in-the-handler (an unexpected failure reaches the transport) and
  fact-sent-after-its-commit (nothing the process controls splits commit from send).
- **"A declared transport error passes through"**: failures-handled-once-in-a-tail; the handler
  rule names the case by kind only.
- **From concurrent-rule-is-a-guard-in-the-write:** "no row changed fails as a defect", "sets only
  the fields its writer owns" (both to `data-and-deploy`), "a typed answer for a lost race only
  when asked" (to `principles-structure`'s behaviour-only-as-asked); the rule names each case by
  kind.
- **From started-work-always-ends:** "and its cause" (to failed-record-keeps-its-text).
- **From flow-commits-whole-or-writes-nothing:** "a message send" left the list of outside calls;
  the send's timing has one home, fact-sent-after-its-commit.
- **From message-names-the-fact:** the definition of a listener; its home is the structure
  folder's sync-call-or-event.
- **From argument-shapes-derive-from-the-model:** "a narrowing a caller may leave out is an absent
  key" (to the `effect` folder's absence rule); "when a method takes two, the type adds the
  argument's role": dropped, since `<Model><Method>Where` already yields that name.
- **From the Repository row:** "one per kind of statement", which `data-and-deploy`'s
  repository-question-is-a-where requires; the row keeps the verbs.
- **The `Store` and `Aggregator` rows' requirements:** kept as definitions only; the requirements
  are `principles-structure`'s one-owner-per-record.
- **The project's nine other role rows** with their verbs: to the project's instructions, as the
  rule keeps only the four roles other rules define and the first-yes order over the project's
  list.
- **Outside frameworks' names in name-carries-its-role's Purpose:** kept as plain words.
- **An example that was this application's class name** (a resource, a log key): replaced by
  `Uploads`, `Archive` and `httpSessionId`.
- No rule of the 20 was dropped or merged.
