Placement, not rule text: loads on the project's own source and its tests, in every workspace folder, and, for comments, on build scripts too; the `paths:` patterns of each file below are the project's, kept with its lines and rewritten when the set is pasted elsewhere.

# principles-structure

Where code lives and how units are built and wired. 32 rules, all principles: no library's form.
A fact of the project these rules wait on is a line of a `CLAUDE.md`.

**Files, one scope each** (each under 120 lines; a rule's scope is where its Subject says it can be
broken):

| file | rules | scope in words |
|---|---|---|
| `units.md` | unit-keeps-one-purpose, wrap-or-compose-by-who-needs-it, variation-is-a-value | any own source file, tests included |
| `simplicity.md` | minimal-inside-each-unit, one-source-per-fact, behaviour-only-as-asked | the same |
| `imports.md` | module-publishes-a-small-surface, dependencies-point-one-way | the same |
| `steps.md` | flow-reads-in-run-order, plumbing-sits-on-the-step-it-serves, step-used-once-stays-in-its-flow | the same |
| `functions.md` | new-abstraction-copies-its-precedent, parameters-readable-at-the-call, composed-function-states-its-type, plumbing-is-functions-and-a-preset, variation-by-a-closed-key-is-a-total-table | the same |
| `services.md` | service-only-for-what-the-context-gives, unit-closes-over-its-own-dependencies, setting-read-by-who-knows-it | the same |
| `comments.md` | comment-says-why | own source, tests and build scripts |
| `modules.md` | domain-lives-in-modules, port-speaks-the-domain, files-sit-with-what-changes-with-them | any own source file, tests included: the terms these files define (module, record owner, aggregate, use case, status, state, port, client) are used by rules that load on every own source file |
| `module-edges.md` | depend-toward-stability, no-interface-before-a-second-implementation | the same |
| `records.md` | one-owner-per-record, module-flow-in-its-own-service, method-applies-its-own-rules | the same |
| `module-flows.md` | sync-call-or-event, cross-module-flow-is-one-use-case | the same |
| `business-rules.md` | business-rule-is-pure, status-move-is-a-checked-transition | the same |

---

## units.md

### unit-keeps-one-purpose
- **Subject:** any unit a change adds or edits. A unit is a function, a business rule, a service
  or a use case; its purpose is what it is for.
- **Requirement:** it holds exactly one purpose. A fix, or more of that same purpose (one more
  field of its model, one more filter of its read, a write of its own records it lacked), edits
  it; behaviour of another purpose arrives as a new unit around or over it; a new unit that would
  only forward to another, owning nothing, is not made.
- **Applicability:** every unit a team writes and extends.
  - A unit owns what its callers go through: a kind of record, a published surface that keeps
    inner units out of its callers' reach, a seam a test or a host replaces. Such a unit has a
    purpose even when its methods only forward.
  - How plain a unit's body is, and whether two existing units become one, are not judged here.
  - Where a new unit of another purpose goes (around the old one, or over it) is not decided here.
- **Purpose:** a fix lands in one place and its tests stay its own; a new purpose leaves the tested
  unit and its callers as they were; each interface stays deep, much behaviour behind few methods.
- **Tier:** form

### wrap-or-compose-by-who-needs-it
- **Subject:** a unit that adds behaviour to an existing one, and every operation of a unit that
  gets such behaviour.
- **Requirement:** where every holder must get the behaviour (a check every call passes, an
  audit, a retry, a meter on each call), it is a wrap: a unit of the same interface installed
  where the old one is provided, so no holder reaches the old one without it; where an operation
  added later must get the behaviour too (a limit, a meter on each call), the wrap implements every
  operation of the interface by name and forwards none implicitly. Where only some callers need
  it, it is a composed unit: a new unit over the old one, named for what it adds, while the other
  callers keep the old one.
- **Applicability:** behaviour that is not the unit's own purpose.
  - Behaviour that is the unit's own purpose is outside this rule, even when every holder needs
    it. A check is the unit's own purpose only when the operation's input and the record or
    aggregate it acts on decide it; a check that refuses by a total over other records (a quota
    or a budget, even one counted over records of the kind the unit writes) or by another
    module's answer is never the unit's own purpose.
  - A wrap whose behaviour belongs to named operations only, so an operation added later needs
    none of it (an audit of a delete), may forward the others implicitly.
  - An order of calls over several units is a composed unit too.
  - Which constructions of the wrapped unit remain is not decided here.
- **Purpose:** a check every caller must pass cannot be forgotten by a caller, and an operation
  added to the interface later fails to compile in the wrap until the wrap says what it gets; a
  capability some callers want costs the others nothing.
- **Tier:** strict

```diff
- return { ...inner, charge }       // a `refund` added later skips the limit
+ return { charge, refund }         // each operation states its check
```

### variation-is-a-value
- **Subject:** a method's interface, when a caller needs a variant of what it already answers. A
  variant is another form of one thing, picked by a value or by a name.
- **Requirement:** the variant is a value the method takes (a filter field, an order, a page, a
  set of keys), never a method name per variant and never one read per key. A different question
  (a count beside a list) is a method of its own, never a flag that switches one method between
  questions.
