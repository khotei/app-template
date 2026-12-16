# Basis: design-roles-naming (merged from the bottom-up and top-down derivations)

Lab `rules-cleanup`, step L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` on
`docs/rules-cleanup`, read-only. A proposal; the owner decides.

**Answer.** The group's 50 units become **23 rules: 18 principles and 5 idioms** (3 Effect, 2
TypeScript). That sits between the bottom-up 26 and the top-down 9. Of the 50 units:
- 34 are absorbed by one or more rules;
- 6 follow from a combination;
- 1 is a project fact;
- 8 are dropped, 6 of them because another group's basis states them;
- 1 B half-unit is not yielded by any basis: stops Q3, "the values a rule reads are the rule's".

Every A requirement survives, and so does every B requirement except that half.

**Why 23 and not 9.** The top-down set reaches 9 by holding several requirements in one trait
(R2, R3, R5, R6 and R9 each carry three to five), and it puts binding text in Context ("not
hidden requirements", `format.md:13`) and in Applicability. Read that way, five A/B requirements
rest on a reader's inference (section 4, rows 2-6), and one A clause (S3: the check reads inside
the creating transaction) is lost. The bottom-up set drops 3 rules here (handled by combination
or by another group) and gains the 9 pairwise fixes of section 5.

**Resolutions followed** (`merged.md`): A1, A2, A3, A4, A5, A6, A7, A8, A11, A14, A38; L4/DC-C5
(the `Effect.ignore` ban scoped to a delivery's tail). **Open for the owner:** B1 (one tie-break),
which decides NB0's rank sentence.

**Conventions.** Every rule is a traits.sh trait. Examples use only neutral names: `Order`,
`Invoice`, `Customer`, `addresses`, `OrderLabel`, `OrderPolicy`, `OrderMapper`. All of them have
0 hits in the tree (`portability-design-roles-naming.md:14-15`). No rule has a link or a path, or
names another rule. Ids of today's units: H handlers, S service-roles, U use-cases,
W writes-and-sends, N naming, G naming-groups, M naming-messages, Y naming-symbols, V naming-verbs,
NB/Q name-and-body, SQ/SP stops.md questions and pairs.

---

## 1. The basis

### Layer: principle

#### 1. transport-stays-in-the-handler
- **Subject:** the boundary between a transport (an HTTP request, a delivered message, a CLI
  command, a scheduled job) and the application.
- **Requirement:** a handler holds all of the transport and nothing else.
  - It decodes the input.
  - It makes one call into the application: one service method, or one flow over modules.
  - It maps the outcome to its transport. Each expected failure becomes the transport's answer
    (a status, a logged skip). An unexpected failure is left to the transport's own failure path
    (an error response, a redelivery).
  - At most one read comes before that call: the read that finds the record the caller acts on,
    filtered by the caller as its owner.

  Below the handler, no unit knows what called it: no request, status, inbound message,
  redelivery or retry.
- **Applicability:** every inbound adapter.
  - A delivered event with several independent listeners (no order between them, no value passed
    from one to another) takes one call per listener, and each is ended on its own.
  - Listeners that must run in order are one ordered flow, taken by one call.
  - A wire shape is mapped only where it differs from the model; otherwise the model is returned
    as is.
  - A domain error whose transport answer is declared once (on the error or on the contract)
    passes through unchanged.
  - Code that wires handlers once at start is no handler.
- **Purpose:** a rule lives once, in the application, so one service serves an API, a worker and a
  script unchanged. What a request or a delivery makes of an outcome has one home, and a reviewer
  judges a handler as transport alone.
- **Absorbs:** H1; H2 (a handling's end is the transport's; a defect reaches the transport); H3
  (independent listeners, each ended alone); SQ7; U5 (a model returned as is).

#### 2. one-entry-unit-per-actor-and-aggregate
- **Subject:** the service a handler calls for one actor's reads and plain acts on an aggregate (a
  root and its children).
- **Requirement:** each actor and aggregate root has one unit, `<Actor><Root>Controller`
  (`CustomerOrderController`: `getOne`, `list`, `getLines`, `cancel`). It serves that actor's
  reads and plain acts on the root and its children.
  - A new operation of that actor is a method of this unit, never a service per child.
  - Every read it makes filters by the owner. Where a missing root must fail as not found, the
    root is read first.
  - A plain act is forwarded to the one service of its module that owns it.
- **Applicability:** an aggregate that an actor owns; an aggregate no actor owns has no such unit.
  A command with checks, writes or sends of its own is not forwarded through this unit. The
  handler calls that command's own service after this unit's owner-filtered read.
- **Purpose:** every read and act of the actor passes the owner check in one unit, never in a
  handler, so no endpoint skips it. A handler group depends on one unit per resource.
- **Absorbs:** S2 (in A2's form).

#### 3. cross-module-flow-has-one-orchestrator
- **Subject:** a flow that orders the writes of two or more modules.
- **Requirement:** one use case holds the flow, and only a handler calls it.
  - It holds only the order of its calls and its sends. It reads and writes through the services
    the modules export, holds no rule, and calls no other use case.
  - Each module's call commits in that module's own transaction. A step that must undo an earlier
    step's write is the flow's explicit compensation.
- **Applicability:** writes in two or more modules that must happen in order within one request
  or delivery.
  - A flow inside one module is that module's service, including the events it sends after its
    commit.
  - A read alone is no use case.
  - Nor is a check that another module answers before one module's flow; that module's service
    makes it.
  - Independent listeners of one event are no ordered flow: each commits alone.
- **Purpose:** a flow over modules has one path from the request to the last write, each rule
  stays with its owner, and no transaction couples two modules' tables.
- **Absorbs:** U1 (without the event clause, A3), U4.

#### 4. record-written-by-its-producer
- **Subject:** a stored record, and stored content used a second time.
- **Requirement:** each fact is stored once, by the step that produces it.
  - A flow never writes ahead a record that a later step produces (a reserved id, a pending
    placeholder).
  - Content used again is a new record that references its source
    (`invoices(id, orderId, objectKey, sourceId)`), never a copy of the content.
- **Applicability:** the system's own stored state. A cache or a read model rebuilt from its
  source is no second place, and neither is an append-only log of writes.
- **Purpose:** no two places must agree on one fact, and a failure has one home: the step that
  produces the record. A copy cannot drift.
- **Absorbs:** SP2, SP3.

#### 5. flow-commits-whole-or-writes-nothing
- **Subject:** the checks and writes of one module's flow.
- **Requirement:** a refused flow writes nothing, and an accepted one commits whole.
  - Every check that can refuse runs before the flow's first write.
  - The writes commit in one transaction of this module.
  - A check over the aggregate the flow writes runs in the unit that writes it, and it reads
    inside that transaction.
- **Applicability:** relational rows.
  - No call to the outside (a message send, a language model, a remote API) runs inside the
    transaction. Its answer is stored afterwards, in a transaction of its own.
  - Object storage joins no transaction. Its bytes are kept before the row that binds them, and
    deleted once the rows are gone.
  - A check over records the flow does not write (another module's answer, a count across the
    owner's other aggregates) runs before the transaction, over a plain read.
  - A decision that reads what an earlier write of the same flow stored (each item compared with
    the rows stored before it) runs after that write, inside the same transaction.
  - A write's own guard may repeat a check the flow made.
- **Purpose:** a refused flow leaves nothing behind, a check judges what its commit will see, and
  no transaction holds rows through a call to the outside.
- **Absorbs:** W1, W2, S3 (A1 case 1, and where case 2 reads).

#### 6. concurrent-rule-is-a-guard-in-the-write
- **Subject:** a rule that two concurrent writers could break between a read and a write.
- **Requirement:** the writing statement holds the rule, never a lock held in the process.
  - It re-asserts the state that was read: a conditional insert under a unique index, or an
    update `WHERE status = 'pending'`.
  - It sets only the fields its writer owns.
  - When it changes no row, it fails as a defect. That failure is never caught to answer a
    refusal or a success.
- **Applicability:** stored state with more than one possible writer; a single writer needs no
  guard.
  - "No row changed" means a lost race and a gone record alike.
  - A rule that no single statement can hold, such as a count across records, takes no lock: a
    concurrent overshoot is accepted.
  - A typed answer for a lost race is a check of its own, written only when explicitly asked for.
- **Purpose:** checks stay pure functions over a plain read, and no row is held while other work
  runs. The database stays the last judge, and a column a rival writer set keeps its value.
- **Absorbs:** W4 (the guard defined inline; the field clause).

#### 7. fact-sent-after-its-commit
- **Subject:** the send of a message that announces what a commit made true.
- **Requirement:**
  - The message is sent after the commit of the writes it reports, never inside the
    transaction.
  - Nothing the process controls (a shutdown, a timeout, a cancellation) stops the flow between
    that commit and the send.
  - A crash in that gap leaves the record waiting. Only an outbox closes the gap: never a retry of
    the send, a sweep by age, or a send moved inside the transaction.
- **Applicability:** any message whose consumer reads the record it names. Until a project adopts
  an outbox, the gap is its accepted cost. Once it adopts one, the outbox's own transaction holds
  the send.
- **Purpose:** a delivery always finds its record committed, and no send announces a write that
  rolled back. The one remaining gap has a known cost.
- **Absorbs:** W3 (order, accepted gap, rejected alternatives, a span no interrupt splits).

#### 8. started-work-always-ends
- **Subject:** a record that marks work as started (pending, running), and each unit on the path
  that moves it.
- **Requirement:** every outcome but success is ended by the unit on that path, with a write of
  its own that records the failed state and its cause. Such an outcome is a failure, an
  interrupt, or a refused send of the message that would carry the work. Work that a dead
  handling left started is ended by the next handling that finds it.
- **Applicability:** work that a user or another step waits on.
  - A message no one waits on (a notification with no record) has nothing to end: its refused
    send is logged.
  - A record whose announcing message was lost to a crash after the commit reaches no handling.
    It stays as the send's accepted gap.
- **Purpose:** no outcome the process sees leaves work started, so a reader of its status always
  gets an answer.
- **Absorbs:** W3 (a refused send fails the record when a user waits); H2 (the called service
  ends its work on any outcome but success, an interrupt included, and ends what a dead handling
  left).

#### 9. delivery-is-safe-to-repeat
- **Subject:** the handling of a message that may arrive more than once.
- **Requirement:** a second run changes nothing the first did not.
  - The handling reads the work's record and writes under the status it read, never through a
    table of handled message ids.
  - An outside call whose repeat harms (a charge, an email) runs only after the conditional write
    that claims the work (`pending → charging`).
  - For an outside call whose repeat only costs money, the change says that it is paid again per
    delivery.
- **Applicability:** at-least-once delivery: queues, webhooks, retried jobs. That includes each
  listener run inside one delivery, since a failure of one redelivers to all. An in-process call
  made once is no such handling.
- **Purpose:** a redelivery neither repeats harm nor writes twice.
- **Absorbs:** H2 (idempotency), H3 ("each is safe to run twice").

#### 10. message-names-the-fact
- **Subject:** the name of a message that one part of a system sends for others to react to.
- **Requirement:** the message is named `<Object><PastVerb>` (`OrderShipped`), for the fact its
  sender's commit made true.
  - It is never named for a listener or the work a listener does (`OrderPlaced`, not
    `ShipOrder`).
  - Its tag and its queue take that name.
  - Each listener is named for its own work (`notifyCustomer`).
- **Applicability:** events. In a design that also has commands, a command sent to one known
  recipient is named for its work.
- **Purpose:** a second listener is added without a new name or a change to the sender, and no
  message is ambiguous between a fact and an order.
- **Absorbs:** M1 (without the handler clause, A8).

#### 11. deployed-contract-renamed-by-migration
- **Subject:** a rename of a name or field that another deployed party reads: a message's tag or
  field, a queue's name, an API route, a stored value.
- **Requirement:** the rename is a migration, not a refactor.
  - The change names each deployed environment that holds the old name, and what would be lost
    there (work queued under it, a caller of it).
  - It lands only with the explicit approval of whoever owns those environments.
- **Applicability:** once any environment has deployed the name. Before that, it is a plain
  rename.
- **Purpose:** a refactor never drops queued work or breaks a caller. Only the change itself can
  show this loss: the type checker accepts any rename, and a declarative deploy treats a renamed
  queue as a new one and removes the old one with what it holds.
- **Absorbs:** M2 (widened to any deployed contract).

#### 12. nested-route-is-the-link
- **Subject:** HTTP routes for a thing, and for its link to another thing.
- **Requirement:** the top-level route acts on the thing itself (`DELETE /addresses/:id`). The
  route nested under the other thing acts on the link: `PUT` and `DELETE
  /orders/:orderId/addresses/:id` link and unlink, and the address stays.
- **Applicability:** HTTP resource APIs. An RPC-style contract names the act instead.
- **Purpose:** the path alone says whether a delete removes the thing or the link, so the thing
  needs no second noun where it is used.
- **Absorbs:** SP1 (the route half).

#### 13. argument-shapes-derive-from-the-model
- **Subject:** the type of an object that a domain service's method takes.
- **Requirement:** the type is derived from the model's own field declarations.
  - New or changed fields use the model's create and update variants.
  - A filter is the service's one filter, a pick of the model's fields (`OrderWhere`). A method
    that needs more narrows it in place (a key made required, a smaller pick).
  - Only what no derivation gives is a type of its own, `<Model><Method>` (`OrderCreate`). When
    the method takes two, the type adds the argument's role (`OrderUpdateWhere`).
  - Each such type is declared in the file of the service that takes it, never in the model's
    file.
- **Applicability:** domain services. A unit that faces an actor publishes its own filter per
  model. That filter is picked from the model, never from a store's filter, so the store's filter
  can change behind it.
- **Purpose:** the model's field list is the one author of every shape a method takes. The model's
  file says what the concept is, not how a service is called.
- **Absorbs:** Y2.

#### 14. name-carries-its-role
- **Subject:** the name of a type, class or file that plays a role: a service, an error, a
  handler, a use case, a client, a mapper.
- **Requirement:**
  - A type or class is `PascalCase` `<Name><Role>`, and its last noun is the role it plays
    (`OrderNotFoundError`, `OrderStore`, `PlaceOrderUseCase`, `OrderShippedHandler`).
  - A file is `kebab-case` `<name>.<role>` plus the language's extension. Its suffix comes from
    the project's closed list, and `<name>` is singular like its folder.
  - A new role or suffix joins its list before it is used.
- **Applicability:**
  - A model, a value or a message is named for what it is (`Order`, `OrderId`, `OrderShipped`)
    and takes no role noun.
  - A file that no suffix fits is named `<owner>-<what>` for what owns it, or takes the kebab form
    of the one name it exports.
  - Entry files, a tool's config and generated files keep the names their tool expects.
- **Purpose:** the name says what kind of unit a caller holds and what a file may import. No
  suffix is made for one file.
- **Absorbs:** Y1, N1, N2.

#### 15. service-named-by-its-role
- **Subject:** the class name of a service inside a module, and the verbs of its methods.
- **Requirement:**
  - The name is `[<Actor>]<Model>[<Aspect>]<Role>`. The role is the noun of the first row below
    whose "Picked when" is yes, never a bare `Service`, `Manager` or `Facade`.
  - Its methods use that row's verbs.
  - A unit that no row fits adds a row with its verbs before it is used. Its noun is by default
    the agent noun of its main verb (`notify` → `Notifier`).
- **Applicability:** services inside a module.
  - A role's verbs hold for its methods over any general verb list.
  - A flow over modules is named for its act, `<Verb><Object>UseCase`, and its one method is
    that verb.
  - A client of an outside system is named for that system (`<System>Client`).
  - A configuration value takes no role.
- **Purpose:** the role says what a caller holds and may do. A method outside its role's verbs
  shows a unit doing another role's work (GRASP: one responsibility per role; SRP: one reason to
  change).
- **Absorbs:** S1, V2, U2 (its name).

  | Role | Picked when (first yes) | Verbs |
  |---|---|---|
  | `Controller` | it serves one actor's reads and plain acts on an aggregate root and its children, for a handler | `getOne`, `list`, `get<Child>`, `get<Child>s`, the act it forwards |
  | `Aggregator` | it opens the one transaction that writes two or more models of one aggregate | `create<Child>`, a move's verb (`ship`, `cancel`), the verb of the command it writes (`reorder`) |
  | `Store` | it owns the plain reads and writes of one model's records | `getOne`, `getMany`, `getFirst`, `list`, `count`, `aggregate`, `create`, `update`, `delete` |
  | `Messager` | it accepts a command, runs its checks, records it and sends it on a queue | the command's verb (`place`, `reorder`) |
  | `Replier` | it runs the work a delivered message asks for, and ends that work's record | `reply` |
  | `Generator` | it asks a language model for one output and stores it on a record | the output as a verb (`label`) |
  | `Refresher` | it syncs its records from an outside source | `refresh` |
  | `Limiter` | another module, or several services, refuse work past a quota through it; it writes nothing | `ensureBelow<Quota>` |
  | `Meter` | it wraps a client's calls and records their usage | `<verb>To(<owner>)` |
  | `Authenticator` | it recognises a caller by a credential | `authenticate`; the verb of a credential's first use (`signIn`) |
  | `Calculator` | it derives a number, a sum or a window from records and writes nothing | `get<Value>` |
  | `Builder` | it assembles another unit's input from records and writes nothing | `get<Value>`, or the verb of what it derives (`condense`) |

#### 16. verb-marks-the-kind-of-work
- **Subject:** a function's or method's name.
- **Requirement:** the name starts with a verb that marks its kind of work.
  - **Pure:** `build` derives a value; `ensure` guards an invariant and fails; `diff(wanted,
    stored)` returns what to create and what to update; `is`/`has` is a predicate.
  - **Impure fresh value:** `generate`.
  - **Reads:**
    - `get…` reads one named thing (`getOne`, `getMany`, a child, a stored payload, a value
      derived in one place), and fails with a not-found error where it can be absent;
    - `getFirst` returns an optional, and its absence is an answer;
    - `list` reads every record or a browsed page, with no filter;
    - `count` and `aggregate` read totals (`aggregate<By>` for a grouping).
  - **Writes:** `create` stores a new record, `update` never creates, `delete` removes. A
    one-field write is named for its intent (`rename`).
  - **Data access:** the database's own verbs (`select`, `insert`, `update`, `delete`).
  - **Domain act:** it takes its own verb (`ship`, `cancel`) in place of this list.
- **Applicability:** functions and methods. A service's `ensure<State>` reads what the pure check
  needs, calls it, and writes nothing. Classes, types and files are named for their role.
- **Purpose:** a reader tells a pure function, a read and a write apart by the verb alone.
- **Absorbs:** V1 (`count` added, A11; `get` and `create` one meaning each).

#### 17. name-and-body-say-one-thing
- **Subject:** a public name that a change adds or renames, or whose body it changes.
- **Requirement:** the name, its parameters, its result and its errors read as one true sentence
  about the body.
  - **The name says the intent:** what is true after the call or what it returns, not how
    (`orders.update(order, { status: 'shipped' })` → `shipments.ship(order)`). A call that needs a
    comment beside it fails.
  - **The body does exactly that,** in steps one level below the name: no more, no less, never
    the opposite. A `getProfile()` that also stamps the visit becomes `getProfile()` and
    `touchLastSeen()`.
  - **The sentence needs no "and".** A unit that needs one is split, or named by the word one
    level up that is true of every part (`validates the order and saves it` → `placeOrder`).
  - **A name that will not come** is reported as a design finding, never settled with a vaguer
    word.
- **Applicability:** exported functions, methods, types and errors. A private one-line helper is
  judged at its call site. `process`, `handle`, `manage`, `data` and `helper` fail, unless the
  project's glossary defines the word for a role (a handler's `handle`).
- **Purpose:** a reader acts on the call, not the body. The name, the parameters, the result and
  the errors are all a reader trusts.
- **Absorbs:** Q1, Q3, Q6; Q4 (its "one level").

#### 18. one-concept-one-form
- **Subject:** a new name or signature, against the words and shapes the codebase already has.
- **Requirement:** one concept has one word and one form across the codebase.
  - A new name is not a synonym of the word already used for its concept, and not a word already
    used for another concept. One verb for two acts is a pun.
  - A thing keeps one noun wherever it is used.
  - A new function or type takes the form its neighbours of the same kind have: verb, argument
    order, absence form, case, file kind.
  - An operation that a neighbouring unit already offers is called, never made again under a new
    name.
- **Applicability:** wherever a neighbour of the same kind exists.
  - A neighbour that breaks a rule of its kind is no precedent.
  - A first of its kind follows the rules for its kind.
  - A word the project's glossary defines means only what its entry says.
  - A rename to a synonym fixes nothing.
- **Purpose:** the agent that writes and the agent that reviews copy one form, and no reader meets
  a pun or a synonym.
- **Absorbs:** Q2, SQ9, SQ2 (the neighbour half), SP1 (the noun half), Y3 (case), NB7 (a synonym
  swap is no fix).

### Layer: idiom

#### 19. operations-grouped-by-meaning (TypeScript)
- **Subject:** an exported function that is not a service method, and a fixed value that only one
  class reads.
- **Requirement:** it is a static of the one class named for its meaning (`OrderLabel.build`,
  `OrderPolicy.maxLines`), even when the group has a single member. A new group is added only
  where its folder has none of that meaning.
- **Applicability:** these stay functions or module constants:
  - a helper that one flow uses (unexported, beside it);
  - test support;
  - a factory that returns a class a caller extends, or one called once per element of a list;
  - a fixed value read by two classes, by a module function or by another file;
  - a list or a lookup table;
  - a value read in the class's own base-class expression, where the class is not yet defined.

  A test may keep its own copy of an expected value.
- **Purpose:** every operation of one meaning is found under one name, and a value sits with the
  rules that read it.
- **Absorbs:** G1 (A6's per-element factory included), Y4.

#### 20. static-calls-static-by-class-name (TypeScript)
- **Subject:** a static member that calls another static of its class.
- **Requirement:** the call names the class (`OrderPolicy.ensureOpen`), never `this`.
- **Applicability:** static methods and static fields that hold a function. A static field's
  initializer that runs once on the class (`Layer.effect(this, this.make)`) keeps `this`.
- **Purpose:** a static written as a method, a `function` or a generator loses `this` when it is
  held as a value (`{ move: OrderMove.ship }`); only an arrow keeps it. Naming the class works in
  every form, so no reader has to know which form a static has.
- **Absorbs:** G2 (A5).

#### 21. effect-delivery-tail-ends-by-tag (Effect)
- **Subject:** the tail of an Effect handler of a delivered message.
- **Requirement:** one tail ends each expected error by its tag (`Effect.catchTags`) and lets a
  defect through. The tail never uses `Effect.catchCause`, `Effect.catchDefect`, a catch of every
  error, or `Effect.ignore`.
- **Applicability:** a delivery handler's tail. Elsewhere, a failure nobody waits on (a
  notification's refused send) may be ignored.
- **Purpose:** a defect returns the message to the queue for redelivery or dead-lettering, and an
  expected failure is ended exactly once.
- **Absorbs:** H2 (the tail).

#### 22. effect-commit-to-send-uninterruptible (Effect)
- **Subject:** an Effect flow that commits and then sends.
- **Requirement:** the flow, from its commit through its send, is uninterruptible as a whole:
  `Effect.uninterruptible` is given as the last argument of its `Effect.fn`. A long outside call
  inside that flow is `Effect.interruptible` on its own.
- **Applicability:** Effect code that sends after a commit. A flow with nothing after its commit
  needs none.
- **Purpose:** an interrupt (a shutdown, a timeout) never lands between the commit and the send.
- **Absorbs:** W3 (the form).

#### 23. effect-layer-names (Effect)
- **Subject:** the name and place of an Effect `Layer`, and of a program that a host runs.
- **Requirement:**
  - A service's layer is a static on its class: `layer` for the primary one, `layer<Variant>` for
    each other one (`layerTest` for its test double), and a function when it takes options.
  - A layer that no single class owns is a `PascalCase` constant: `<Owner><What>Layer`, or
    `<Model>Test` for a test assembly (`layer<Model>Test(…)` when it takes options).
  - A layer or program that runs work is named for that work, never `run`, the word of the
    runners that take it.
- **Applicability:** Effect layers. A layer for a service whose class is declared elsewhere (a
  port) is a constant `<Service><Variant>` in the code that implements it.
- **Purpose:** a double sits with the service it stands in for, under the name the Effect team
  gives a variant: "`layer` for the primary layer and descriptive suffixes for variants (e.g.
  `layerTest`, `layerConfig`)". A runner's word never names what it runs.
- **Absorbs:** Y5, Y3 (layer constants), V1 (`layer<Variant>`, never `run`), G1 (layer statics).

---

## 2. Every block of today, and its fate

Worth comes from `matrix-design-roles-naming.md`.

| block of today | worth | fate | by which rule(s) |
|---|---|---|---|
| H1 handler-calls-one-thing | B | absorbed | 1 (the example becomes `OrderMapper.build`, A14); the module-entry import is a project fact |
| H2 message-handled-once | A | absorbed, split | 9 (idempotency); 8 (the service ends its work); 1 (a handling's end is the transport's); 21 (the tail). "Once, unretried" is a project fact |
| H3 queue-handlers-in-the-worker | B | derived | 1 + 9. The topology and placement are project facts |
| H4 handler-span | C | dropped | see section 3 |
| S1 service-named-by-its-role (+ table) | B | absorbed | 15. `RowCodec`, the carve-outs and the file form are project facts |
| S2 one-controller-per-aggregate | B | absorbed | 2 (A2's form) |
| S3 creating-check-in-its-creator | A | absorbed, split | 5 (case 1: in the writer, inside the transaction; case 2: read before); 6 (overshoot). Case 2's place is derived (section 2.1) |
| U1 use-case-is-what-a-handler-calls | B | absorbed | 3 (without the event clause, A3) |
| U2 use-case-is-a-service | B | derived | 3 + 15. The service form is effect-core's `context-holds-only-what-only-it-gives` |
| U3 first-use-case-creates-its-folder | B | project fact | — |
| U4 use-case-holds-only-its-flow | B | absorbed | 3 |
| U5 sets-in-one-batch-call | C | split | "a model as is": 1. The batch half is dropped here and handed to the data group (section 3) |
| W1 checks-before-writes | A | absorbed | 5 |
| W2 writes-in-one-transaction | A | absorbed | 5; `Transaction`'s `run` form is a project fact |
| W3 send-after-commit | A | absorbed, split | 7 (order, gap, rejected alternatives); 8 (a refused send fails a waited record); 22 (the form). The queue service's refusal behaviour is a project fact |
| W4 no-lock-in-the-process | A | absorbed | 6 |
| N1 file-name-carries-its-role (+ table) | B | absorbed | 14; the suffix table is a project fact |
| N2 file-without-a-role-names-its-owner | C | absorbed | 14 (Applicability); the owner chain is a project fact |
| G1 exported-function-is-a-static-of-its-group | C | absorbed | 19; layer statics are 23; "a model's rules sit in its kind's group" is the data group's `model-rules-beside-the-model`; the app exceptions are project facts |
| G2 static-called-by-class-name | C | absorbed | 20 (A5) |
| M1 event-names | B | absorbed | 10; the handler clause is derived (A8, section 2.1) |
| M2 deployed-message-keeps-its-wire | A | absorbed | 11 (widened) |
| Y1 type-names | C | absorbed | 14 (with the service and use-case forms in 15) |
| Y2 method-argument-types-from-the-model | B | absorbed | 13 |
| Y3 constant-names | C | absorbed, split | case: 18; `Layer` constants: 23; "a layer read once is inline" and `as const`: dropped |
| Y4 class-fixed-value-is-a-static | C | absorbed | 19 |
| Y5 test-layer-is-a-layer-test-static | C | absorbed | 23; the recorder and fake shapes are project facts |
| V1 verb-marks-the-kind-of-work (+ list) | C | absorbed | 16; `layer<Variant>` and the `run` ban: 23 |
| V2 role-has-its-verbs (+ list) | C | absorbed | 15 (a Verbs column) |
| NB0 six-questions-head-the-naming-rules | C | dropped | its questions are 16-18; its rank is B1 (section 3) |
| Q1 the name tells the intent | C | absorbed | 17 |
| Q2 one word per concept | C | absorbed | 18 |
| Q3 the body does what the name promises | C | absorbed | 17 |
| Q4 one level of abstraction | C | derived | 17 + effect-core's `flow-reads-in-run-order` (A7) |
| Q5 cohesion | C | dropped | design-structure's one-purpose rule (section 3) |
| Q6 one sentence, no "and" | C | absorbed | 17 |
| NB7 finding-names-the-question | C | dropped | the reviewer's finding format; the synonym clause is in 18 |
| SQ1 what breaks if removed | C | dropped | design-structure's removal rule |
| SQ2 already in Effect, Alchemy or the code | B | absorbed in part | neighbour half: 18; library and precedent half: effect-core's `library-read-at-its-source` and `library-module-before-hand-rolled` |
| SQ3 rule a pure function in a module | B | not covered | section 4 of the self-check |
| SQ4 named for what it returns; wraps or composes | C | derived | 17 + design-structure's `unit-keeps-one-purpose` |
| SQ5 test helper beside its one test | C | dropped | tests group's `test-support-lives-with-its-users` (A38) |
| SQ6 who reads it? none: not written | C | dropped | effect-core's `contract-states-exactly-what-crosses-it` + design-structure's dead-code clause |
| SQ7 the unit knows only its own | B | absorbed | 1 |
| SQ8 flow top to bottom, one tail | C | dropped | effect-core's `flow-reads-in-run-order` and `each-failure-has-one-settler` |
| SQ9 the neighbour's shape | C | absorbed | 18 |
| SP1 one noun; the path says what a delete means | B | derived | 18 + 12 |
| SP2 a use case writes only its own actor's | B | absorbed | 4 |
| SP3 reuse by `sourceId`; bytes stored once | B | absorbed | 4 (a link table as a second noun: 18) |
| SP4 a diff and a read take Effect's and the neighbour's | C | derived | 16 + effect-core's `library-module-before-hand-rolled`; the pair is deleted, as stops.md's own head asks |

Tally, one primary fate per unit (50):
- **Absorbed (34):** H1, H2, S1, S2, S3, U1, U4, U5, W1, W2, W3, W4, N1, N2, G1, G2, M1, M2,
  Y1, Y2, Y3, Y4, Y5, V1, V2, Q1, Q2, Q3, Q6, SQ2, SQ7, SQ9, SP2, SP3.
- **Derived (6):** H3, U2, Q4, SQ4, SP1, SP4.
- **Project fact (1):** U3.
- **Dropped (8):** H4, NB0, Q5, NB7, SQ1, SQ5, SQ6, SQ8.
- **Not covered (1):** SQ3 (its values half).

### 2.1 What each combination yields

- **H3** = 1 + 9. Each independent listener is one call, ended alone and safe to repeat.
- **H3/M1, the handler's name (A8)** = 14 + 17. `<Message>Handler` and `<Work>Handler` are both
  true names, so both pass. No clause is needed.
- **U2** = 3 + 15. One `<Verb><Object>UseCase`, one method, and no transaction of its own (A4).
  That it is a service, not a function, comes from effect-core's rule 8 (a test swaps it).
- **S3 case 2** = 5 + 6 (+ 15's `Messager` row). An owner-wide count is read before the
  transaction, in the command's service, and the overshoot is accepted.
- **Q4** = 17 + effect-core's `flow-reads-in-run-order`. The steps are one level below the name.
  A piece of a model's rule is cut out even when it is used once.
- **SQ4** = 17 + design-structure's `unit-keeps-one-purpose`. A unit is named for what it
  returns, and a new purpose wraps or composes.
- **SP1** = 18 + 12. One noun, and the nested path is the link.
- **SP4** = 16 + effect-core's rule 2. `diff(wanted, stored)` uses the library's array
  operations, and reads use the neighbour's `getOne`.
- **H2's claim** = 9 + 6. The claim is a guarded write; a lost race dies and the message is
  redelivered.
- **W3 and H2 under interrupt** = 8 + 22. In Effect, both the send and the end of work survive an
  interrupt.

---

## 3. Dropped, and why nothing is lost

- **H4 handler-span (C).** The code holds the span form 15/15 (matrix). The bottom-up derivation
  needed "the Effect group's span rule", but the effect-core basis drops
  `effectful-function-follows-llms` (its section 3). So the derivation has only one leg. If the
  owner wants the span form written, it is one Effect idiom in that group.
- **U5, the batch half (C).** Its Subject is data access, not a use case (matrix). The data group
  states a service's where with "a list" (`where-in-two-forms`), answered whole by the database
  (`repository-question-is-a-where`). Handed over: that group can add "a set is one question,
  never one call per id" to its Applicability. If it declines, a C requirement is lost.
- **Y3, "a layer read once is written where it is read".** The code kept the named constant
  against it (history A#3), and lint and tsc refuse the inline form.
- **Y3, `as const`.** Worth C, taste; no finding or dispute about it is recorded.
- **NB0 six-questions-head-the-naming-rules.** Its questions are rules 16-18. Its rank sentence
  ("another rule's line … is a defect of that line") is a rule about rules, which a trait set does
  not hold. Whether any tie-break stays is B1, open.
- **NB7 finding-names-the-question.** The finding format is the reviewer agent's, and question
  numbers no longer exist. "A synonym swap is no fix" is in rule 18.
- **Q5 cohesion.** The requirement (one purpose per unit) is design-structure's
  `unit-keeps-one-purpose` / `one-purpose-per-unit`. **Its measure is lost unless that rule takes
  it.** The measure is "list per member what it requires, who calls it and who would ask for its
  change", plus the ranked kinds of cohesion. Neither design-structure basis holds it (`grep -i
  "cohesion|who calls"`: 0 hits). It is worth C.
- **SQ1.** This is design-structure's removal rule (`fold-is-the-owners-call` /
  `minimal-inside-the-unit`). Its "the purpose reappears" test also answers the wrap case.
- **SQ5.** A38 settles it in the tests group's `test-support-lives-with-its-users`.
- **SQ6.** effect-core's `contract-states-exactly-what-crosses-it` ("no field nobody reads") plus
  design-structure's dead-code clause. The owner's C#4 kept three names that only tests read.
  That boundary is design-structure's to write.
- **SQ8.** effect-core's `flow-reads-in-run-order` and `each-failure-has-one-settler` state it
  whole.
- **G1, "a model's rules sit in its kind's group, never on the model".** This is the data group's
  `model-rules-beside-the-model`.

---

## 4. Project facts to rehouse

None of these belongs in a portable rule. The first two need a home that loads where the code is
written, not only a map (model failure 1).

- **N1, the suffix list:**
  - the whole table with its Holds and Where columns (`.model`, `.util`, `.port`, `.service`,
    `.use-case`, `.events`/`.queues`/`.llm`, `.table`/`.entity`/`.repository`, `.client`,
    `.http`, `.middleware`, `.mapper`, `.handler`, `.stack`, `.template`, `.app`/`.resource`,
    `.layer`, `.command`, `.test`/`.e2e`, `.test-fixture`/`.test-util`,
    `.test-fake`/`.test-layer`/`.test-setup`);
  - the entries (`index.ts`, `main.ts`, `<app>.layer.ts`, `<app>.main.ts`);
  - floci, `make app-start`/`app-deploy`, and drizzle-kit's `*/*.table.ts` glob.
- **H3, a decision with no doc home today:**
  - one queue per event;
  - another module's listener runs inside the event's one handler;
  - a queue per listener is a decision change.

  `portability-design-roles-naming.md:147` found no doc that holds the listener part. Proposed
  home: the decision `events-as-queue-messages`.
- **H3:**
  - queue handlers live in `apps/queues/<module>/`;
  - each is given once to the one chain `AppQueues = Queues.make(…).handle(…).provide(…)`
    (`apps/queues/queues.ts:24`);
  - tsc refuses a queue that is unhandled or handled twice;
  - the workers run one host per queue.
- **H2:** queues deliver once, unretried (the transport's retry policy).
- **H1:**
  - a handler calls only what its module's entry exports;
  - a service's `layer` or the app's root provides the data layer.
- **S1:**
  - the role exemplars (`ChatReplier`, `ChatTitleGenerator`, `LlmPriceRefresher`,
    `IdentityAuthenticator`, `UserLlmUsageCalculator`, `ChatContextBuilder`);
  - `RowCodec` in the `Store` row;
  - the carve-outs: a package's or kernel part's `.client`, a script's `<topic>.service.ts`, a
    setting in `services/` with no role, and Guard as a glossary term (a check by
    configuration);
  - the file form `[<actor>-]<model>[-<aspect>]-<role>.service.ts`.
- **S2/A2:** the chat handler calls `ChatMessager` after `UserChatController.getOne`
  (`apps/api/chat/chat.handler.ts:13-14,58-64`).
- **S3/A1:**
  - the owner-wide count is `<Model>Messager.layerWithLimits`
    (`chat-messager.service.ts:153-155`);
  - `ChatPolicy.ensureNoActiveRun` runs before the transaction at
    `chat-aggregator.service.ts:80`, which is the recorded defect (`roadmap.md:1099-1101`);
  - the two `Limiter`s (`UserLlmUsageLimiter`, `LlmUsageGlobalBudgetLimiter`) live in usage and
    are called by chat (`git grep -l`).
- **U3:** the first use case creates `application/use-cases/<module>/`, its Biome override and
  the plugin's entry exception (architecture.md › A use case). No use case exists today.
- **W2:** the transaction service is `Transaction`; its `run` is piped on the writes or given as
  the effect function's last argument.
- **W3:**
  - `<Message>Queue.send` logs a refusal and fails with it (`aws.md:267`);
  - the lost-send gap is accepted, and an outbox comes only on the owner's word;
  - which senders fail their record ("the order is never packed").
- **W4:** how a guard is built here: `RETURNING` filtered to non-empty, and `DbQuery.orDie`
  (database.md#guards).
- **N2:** the owner chain: package, kernel part, app, sub-entry (never a module's layer folder,
  `domain/` or `queues/`), and a model's, inside a module.
- **G1:**
  - the `<App>App` statics and the `<App>AppLambda` constant;
  - `layerClientFrom<Source>` on our class over a library client;
  - the Alchemy template factories (`SQSQueue(queue)`, `LambdaWorker(…)`);
  - "`scripts/` and `runtime/` read as `application/`".
- **M1:**
  - every queue message is an event;
  - a queue's name is the event's kebab form;
  - the handler is entered in the `apps/queues` chain.
- **M2:** an Alchemy apply deletes a renamed queue together with its dead-letter queue.
- **Y2:**
  - six types break the rule today (`AggregateChatWhere`, `ContextChatWhere`,
    `ReplyChatWhere`, `TitleChatWhere`, `MessageManyWhere`, `RunCountWhere`);
  - the `<Model><Method>Where` widening is a drafted Later line (`roadmap.md:1153-1155`), not a
    decision;
  - the Controller's filter is `<Actor><Model>Where`.
- **Y3:**
  - `<App>RoutesLayer`;
  - schema constants are `PascalCase` (about 30, matrix).
- **Y5:**
  - `layer<Model>Test(…)` takes a mock of each repository;
  - `record<Entity>Writes(…)` returns `{ <handle>, mock }`;
  - a stateful fake `<verb><Thing>()` returns `{ <handle>, layer }`.
- **V1:**
  - `<Model>Move` groups the pure transitions;
  - `runMain` and Alchemy's `runProcess` are the runners.
- **Q1, Q2:** "the project's glossary" is `docs/knowledge/glossary.md`.

---

## 5. Where the two derivations disagreed, and what held

| # | Point | Bottom-up | Top-down | Held, and why |
|---|---|---|---|---|
| 1 | Size and grain | 26 rules, one requirement each | 9 rules; R2, R3, R5, R6 and R9 hold 3-5 requirements each, with binding text in Context or Applicability | **Bottom-up grain, 23 rules.** traits.sh splits "multiple independently applicable rules" (`format.md:14`), and Context holds "not hidden requirements" (`:13`). Rows 2-6 below are the inferences the coarse grain would leave to a reader |
| 2 | S3 case 1 (A): the check reads inside the creating transaction | stated in rule 5 | mapping row 7 says R6 gives it, but R6's text has no such clause, and R5 says only "checks before writes" | **Bottom-up.** Under top-down, an A clause would be lost |
| 3 | U1/U4 (B): only a handler calls a use case; it calls no other use case | rule 3 | R1 + R4 and R3 + R5, but none of them says either clause | **Bottom-up.** Two agents could differ on a use case calling a use case |
| 4 | S2 (B): one Controller per actor and root | rule 2 | R1 + R3 ("an actor's access to one root has one author") | **Bottom-up.** "Access as a concept with one author" is an inference |
| 5 | Y2, SP1 route half, SP3 (B) | rules 13, 12, 4 | R3's Context (shape, routes, stored data) | **Bottom-up.** Context binds nothing, so these three would be unwritten requirements |
| 6 | H2 tail and W3 interrupt form (A) | two Effect idioms | the tail as R1's Context; the interrupt form "any Effect reader knows", so no rule | **Bottom-up idioms.** The last-argument form and the nested `interruptible` cannot be derived. **Top-down's principle halves are added** to rules 1 and 7 (an unexpected failure reaches the transport; nothing the process controls splits commit from send), so a non-Effect paste keeps the A requirement |
| 7 | H3 listeners and the handler's name (A8) | rule 10 `one-handler-per-message-kind` | R1's Applicability; the name derived | **Top-down.** Bottom-up's rule 1 ("makes one call") contradicted its own rule 10 (a handler running two modules' listeners makes two calls), and no Applicability linked them. The listener case now sits in rule 1's Applicability, the topology is a project fact, and the name is derived: both forms are true names |
| 8 | Role table | inside the rule, with Verbs | a project fact | **Bottom-up.** The "Picked when" column decides a new unit's role, which the code cannot teach (matrix). Outside the loaded rule, writer and reviewer could pick different roles (root cause 4). No row carries an app symbol once `RowCodec` moves out. The suffix table stays a project fact in both |
| 9 | One fact, one place | `one-fact-one-place` (stored once, one writer, fields its writer owns, reuse) | R3 one word **and** one author | **Neither as is.** Narrowed to `record-written-by-its-producer` (SP2, SP3). "One word" is rule 18. Values and formulas are design-structure's `one-source-per-fact`; one owner per record kind is its `one-owner-per-record` |
| 10 | "A write sets only the fields its writer owns" | in one-fact-one-place | in R6 | **Top-down.** Its reason is concurrency (a rival's column keeps its value), as in the data group's `update-writes-only-what-it-changes` |
| 11 | Q4 | rule 21 `body-at-one-level` | derived, R2 + R4 | **Derived,** with the "one level" moved into rule 17's Requirement. The A7 cut criterion stays in effect-core's `flow-reads-in-run-order`, its one home. Two copies of that clause were the A7 conflict itself |
| 12 | Q5, SQ1, SQ6 | dropped to other groups | absorbed in R4 `exactly-one-purpose` | **Bottom-up.** R4 duplicates design-structure's one-purpose rule, as top-down's own section 5.1 notes. The cohesion measure is in neither design-structure basis (section 3) |
| 13 | U5 batch | rule 14 `set-read-in-one-call` | dropped | **Dropped here, handed to the data group.** Worth C, and its Subject is data access |
| 14 | H4 | derived via "the Effect span rule" | dropped | **Dropped.** effect-core drops the span rule, so the derivation has one leg |
| 15 | SQ2 precedent half | "not covered here" | effect-core's | **Covered across groups:** effect-core's `library-read-at-its-source` lists the same mechanisms |
| 16 | M2 | added "a drain plan: both names decoded until nothing is in flight" | "goes to the project's owner" | **Neither addition.** The drain plan is in no block of today. Kept: name the environments and the loss; explicit approval |
| 17 | G1/G2/Y4/Y5 placement | principle + 2 idioms | one Effect-on-TypeScript idiom R9 | **Bottom-up split, relabelled:** 19 and 20 are TypeScript idioms (class statics are the language's), and 23 is Effect's. R9 held three Subjects |
| 18 | G2's Purpose | "a static held as a value runs only when it names its class" | the same | **Corrected by a probe.** Only method, `function` and generator statics lose `this`; arrows keep it (probe below) |
| 19 | `create` and `get` | `create` silently lost its factory meaning | flagged `create` and `get` as puns | **One meaning each.** No exported `create<Thing>` factory exists outside tests (grep below). `get…` means "read one named thing, failing where absent", which covers `getOne`, `get<Child>` (`UserChatController.getMessages`/`getRun`), a payload and a derived value |

**Fixes neither derivation made**, found by the pairwise check (section 6.2): rows P3, P7, P11, P12,
P14, P15, P16, P19 and P23 there.

---

## 6. Self-check

### 6.1 Paste test (each rule copied alone into another project)

| Rule | App symbol, path, link or rule name? | Works pasted alone? |
|---|---|---|
| 1-13, 16-18 | none (neutral examples only) | yes |
| 14 | none; it says "the project's closed list" of suffixes | yes, once the project keeps such a list. Pasted alone, it asks for one |
| 15 | none; the table's role nouns are vocabulary, not this app's symbols (`RowCodec` moved out) | yes, as a starter set that a project extends by rows |
| 17, 18 | "the project's glossary" | yes; with no glossary, the exception never applies |
| 19, 20 | `Layer.effect(this, this.make)` as one example | yes, in TypeScript |
| 21-23 | Effect APIs only | yes, in Effect |

Every rule failed by today's blocks passes now: the ties to `apps/queues`, `Transaction`, `RowCodec`,
`<App>App`, `database.md#guards` and `aws.md` moved to section 4.

### 6.2 Pairwise: rules that touch one Subject, and one situation each

| # | Pair | Situation | What each asks | Result |
|---|---|---|---|---|
| P1 | 1 / 2 | an endpoint posts a command on a user's order | 1: one owner-filtered read, then one call; 2: the command is not forwarded, and the handler calls its service after the Controller's read | agree |
| P2 | 1 / 3 | a request needs writes in two modules | 1: one call into the application; 3: one use case, called only by a handler | agree |
| P3 | 1 / 15 (`Messager` "sends it on a queue") | a service sends an event | 1 said "no unit names a queue" | **fixed:** rule 1 now forbids knowing **what called it** (inbound), not sending |
| P4 | 1 / 8 | a reply fails mid-work | 8: the unit on that path writes the failed state; 1: the handler only maps to a logged skip | agree |
| P5 | 1 / 9 / 21 | a message arrives a second time after success | 9: the service reads the status and does nothing; 1 and 21: the handler acks | agree |
| P6 | 21 / 8 | a notification's send is refused in a service | 21 bans `Effect.ignore` only in a delivery handler's tail; 8: logged | agree |
| P7 | 5 / 6 | a count across the owner's other aggregates guards a create | both said "checked first" | **fixed:** 5 says where it reads (before the transaction), 6 says the race is accepted. One requirement, one home |
| P8 | 5 / 7 | a flow commits, then sends | the send is outside the transaction in both | agree |
| P9 | 5 / 8 | after a committed claim, a language model call fails | 5: an outside call's answer is stored in a transaction of its own; 8: the failed state is a write of its own | agree |
| P10 | 5 / 3 / 4 | placing an order also needs a shipment | 4: the shipment's own step writes it; 3: each module commits its own; 5: one module's writes in one transaction | agree |
| P11 | 5 / history A#2 | an import compares each price with the rows the earlier ones stored | "every check before the first write" would refuse the recorded fix `b5b7b33ebf` | **fixed:** rule 5's Applicability covers a decision that reads an earlier write of the same flow |
| P12 | 7 / 8 | a crash between commit and send leaves a pending record | 8's Purpose "no record stays started" against 7's accepted gap | **fixed:** 8's Applicability names the lost-send record as 7's gap, and 8's Purpose reads "no outcome the process sees" |
| P13 | 6 / 9 | two copies of one message race to claim | 9: the claim is a guarded write; 6: the loser dies as a defect, is redelivered, and finds the work claimed | agree |
| P14 | 8 (who ends work) | the Replier fails; who writes "failed"? | bottom-up said only "ends the work" | **fixed:** "the unit on that path", which with 1 is never the handler |
| P15 | 10 / 14 | naming an event class | 14 asked for `<Name><Role>` on every type | **fixed:** 14's Applicability says a model, a value or a message takes no role noun |
| P16 | 14 / 15 | naming a use case | 15 asked for a table row; 14 gives `PlaceOrderUseCase` | **fixed:** 15's Applicability gives the `<Verb><Object>UseCase` form |
| P17 | 15 / 2 | a new read of a child for a user | 15: the Controller row picked first; 2: a method of the Controller | agree |
| P18 | 15 / 5 / 6 | an owner-wide quota on one service's commands | 15: the `Messager` runs its checks; 5 and 6: read before, overshoot accepted | agree |
| P19 | 15 `Limiter` row / A1 | ChatMessager's per-user count (several commands of one service) | today's row "several commands" would pick `Limiter`, against A1 | **fixed:** "another module, or several services". Code: both `Limiter`s are in usage, called by chat; the per-user count is in the `Messager` wrap (`chat-messager.service.ts:153-155`) |
| P20 | 15 / 16 | `getMessages` on a Controller; `ensureBelow<Quota>` on a Limiter | 15: the role's verbs, which hold over the general list; 16: `get…` and a service's `ensure<State>` | agree |
| P21 | 16 / 18 | `fetch` where neighbours say `get` | both: `get` | agree |
| P22 | 13 / 2 | a Controller's filter | 13: it publishes its own filter picked from the model; 2: it filters by owner | agree |
| P23 | 13 / 18 | a new filter type next to `AggregateChatWhere` | 18 said copy the neighbour; 13 gives `<Model><Method>` | **fixed:** 18's Applicability says a neighbour that breaks its kind's rule is no precedent |
| P24 | 12 / 18 | a thing linked under another resource | 18: one noun; 12: the nested path is the link | agree, with no overlap since 12 no longer says "one noun" |
| P25 | 11 / 10, 12 | renaming a deployed event or route | 11: a migration with approval | agree |
| P26 | 17 / 16 | the example `isValid(order): string[]` → `findOrderProblems` | `find` is in no verb list, so a reviewer would flag what the rule teaches | **fixed:** the example became `getProfile()` → `getProfile()` + `touchLastSeen()` |
| P27 | 19 / 23 | a service's layer; a merged layer | 23: a static on its class, or a constant when no class owns it; 19 does not cover layers, and keeps constants a value read by another file | agree |
| P28 | 20 / 23 | `Layer.effect(this, this.make)` | 20's Applicability keeps `this` in a static field's initializer | agree |
| P29 | 7 / 22 | Effect commit, then send | 22 is 7's form | agree (model note 3) |

### 6.3 Every block has a fate

All 50 are in section 2: 34 absorbed, 6 derived, 1 project fact, 8 dropped, 1 not covered.

### 6.4 Every A and B requirement survives

| Unit | Worth | Where it lives now |
|---|---|---|
| H1 | B | rule 1 |
| H2 | A | rules 9, 8, 1, 21; "once, unretried" is a project fact |
| H3 | B | rules 1 + 9; the topology is a project fact |
| S1 | B | rule 15 |
| S2 | B | rule 2 |
| S3 | A | rules 5 + 6 (+ 15) |
| U1 | B | rule 3 |
| U2 | B | rules 3 + 15; the service form is effect-core's rule 8 (model note 9) |
| U3 | B | project fact |
| U4 | B | rule 3 |
| W1 | A | rule 5 |
| W2 | A | rule 5 |
| W3 | A | rules 7, 8, 22 |
| W4 | A | rule 6 |
| N1 | B | rule 14; the list is a project fact |
| M1 | B | rule 10 |
| M2 | A | rule 11 |
| Y2 | B | rule 13 |
| SQ2 | B | rule 18 + effect-core rules 1 and 2 |
| SQ7 | B | rule 1 |
| SP1 | B | rules 18 + 12 |
| SP2 | B | rule 4 |
| SP3 | B | rule 4 |
| **SQ3** | **B** | **half not covered:** design-structure's `domain-lives-in-modules` / `rule-is-a-pure-function-beside-its-model` place a rule in its module. Neither states "the values a rule reads (a price, a limit, a rate) and the formula over them are the rule's, never the kernel's, even when a kernel unit computes with them". Hand it to that rule's Subject |

---

## 7. Where the cascade model does not fit

1. **A project's extension of a portable vocabulary has no layer.** The role table, the suffix list
   and the verb list are each a closed list that a project grows. The role table was kept inside
   rule 15 as a starter set, and the suffix list became a project fact. A project fact kept in a
   map that does not load where file names are written moves root cause 4; it does not remove it.
   Option: a "project vocabulary" rule file (one of the owner's "few rules that detail a
   project"), scoped by `paths:` to the files it names.
2. **Cross-group duplicates.** "Two rules never state one requirement" cannot be checked inside one
   group. Pairs to settle in one merge pass before any rule is written:
   - rule 3 and design-structure's `ordered-flow-has-one-coordinator`;
   - rule 5 (a transaction per module) with design-structure R4 and the data group's
     `transaction-belongs-to-the-flow`;
   - rule 6 with the data group's `invariant-held-by-the-database` /
     `store-holds-what-rival-writers-could-break`, `write-names-its-rows` and
     `update-writes-only-what-it-changes`, and with design-structure's
     `method-applies-its-own-rules`;
   - rule 4 with design-structure's `one-owner-per-record` and `one-source-per-fact`;
   - rule 1 (outcome mapping, errors passed through) with effect-core's
     `each-failure-has-one-settler`;
   - rules 7 and 10 with design-structure's `sync-call-or-event` ("sent after its commit, naming
     no listener");
   - rule 15's `Store`/`Aggregator` rows with design-structure's `one-owner-per-record` and
     `aggregate-has-one-writer`;
   - rule 23 with effect-core's `layer-variant-is-a-static`, whose placement half effect-core
     already calls "design's".
3. **An idiom restates its principle.** Rules 21 and 22 are the Effect form of clauses of rules 1
   and 7. If the principle stays silent, a non-Effect paste loses an A requirement. If both speak,
   two rules state one requirement. The model needs "never two rules at one layer, and an idiom
   adds only the library's form".
4. **A language has no layer.** Rules 19 and 20 are TypeScript's (class statics, `this`), neither a
   principle nor one library's idiom.
5. **"Narrower wins by text" needs the general rule to leave room in its own words.** Four fixes of
   section 6.2 (P3, P15, P16, P23) were exactly that. A general rule must foresee its narrower case
   without naming it, which the writer can only check pairwise.
6. **Governance has no slot.** These are rules about who decides, not traits of code:
   - rule 11's "explicit approval";
   - rule 6's "only when explicitly asked for";
   - rule 7's outbox adoption.
7. **The stops are situational** (memory `decisions-are-situational`). Rules 4 and 12 make three
   one-situation choices general. The owner should confirm he wants them general.
8. **Decisions without a layer.** Some content is the project's recorded choice, not a fact and not
   a pattern:
   - one queue per event, with listeners inside;
   - the accepted lost send;
   - which senders fail their record.

   One of these (the listener part) has no doc home today.
9. **Derivations that cross groups.** U2 (service form), Q4 (A7), SQ2, SQ4, SQ5, SQ6 and SQ8 rest
   on other groups' bases keeping a clause. If those bases change in the merge, these units lose
   their only home. A check across groups is needed after the merge.
10. **No code to learn from.** No use case and no cross-module listener exist
    (`application/use-cases/` is absent), so "the code teaches the style" does not hold for rules 3
    and 1's listener case. The rule carries the whole pattern.
11. **Not every judgement is yes/no from a diff.** "A true sentence" (17) and "no synonym" (18)
    make the reviewer read beyond the diff.
12. **A tie-break is no trait.** NB0's rank sentence and B1 are rules about rules. They have no
    place in a trait set; they stay with the owner.

---

## Checked

- Read whole: both derivations; the 10 rule files and `stops.md`; `matrix-design-roles-naming.md`,
  `portability-design-roles-naming.md`, `format.md`, `merged.md:29-258,480-900`; the sibling
  bases' rule sections (design-structure both, effect-core top-down, tests-data both).
- `git grep` for `create<Thing>` definitions outside tests returned only `ChatAggregator.createMessage`
  (a write), a CLI command and two e2e locals. There is no factory.
- `git grep -l UserLlmUsageLimiter|LlmUsageGlobalBudgetLimiter` found both in usage, called from
  `chat-messager.service.ts`, whose own count is at `:153-155`.
- `UserChatController`'s shape (`user-chat-controller.service.ts:29-46`) has `create`, `list`,
  `getOne`, `rename`, `delete`, `getMessages`, `getMessage` and `getRun`.
- `git show b5b7b33ebf`: the import compares each price against the rows the earlier ones stored,
  in one transaction.
- Probe, `bun run probe.ts` (Bun 1.4.5, scratchpad `exp-this/`), with each static held as a value:
  `arrow ok 1` · `fn throws` · `gen throws` · `method throws`.
- `grep -i "cohesion|who calls"` over both design-structure bases: 0 hits. `grep -i span` in the
  effect-core basis: the span rule is dropped (its section 3).

## Unverified

- The worth grades are the matrix author's, reused as given.
- The sibling bases are drafts read at 21:00. Cross-group fates (sections 2-3) assume they keep
  the named clauses.
- Whether `Effect.fn(function* …)` passes `this` through when called unbound. The probe covered a
  plain generator only.
- The `Limiter` row's "or several services" extends today's "several commands". The code shows
  only the cross-module case.
- That one owner-filtered read covers every endpoint. Only chat's were counted (matrix: 10/10).