- **Applicability:** a method that already answers that kind of question. A new question of the
  same kind is a new field of its argument.
  - A write that sets other values on each record is one call per record, and that pass may read
    each record by its key for its own write: the clause binds the read of a set a caller needs,
    not the read one write needs.
- **Purpose:** the interface stays deep: few methods to learn, one question each, and a new variant
  adds no name.
- **Tier:** form

```diff
- orders.getManyByCustomerSortedByDate(customerId)
+ orders.getMany({ customerId }, { orderBy: 'placedAt' })
- orderIds.map((id) => orders.getOne(id))
+ orders.getMany({ id: orderIds })
```

---

## simplicity.md

### minimal-inside-each-unit
- **Subject:** any change or plan that simplifies, removes, folds or merges a unit, or chooses
  between variants of one design.
- **Requirement:** "minimal" means the plainest form, judged inside each unit: the fewest concepts
  (a library's function that names the shape it handles counts as one concept, as the
  hand-written form it replaces does), the flattest nesting, each step's input in plain sight, a
  complication's cause removed rather than moved, and no dead code. Never fewer lines, callers or
  names: a fold of a unit into its caller or the unit below, a merge of two units or a dropped
  pass-through is proposed to the codebase's owner, naming the purpose each unit holds and where
  it lives afterwards, never made in passing.
- **Applicability:**
  - Dead code is code, a field, an error or a type that no production path, caller of the API or
    operator reads and no published interface offers on purpose. It goes with its tests and
    doubles, without a proposal. A name an interface offers for callers to list (one plumbing
    function of a preset) is published on purpose, not dead code; so is a double a test takes,
    declared beside the unit it stands in for as a variant of its construction.
  - Copies of one definition that differ only in a value hold no purpose of their own: merging
    them into one unit over that value needs no proposal.
  - A unit holds a purpose when, removed in thought, its purpose would reappear in a caller, or
    when it owns what its callers go through, however short or rarely called it is.
  - A longer but plainer form is no cost.
- **Purpose:** a count says nothing of the purpose a unit holds, and a fold edits a tested unit for
  a purpose not its own; whether two units hold one purpose is the owner's judgement, while the
  plainest body is the writer's.
- **Tier:** strict: a fold, a merge or a dropped pass-through is proposed to the owner, never made
  in passing; form: the plainest body, and dead code removed

### one-source-per-fact
- **Subject:** a value, a formula, a business rule or a piece of wiring that more than one place
  needs (a limit, a URL's form, a route's pattern, a list of statuses), wherever a literal or a
  formula is written.
- **Requirement:** it has one definition, which every other place reads, derives from or calls;
  before a literal or a formula is written, an existing definition is searched for.
- **Applicability:**
  - A copy is a place that must change when its source changes. Two definitions that only look
    alike, each changed for its own reason, are two facts. Reusing another definition's schema for
    a value both hold is reading the one definition.
  - Where the dependency order keeps a reader from the source, a fact that holds no business rule
    (a route's form, a key's name, a port's number) moves to a shared part below every reader,
    which all of them import, even where that part otherwise knows none of them. A fact of the
    domain stays in its module, and a reader the order keeps below the module keeps its own copy;
    so does a reader that cannot import the source at all (a file in another language, a tool's
    configuration, a library's value it does not export).
  - Such a copy is compared with its source by a test (the same values accepted and refused),
    unless the reader's type check, or a decode by the source's own definition on the way between
    them, refuses every difference. A check that runs only later, on a value the copy has already
    let through or refused, is no such comparison.
  - A storage constraint that backs a model's rule is no copy, and no test compares it with the
    model's rule; what the storage must declare is outside this rule.
  - A narrower list a lower layer keeps as its own check (the columns a write may set) is no copy.
  - A variant built for another host from other inputs is no copy.
  - A test's expected value is no copy: a test states by value the outputs it expects, so a
    changed source fails it.
- **Purpose:** each copy is one more place to keep in step, and copies drift; a fact kept in one
  place changes in one place, and a copy that cannot be avoided is caught by its comparison.
- **Tier:** strict

### behaviour-only-as-asked
- **Subject:** any change or plan that adds behaviour: a timeout, a cap, a retry, a fallback, a
  default for an absent value, a check, an option, a handled edge case, a typed answer for a case.
- **Requirement:** a change adds only the behaviour its request names or a rule requires, and
  its plan or its message states for each addition what the system loses without it (a comment
  in the code does not count). An edge case found in code the same change wrote is first met by deleting the
  code that made it possible.
- **Applicability:** behaviour, not units: a unit that takes a purpose out of another, or wraps or
  composes one instead of editing it, adds no behaviour.
  - A value written for a case its author holds impossible, only to satisfy a type (a default in
    a destructuring, a `?? 0`, a fallback on a not-found), is behaviour all the same: it is what
    the code does if the case comes.
  - Whether an addition was asked is read from the change's request, plan and message; on code
    already accepted, from the message of the commit that added it and the request that message
    names.
  - A fix of a security hole, of a loss of stored data or of a name a deployed party reads counts
    as asked. A useful addition nobody asked for is proposed, never written.
- **Purpose:** the agent that writes and the agent that reviews weigh each addition against the
  same request, and behaviour nobody asked for is code nobody specified, tested or will keep.
- **Tier:** strict: no default, fallback, retry, cap or check that neither the request names nor a
  rule requires; form: how the plan or the message states what each addition saves

---

## imports.md

### module-publishes-a-small-surface
- **Subject:** any import into a module or a shared part from code outside it, and what each of
  its entries exports. A shared part is a folder of code that modules or processes import and
  that is no module (a platform part, a package). An entry is a file of a module or shared part
  whose named exports are all that outside code may import.
- **Requirement:** outside code takes only names an entry exports, never a file behind it, a
  mapper, a check or move group, or a namespace import of an entry. Each entry exports by name,
  never by wildcard, serves one kind of reader, and gains a name only when a reader of that kind
  takes it; a name is exported by one entry.
- **Applicability:** every import from outside the module or shared part: from another module, a
  process, a script or a test.
  - The kinds of reader, each with its entry: the models (ids, models, their errors, wire shapes,
    and what a model's values say of a record); the services others call, and any unit a
    process's composition root provides (an implementation, a setting); the message declarations
    build-time wiring reads; the test support other parts' tests take. A module of models only
    has one entry.
  - A type a published method takes is published too: by the method's entry when the method's
    file declares it, by the models' entry when it is a model's.
  - An entry whose folder publishes every file whole (test support, a shared part's tables or
    settings) may re-export each file by wildcard.
  - A shared part that is no module follows the same split: code its readers do not run (a
    process's start, a migration runner, an end-to-end harness) sits behind an entry of its own.
  - Inside a module a file imports the file that defines a name, never its own module's entry.
- **Purpose:** a change inside a module reaches only the readers of the few names its entries
  list, and a reader of models or of message declarations loads no service and no data access.
  Code that imports a file behind an entry changes, or breaks, with every change inside the
  module.
- **Tier:** strict: outside code imports only names an entry exports, never a file behind it;
  form: how entries are cut (wildcard, one entry per name, one kind of reader each)

```diff
- export * from './services'                     // publishes the inner services too
+ export { CustomerOrderController, type CustomerOrderWhere } from './customer-order-controller.service'
```

### dependencies-point-one-way
- **Subject:** any import between parts of the code (files, a module's layers, shared parts,
  modules), static, dynamic, type-only or by a loader. A module's layers are its folders by kind of
  code (its domain, its services, its connections out), each one step of the declared order; the
  domain is a module's models and business rules.
- **Requirement:** a part imports only parts at or below its place in the declared order, never
  one above, and no two parts import each other, directly or around a loop, type-only imports
  included.
- **Applicability:** the order the project's instructions declare; with none declared, only the
  no-cycle clause holds.
  - In any such order the domain sits lowest (it imports no service, setting, data access or
    client), and the parts that assemble others (a use case, a process, its composition root) sit
    above everything they assemble.
  - An import of any entry of a module, its models' entry included, is an import of that module.
    A dynamic `import()`, an `import()` in a type and a loader's call are imports, and their
    specifier is a literal.
  - Where the project's instructions place a library (the folders that may import it, and in
    which form), an import of that library is judged as an import of a part at that place; a
    library they do not place sits below every part.
  - An import against the order stays only where the project's instructions for the importing
    folder name it and why.
  - A cycle between modules breaks one of two ways: the shared id or error moves to the module that
    owns it, or, where one flow orders both modules' writes, that flow moves to a use case above
    both; a cycle of reads breaks the first way.
  - An import of test support follows its own placement, not this order.
- **Purpose:** a part is read, built and tested without the parts above it, and no two parts form
  a cycle that makes them change together.
- **Tier:** strict

---

## modules.md

### domain-lives-in-modules
- **Subject:** a business rule, a status move, a model (the declared fields of one kind of domain
  record), the values a rule reads and its formula, and any shared part beside the modules that
  could take one of them. A module is one business capability's folder, whose mission fits a
  sentence, reached only through its entries.
- **Requirement:** it lives in the module whose domain it is, even when every module needs it.
  A shared part keeps only what holds no business rule and no model: tools such as what storage
  enforces, its own technical errors, settings, codecs and the builders of ids (a module's own id,
  even one every module reads, stays in its module), a generic base or interface a module extends
  or implements with no client in it, and clients.
- **Applicability:** code several modules share.
  - A module is one capability with its own models and words, never one per table or aggregate.
  - The values a rule reads (a price, a limit, a rate) and the formula over them are the rule's,
    even when a shared unit computes with them.
  - Where a rule sits inside its module is not decided here.
- **Purpose:** the shared parts are tools and data while the vocabulary is the domain's, so a module
  changes its rules without touching the others; a rule or a model in a shared part ties every
  module that imports the part to its changes.
- **Tier:** strict

### port-speaks-the-domain
- **Subject:** an edge to a system outside the process: a port's values and errors, those of a
  service over a client that has no port, and every caller that could see past it.
- **Requirement:** they are the domain's types and errors, never the client's; the client's answer
  is decoded into the domain's schema at the edge, and an answer that lacks a field fails there.
- **Applicability:** every such edge. An adapter implements a port, or a service, over a client;
  inside it the client's types are free. A repository, which answers in its storage's own shape
  for the record owner above it to decode, is no such edge; the record owner's methods are.
  Whether the edge has an interface of its own in front of it is not decided here.
- **Purpose:** the domain names no client, so another implementation fits the same edge, and a
  changed upstream answer fails at the edge, not deep in a flow.
- **Tier:** strict

### files-sit-with-what-changes-with-them
- **Subject:** any file added to or moved inside a module, and its test.
- **Requirement:** inside the domain's folder and inside the services' folder, the files of one
  model sit in a folder named for that model (its schema, its rules and its id in the domain's;
  the services over its records that the module keeps inside, in the services'); the services the
  module publishes sit apart from them, together in one folder of their own; a service and its
  setting sit together; a test's path mirrors the path of the file it tests, under the test folder
  the project's instructions name.
- **Applicability:** files inside a module, under the folder names the project's instructions
  give. The folders of a module's connections out (its data access, its adapters, its queues) are
  not covered here. A file that serves several models sits with the most specific model its name
  starts with, else with the model that declares what it takes. A setting several services read
  sits beside the lowest of them, the one the others are built over.
- **Purpose:** the services the module publishes are found in one place, a model's files are found
  by its name, and what changes for one reason changes in one folder.
- **Tier:** form

---

## module-edges.md

### depend-toward-stability
- **Subject:** any import from one module to another, the module's test support included.
  Subdomain types: core is where the business competes; supporting is needed to deliver the
  service but is not why customers choose it; generic is a problem the industry solves in a
  reusable way. The type says where the business invests, not how important a module is.
- **Requirement:** a module depends only on modules of a type at least as stable as its own:
  generic is the most stable, then supporting, then core, the most volatile.
- **Applicability:** where the project's instructions assign each module a type; a codebase that
  does not classify its modules has no such order.
  - A module's type is the first yes of three questions: do customers choose the product for it?
    core; does the industry solve it in a reusable way, bought or adopted? generic; otherwise
    supporting. Complexity and volatility are signals, not tests.
  - An import against this order stays only where the project's instructions for the importing
    folder name it and why.
- **Purpose:** a change in a volatile module stays out of the stable ones, as core domains change
  most; a stable module that imports a volatile one changes with it.
- **Tier:** strict

### no-interface-before-a-second-implementation
- **Subject:** a service over a client or over a storage access (a language model, a bucket, a
  payment gateway, a repository), and any interface declared in front of it. A client is a
  library's object that talks to an outside system; a port is an interface the domain declares, in
  its own words, for something outside that two or more implementations fill.
- **Requirement:** no separate interface stands in front of its one implementation: it is its own
  service with its construction, a test provides another construction of that service, and the
  port comes with the second real implementation.
- **Applicability:**
  - A repository is what a service needs: the service calls it directly, never through a port
    with an adapter over it.
  - A generic base made for any module to extend under its own key (a key built over a type
    parameter) is no interface over one implementation, however many modules extend it today.
- **Purpose:** an interface over one implementation repeats its methods and gains no substitution
  a test does not already have.
- **Tier:** form

---

## records.md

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

---

## module-flows.md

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
  of events. A use case is the unit above two or more modules that orders their writes in one
  request or delivery.
- **Requirement:** one use case runs it synchronously, called only by a handler: it calls each
  module's published service in turn, holds only the order of those calls, and calls no other use
  case; no transaction spans two modules.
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

---

## business-rules.md

### business-rule-is-pure
- **Subject:** a business rule (a check that refuses, a choice between outcomes, a cost, a move, a
  state), and any unit that could hold one: the record owner, a model, a handler, a use case. A
  state is what a record's values say of it, derived on read and never stored.
- **Requirement:** a business rule is a pure function of the values passed in (the time and ids
  included), typed over the fields it reads (a pick of them, or the model's whole field type for a
  move), never the model's class, and built from small pieces of one condition or one step each.
  It sits beside its model in a group named for its kind, which the model never imports, however
  few its callers: a piece other code calls is exported from the group, a piece only the group
  calls is an unexported function beside it. The service that writes reads what the rule needs,
  calls it and writes; the record owner and the model hold no rule.
- **Applicability:** the domain's decisions. Storage's own constraints (a column type, a check, a
  unique index), formatting and wiring are no business rules. A stored lifecycle field is a status,
  never a state.
- **Purpose:** a pure piece is tested with plain values and no setup, and a new rule combines
  tested pieces; a rule changes in its group and in the service that calls it, never in the
  record owner, and any plain value with those fields can be passed to it. A rule held in a
  handler is skipped by every other caller of the service, and one held in the record owner or
  the model binds every write of the record, those it does not govern included.
- **Tier:** strict: a rule is a pure function in its module's group, never in the record owner,
  the model or a handler; form: a pick or the whole field type, the pieces' size, the group's name
  and where an unexported piece sits

### status-move-is-a-checked-transition
- **Subject:** a change of a record's status, and the write that stores it. A status is a stored
  lifecycle field with a closed set of moves; a move is a pure transition from the status read to
  the next; a refusal is a typed failure a user can reach, from a check before a write.
- **Requirement:** a move takes the record as it was read and returns the next one, checked against
  one table of allowed moves; a move the table refuses is a defect; the write that stores a move
  takes the record as read with the move's result; a refusal a user can reach is a check of its own
  before the move, failing with a typed failure named for what refuses (`OrderShippedError`).
- **Applicability:** status fields with a closed set of moves; other decisions are plain business
  rules.
- **Purpose:** callers move a record they just read or moved, so a refused move means a bug; the
  write that gets the record as read can be conditioned on the status read, so a rival's move
  loses; a user's refusal gets a typed answer instead of a crash.
- **Tier:** strict: moves checked against one table, the write taking the record as read, a
  refusal a user can reach typed; form: the refusal's name

---

## comments.md

### comment-says-why
- **Subject:** any comment or doc comment in code, a build file or a script.
- **Requirement:** a comment in a body says why, never what: a decision and the alternative it
  rejected, a coupling surprising from a distance, an invariant a type cannot express, a usage
  constraint. A comment or a doc never restates the code, a name or a type, never marks steps, and
  never carries a ticket id or the change's history. Its form: a doc `/** … */` on a declaration or
  a member, a `/* … */` block for a note of several lines in a body, `//` for a one-line note and
  for a directive; a workaround's note takes the form its place and length give it. A comment, or
  a paragraph of a doc, on code that works around a defect or limit of a tool opens with the one
  fixed, searchable marker the project's instructions name, followed by the upstream issue or a
  word that none exists, then says what it works around and when it can go.
- **Applicability:** all comments and docs; the form clause, in a language whose comments take
  those forms.
  - A declaration, exported or not, or a member of a shape or a class carries a doc only where it
    has something to say that its name, its types and the rules do not (a limit, an order, what it
    leaves open, when each declared failure happens): one sentence in the domain's words that
    stands alone, and an optional second paragraph that says why. A workaround's paragraph is
    outside that count. A sentence that says in the domain's words what several declarations do
    together (what an update writes, what no wire shape holds) is no restatement.
  - A test-support export's doc names its role (a fake, a mock, a stub, a recorder, a fixture, a
    helper) and what it stands in for or builds, which a test's writer cannot get from its name.
  - Linter and compiler directives are code, not comments. A comment a change makes wrong was
    restating code: it goes.
  - The upstream reference a workaround names is no ticket id and no history of the change.
- **Purpose:** a comment that restates code goes stale with it and is acted on with full
  confidence, while a "why" does not; every workaround is found by one search and removed at the
  release that fixes it.
- **Tier:** form

```diff
- // loop over the lines and add up the totals
+ // the queue may deliver a message twice, so this write must stay idempotent
+ // <marker>(owner/repo#123): the client drops the header on a redirect; remove at 4.2
```

---

## steps.md

### flow-reads-in-run-order
- **Subject:** a flow: a function made of steps, a step being one call whose result later code
  reads.
- **Requirement:** its steps read in the order they run, never inside out: no call takes as its
  subject the result of a call that does work or can fail (`ship(getOne(id))`), no ternary nests
  in another; where later steps read several earlier values, one step a line with its value named,
  and a refused case leaves by an early return.
- **Applicability:**
  - A one-step transformation is one expression.
  - What serves a step without being logic is no step.
  - A value read by one call or by one returned value alone may be computed inside it
    (`update(order, OrderMove.ship(order))`,
    `return { order, invoice: yield* invoices.create(order) }`); the call's subject, the value it
    acts on, never is, unless it is a pure function's value, one that does no work and cannot fail
    (`archive.download(InvoiceKey.build(id))`).
  - An assertion is no step of the flow it checks: the value it checks may be read and shaped
    inside its arguments.
- **Purpose:** the code reads top to bottom as it runs, a step a line.
- **Tier:** form

### plumbing-sits-on-the-step-it-serves
- **Subject:** plumbing, what serves a step without being business logic (encoding, decoding,
  error mapping that re-types a failure without settling it, logging, retries, timeouts, a
  transaction, tracing), and any flow it could be written into.
- **Requirement:** it is attached to the step it serves, or to the function as a whole when it
  serves the whole result; never a wrapper call around the step (`withRetry(charge(order))`), never
  a branch in the logic (`if (failed) return die(…)`).
- **Applicability:**
  - A call whose result later steps read is a step, not plumbing, even when it decodes; the same
    call over the function's whole result is plumbing on the function.
  - A group of steps that one plumbing serves whole is one expression with that plumbing on it.
- **Purpose:** the logic reads as its steps, and what serves one step is found on that step.
- **Tier:** form

### step-used-once-stays-in-its-flow
- **Subject:** where a step of a flow is written.
- **Requirement:** a step used once stays with the flow that orders it: statements in its body, a
  named function expression in its pipeline (`pipe(lines, function buildTotals(lines) { … })`), or
  an unexported declaration in the same file, in the scope that holds the flow or at the file's top
  level (a function, or a constant that holds the step as a value), named for what the step does.
  A step used in two places becomes a declaration.
- **Applicability:**
  - A piece of a business rule is not covered here: where it sits, however few its callers, is
    the business rules' matter.
  - A step that carries plumbing of its own region (interruptibility, a transaction) may be
    declared apart, however few its callers, or stay in its flow.
  - The recovery at a flow's tail is no step of it: it sits at the flow's end, written at its
    catch or declared apart and called from there.
- **Purpose:** the flow reads whole, without a jump to a distant name used once.
- **Tier:** form

---

## functions.md

### new-abstraction-copies-its-precedent
- **Subject:** a new abstraction other code plugs into (a registry or group of handlers, a
  builder, a family of errors, a client), in its design as in its code.
- **Requirement:** before it is drafted, the nearest construct of a library the project uses is
  found and its mechanisms are listed in the design (what it brands, what it refuses at compile
  time, which values it captures at build and which per run, what its error says when a piece is
  missing, what it provides itself); the design copies each one or states why it departs.
- **Applicability:** not a function over one value, nor a kind of unit whose form is already fixed
  (a service, a schema, an error class). When nothing is found, the design names what was
  searched.
- **Purpose:** a precedent copied by name only reopens the holes its mechanisms close, which the
  library has already paid for.
- **Tier:** strict

### parameters-readable-at-the-call
- **Subject:** a function's parameters.
- **Requirement:** the smallest whole values that hold what it reads (the nested record, not its
  holder), at most two of them positional; a third parameter or any flag goes into one trailing
  options object, destructured where it is taken: `cancelOrder(order, { reason, refund })`. No two
  positional parameters share a type, so that a swap at the call fails to compile.
- **Applicability:**
  - More positional parameters where their types are distinct, so no two can swap unseen
    (`placeOrder(customerId, cartId, input)`).
  - Two positional parameters may share a type only where they are one kind of value in a time
    order (the record as read, then the record it becomes), or where a swap gives the same result
    (a check that two values are equal). A subject and a value observed of it, the parts a call
    joins in order (a prefix, then a name), and a value with its bound are no such pair: one of
    them takes a type of its own (a branded type) or moves into the options object.
  - A rest parameter counts as positional parameters of its element type.
  - An options object in place of fewer positional parameters is no break. A function written as
    one step of a pipe orders its parameters for the pipe.
- **Purpose:** a call reads without its signature, a third argument is read by its name so it
  cannot swap unseen, and any caller holding the value can call it.
- **Tier:** strict, outside test code: no two positional parameters of one type that can swap
  unseen; form: the two-positional limit, the options object, the smallest whole value, and the
  whole rule in test code, which writes no data a system keeps

### composed-function-states-its-type
- **Subject:** the type of a function, or of a service's method, that another module composes.
- **Requirement:** it is stated in full in its declaration, its failure and requirement types too
  where the type carries them.
- **Applicability:** a helper used inside its own module stays inferred, and so does a function
  whose type another API checks where it is registered.
- **Purpose:** a change of the body that changes its failures or requirements fails at the
  function, not at a caller in another module.
- **Tier:** form

### plumbing-is-functions-and-a-preset
- **Subject:** plumbing that the call sites of one client or flow need in different sets (a retry,
  an error mapping, a check of the result, a value provided to the calls under it), and each site
  that applies it. A plumbing function is one function from a step to a step, with one purpose; a
  preset is the default list of plumbing functions in their valid order.
- **Requirement:** each plumbing function is a function of its own, typed so that it takes what the
  plumbing function before it leaves and a wrong order fails to compile; the default set is a
  preset; a site takes the preset or lists the plumbing functions it needs, never chooses the set
  by a flag on a shared function, and never adds one of the preset's plumbing functions after the
  preset.
- **Applicability:** plumbing two or more sites share; one site writes its combinators in place.
  Plumbing of another kind than the preset's (a span, a log annotation) is not covered here. A
  plumbing function takes options only when a second site needs another value; a list two sites
  share becomes a second preset.
- **Purpose:** a site changes its behaviour by the list it writes, and a plumbing function changes
  in one place for every site that lists it. A plumbing function added again after the preset
  runs twice (a doubled retry), and one out of order changes what the next one sees (a mapping
  before a retry hides the failures the retry reads).
- **Tier:** strict: the order typed, and no plumbing function of the preset added again after it;
  form: plumbing functions and a preset rather than a flag

### variation-by-a-closed-key-is-a-total-table
- **Subject:** behaviour or a value that varies by a key from a closed set (a stage, a status, a
  kind, a mode), the codebase's own or a library's.
- **Requirement:** a table keyed by the set's literal union and checked total by the type checker:
  a literal checked against a record of the union (`as const satisfies Record<Stage, Row>`), or an
  object literal indexed at once by a value of the union (`{ draft: a, sent: b }[invoice.status]`);
  never a map built from entries whose keys widen to a string. Its rows are typed in full; what
  varies sits in the row (a level, a limit, a function the row holds), never in a choice the code
  makes between two calls, a branch on one member, or a chain of `if`s on the key.
- **Applicability:** only where a closed key selects the variant.
  - A branch on one member (`if (mode === 'x')`, a ternary, a predicate `kind === 'x'`) is a
    choice on the key: every other member, a new one included, takes the other side unseen. A
    match with an arm per member of a literal key, even one a library checks exhaustive, is a
    choice between calls too: its arms are the table's rows. A match over a tagged union's
    variants whose arms are one object keyed by the tags and checked total, each arm reading its
    own variant's fields (which one row type cannot give), is such a table. A test that picks the
    items of one member out of a collection (a find, a filter) selects data, not behaviour, and
    is outside this rule.
  - A table read at one place, whose rows are values that place picks, may be an object literal
    indexed at once by the union; a table read in two places or more, or one whose rows are
    functions, is a named constant checked against a record of the union.
  - A key whose set is open (any name a user or a deploy chooses), and a step each caller writes
    for itself over open data, are outside this rule.
- **Purpose:** a new key fails the type check until its row exists, and so does a wrong name;
  without the table it falls to a default or to the other side of a branch, and runs the wrong
  behaviour unseen.
- **Tier:** strict: a new key fails the type check, never falls to a default or to the other side
  of a branch; form: which total form, and the rows' layout

---

## services.md

### service-only-for-what-the-context-gives
- **Subject:** any unit a module or shared part declares, and whether it is a service or a plain
  function or constant. A service is a unit its holders receive by key from the context, which
  builds it, rather than by an import.
- **Requirement:** it is a service only when the context gives its holders something an import
  cannot: an implementation a test or another host stands in for; one build every holder shares
  (a client); a unit that reads other services when it is built; a value provided to the units
  beneath it (a per-stage setting, or a per-call value with a default: a value the context hands
  the calls beneath it, with a default where none is provided). Anything else is a plain function
  or constant.
- **Applicability:** every unit a module or shared part declares.
- **Purpose:** each kind is something only the context gives; anything else in the context adds a
  provide and a name for nothing. A shared client built as a plain function opens a connection or
  a pool at each call, and a seam reached by an import leaves a test nothing to stand in for.
- **Tier:** strict: a shared client and a seam a test replaces are services; form: everything else
  a plain function or constant

### unit-closes-over-its-own-dependencies
- **Subject:** where a unit's dependencies are provided: its constructions, and the code that
  assembles a process. A construction is how a unit is built with its dependencies; a closed one
  provides what the unit is built over, an open one leaves it for a test's doubles. A process is a
  running program the system deploys; its host is what runs it (a server, a serverless function);
  its composition root is the code that assembles its units and starts it (its assembly for every
  host, and each host's main or the file a serverless function starts from).
- **Requirement:** a unit takes its dependencies when it is built, so its operations require
  nothing of their callers; its closed construction provides the units it is composed over, each by
  that unit's own closed construction; its open twin leaves them open; the composition root
  provides only what no unit builds for itself.
- **Applicability:**
  - What no unit builds for itself (an implementation the process picks, a platform service, a
    client, a per-stage setting) stays open in every construction over it; the composition root
    provides it.
  - A unit every host must take wrapped has the wrap as its only closed construction: no closed
    construction of the unwrapped unit stays.
  - An operation handed a computation passes that computation's requirements through and adds
    none. A per-call value with a default is no requirement.
  - A unit a framework builds from a declared contract (a handler group) has no construction of
    its own: the process's assembly provides it the closed construction of each service it calls,
    kept apart from it so its test gives it doubles.
- **Purpose:** the wiring sits with the unit, so no composition root repeats the graph, no caller
  inherits a unit's dependencies, no host reaches the unit past its wrap, and a test of one unit
  reaches nothing past its doubles.
- **Tier:** strict: a unit every host takes wrapped has no closed construction of the unwrapped
  unit; form: which construction provides what

### setting-read-by-who-knows-it
- **Subject:** a setting, and every unit that reads one. A setting is a value a unit reads that is
  not its argument and that someone other than the unit's own code decides (the codebase's owner
  per stage, the deployment stack or the host, the operator), or that the code picks for a unit it
  reuses with other values (a client's model name). A fixed value of the unit's own rule (a
  limit a business rule holds, the address of the one page a client parses) is code, placed as
  any fixed value is. A stage is one deployment of the whole system; a secret is a setting only
  the operator may know.
- **Requirement:** it is supplied by the first who knows it:
  - the code, for a unit reused with other values: an argument, or a per-call value with its
    default;
  - the codebase's owner, per stage: a setting of its own, whose own construction reads it from
    configuration;
  - the deployment stack or the host (an address, a queue's URL): passed in by the composition root
    that receives it, itself or through a setting it provides; never read by a variable name inside
    the unit that uses it;
  - only the operator (a secret, a log level): configuration read by the construction that uses
    it, which also offers a variant that takes the value, for tests.
- **Applicability:** every unit, a reusable client included. Which construction provides a
  per-stage setting, and where a setting's file sits, are not decided here; nor is how the
  composition root receives a stack's value on a host whose deploy tool runs the root before the
  stack exists.
  - A library's read of the environment on the unit's behalf (a client's default chain) is the
    unit's read. The credentials and the region the host grants the process it runs (a cloud
    function's role) are the host's grant to the process, not a value the stack hands it: a
    library may read them so.
- **Purpose:** a configuration read of a value the stack knows reads it where the code runs, which
  may not be where the stack set it; a client that names no variable of the stack's stays reusable
  and testable; a stage's values change without a change of code.
- **Tier:** strict

---

## Derived, not written

- A model holds another module's record read-only and one way, never both ways: one-owner-per-record + dependencies-point-one-way.
- Another module's rule is called through its published names, never repeated: one-source-per-fact + module-publishes-a-small-surface.
- Another module's records are written only through what it publishes: one-owner-per-record + module-publishes-a-small-surface.
- Reaching two kinds of record is a unit composed over both record owners: one-owner-per-record + unit-keeps-one-purpose.
- Build-time wiring takes the messages' entry and so loads no service or data access: module-publishes-a-small-surface + dependencies-point-one-way.
- A module's service never calls the use case above it: module-flow-in-its-own-service + dependencies-point-one-way.
- A setting sits beside its service and the domain imports none: files-sit-with-what-changes-with-them + dependencies-point-one-way.
- A per-stage setting is open in every service and provided by the composition root: setting-read-by-who-knows-it + unit-closes-over-its-own-dependencies.
- A client takes the stack's address from its caller and reads its own secret: setting-read-by-who-knows-it + unit-closes-over-its-own-dependencies.
- A limit every command of a module passes is a wrap of the module's service: wrap-or-compose-by-who-needs-it + module-flow-in-its-own-service.
- A module's flow reaching another module's write in order is lifted into a use case, never chained: sync-call-or-event + cross-module-flow-is-one-use-case.
- A use case sends no event and applies no rule: cross-module-flow-is-one-use-case ("holds only the order of those calls") + module-flow-in-its-own-service + sync-call-or-event.
- An existing method that differs from another only by a value becomes one method taking it, without a proposal: variation-is-a-value + minimal-inside-each-unit.
- An existing export whose readers are gone is dead code, removed with its tests: module-publishes-a-small-surface + minimal-inside-each-unit.
- A port's adapter is the only code that names its client's types: port-speaks-the-domain + no-interface-before-a-second-implementation.
- A closed set kept on both sides of the dependency order is compared by the row's decode or, without one, by a test: one-source-per-fact + dependencies-point-one-way.
- A business rule's piece is named in its group and checked inside the method that changes the record: business-rule-is-pure + method-applies-its-own-rules.

## Left out

- `modelling-follows-the-subdomain-type` (owner-optional in the research): not written, as it is not counted in the 32 and waits on the owner; it would join `modules.md`.
- From `wrap-or-compose-by-who-needs-it`, DS's guard-wrap Applicability "languages that check an implementation against its interface" was dropped: the Purpose states the compile failure, and in a language without that check the wrap still names each operation.
- From `module-flow-in-its-own-service`, "a command that orders writes of two modules has its own unit above them, which calls this service as one step": it restated the use-case rule.
- From `one-owner-per-record` (merged aggregate writer): "commits its writes in one transaction" (the transaction rule of the roles folder keeps it).
- From `method-applies-its-own-rules`: its write-condition sentence and its example (the guard rule of the roles folder keeps them).
- From `sync-call-or-event`: "after its commit" and "naming no listener" (the send and message-name rules keep them).
- From `cross-module-flow-is-one-use-case`: "each module's call commits in its own transaction" (the transaction rule keeps it), and, in the L1 final pass, "(no rule, and no send: an event is sent by the module whose fact it is)": `sync-call-or-event` states who sends, and "holds only the order of those calls" already leaves out a rule and a send.
- From `domain-lives-in-modules`: "beside its model" (`business-rule-is-pure` keeps the placement).
- From `business-rule-is-pure`: "pieces are tested alone" (the tests folder keeps test placement) and the static form of a group (the typescript folder's idiom).
- From `step-used-once-stays-in-its-flow`, in the L1 final pass: where a business rule's piece sits ("exported, in its kind's group; unexported, a function beside the group") moved to `business-rule-is-pure`, so one rule states it.
- From `new-abstraction-copies-its-precedent`: "a layer" in its excluded kinds (a library's word; "a service" covers it in a principle).
- From `comment-says-why`: the project's marker spelling and its search command (a project fact, now a root `CLAUDE.md` line).
- From `depend-toward-stability` and `dependencies-point-one-way`: "a recorded decision" (the importing folder's instructions name the edge, as the owner's word of 2026-12-16 puts what an agent must know in its instructions).
- From `setting-read-by-who-knows-it`, "the owner, per stage" reads "the codebase's owner": "owner" keeps the one sense of the person who decides.
- Every "the code agrees" claim the bases put in a Purpose (allocation §4.5 X-2): none kept.
- No rule was deleted in the L1 final pass; how each open clause was settled is in the step's settled list, the code it changes in its alignment list.
