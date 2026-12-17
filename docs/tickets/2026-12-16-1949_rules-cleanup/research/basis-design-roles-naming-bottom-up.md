# Basis, bottom-up: design-roles-naming

Lab `rules-cleanup`, step L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` on
`docs/rules-cleanup`, read-only. A proposal; the owner decides.

**Answer.** The group's 50 units become 26 rules: 22 principles and 4 idioms. Of the 50 units:
- 34 are absorbed into one rule each;
- 6 follow from two rules together;
- 1 is a project fact;
- 7 are dropped, 5 of them because a rule of another group already states them;
- 2 B units are not yielded here: stops Q2's precedent half and stops Q3, both owned by other
  groups.

No A requirement is lost. The six-questions head (C) loses its rank, which is the owner's open
B1.

**Units counted (50).** 31 `###` blocks in the ten rule files, plus the six questions of
`name-and-body.md` scored one by one, plus 13 units of `stops.md` (9 questions, 4 pairs).
`stops.md` has no `###` block. This is the matrix's count (`matrix-design-roles-naming.md:6`).

**Resolutions followed** (`merged.md`):
- A1: a check over one aggregate reads inside the creating transaction. An owner-wide count is
  checked before the flow and accepts overshoot.
- A2: the Controller holds the actor's reads and plain acts. The handler calls a command's own
  service after the Controller's read.
- A3: a use case is only an order of two modules' writes, without the event clause.
- A4: a use case yields no transaction.
- A5: `this` stays in a static field's initializer.
- A6: a factory called once per element stays a function.
- A7: a step used once is cut out when it is a piece of its model's rule.
- A8: one handler may serve several messages that ask the same work.
- A11: `count` joins the read verbs.
- A14: the mapper example becomes neutral.
- A38: the test-helper question goes to the test-support rule.
- L4/DC-C5: the `Effect.ignore` ban is scoped to a delivery's tail.

**Open for the owner:**
- B1 (one tie-break for two lines that pull apart) touches `six-questions-head-the-naming-rules`.
- The `<Model><Method>Where` widening is a drafted Later line, not a decision
  (`merged.md:752-754`).
- `merged.md:778` asked to pick one of A8 and the matrix's cut of the handler clause. This basis
  does both, which ends the pull: the message rule no longer names the handler, and the handler
  rule carries A8's work form.

Conventions: every example is neutral (`Order`, `Invoice`, `Customer`, 0 hits in the tree per
`portability-design-roles-naming.md:14-15`). No rule names another rule, a path or a link.
"Absorbs" uses the ids in the mapping table.

---

## 1. The basis

### Layer: principle

#### 1. transport-stays-in-the-handler
- **Subject:** the line between a transport (an HTTP request, a delivered message, a CLI call)
  and the application.
- **Requirement:** a handler holds everything about the transport and nothing else. It decodes
  the input, makes one call into the application (one service method or one use case), and maps
  the outcome to its transport: a status, the wire shape, a delivery's skip or log. At most one
  read may come before that call, the read that finds and authorises the record the caller acts
  on. The application's units name no request, status, queue, redelivery or retry.
- **Applicability:** every inbound adapter, an endpoint, a queue consumer, a scheduled job or a
  command. A builder that wires handlers once at start is no handler. A wire shape is mapped only
  where it differs from the model, and otherwise the model is returned as is. Domain errors pass
  through unchanged: their transport form is declared once, on the error or the contract, never
  rewritten in the handler.
- **Purpose:** a rule lives once in the application, and one service serves an API, a worker and
  a script unchanged. What a request or a delivery makes of an outcome has one home. A reviewer
  judges a handler as transport alone.
- **Absorbs:** H1, H2 (the clause "a handling's end is its transport's policy"), U5 (second
  half), SQ7.

#### 2. one-entry-unit-per-actor-and-aggregate
- **Subject:** the service a handler calls for one actor's reads and plain acts on an aggregate
  (an aggregate root and its children).
- **Requirement:** there is one unit per actor and aggregate root, `<Actor><Root>Controller`
  (`CustomerOrderController`: `getOne`, `list`, `getLines`, `cancel`). A new operation of that
  actor becomes a method of it, never a service per child model. Every read it makes filters by
  the owner, and the root is read first where a missing root must fail as not found. A plain act
  is forwarded to the one service of its module that owns it.
- **Applicability:** an aggregate an actor owns. A command with its own checks, writes and sends
  is not forwarded through this unit: it is the command's own service, which the handler calls
  after this unit's authorising read. An aggregate no actor owns has no such unit.
- **Purpose:** every read and act of the actor passes the owner check in one unit, never in a
  handler, so no endpoint can skip it. A handler group depends on one unit per resource.
- **Absorbs:** S2.

#### 3. cross-module-flow-has-one-orchestrator
- **Subject:** a flow that orders the writes of two or more modules.
- **Requirement:** one use case holds it, and only a handler calls it. It holds only the order of
  the calls and its sends. It reads and writes only through the services the modules export,
  holds no rule, and calls no other use case. Each module's call commits in that module's own
  transaction, and a step that must undo an earlier step's write is the flow's explicit
  compensation.
- **Applicability:** the flow writes in two or more modules and must finish in the request. A
  flow within one module is that module's service. A read alone is no use case. Neither is a
  check another module answers before one module's flow: that module's own service makes it. A
  reaction to an event is no orchestrated flow either, since its listeners commit alone and
  nothing orders them.
- **Purpose:** a flow over modules has one path from the request to the last write, each rule
  stays with its owner, and no transaction couples two modules' tables.
- **Absorbs:** U1, U4.

#### 4. one-fact-one-place
- **Subject:** a fact the system stores: a record, a field, a file's bytes.
- **Requirement:** it is stored once and written by one unit, the step whose actor produces it.
  - A flow never writes ahead a record that a later step produces (a reserved id, a pending
    placeholder).
  - An update sets only the fields its writer owns.
  - A reuse is a new record that references its source, never a copy of the content.
- **Applicability:** the system's own stored state. It does not cover a cache or a read model
  rebuilt from its source, nor an append-only log that wraps a write.
- **Purpose:** no two places must agree on one fact, a failure has one home, and a copy cannot
  drift.
- **Absorbs:** SP2, W4 (the clause "a write sets only the fields its writer owns").

#### 5. flow-commits-whole-or-writes-nothing
- **Subject:** the checks and writes of one module's flow.
- **Requirement:** every check runs before the first write. The writes commit in one transaction
  of this module. A check over state the flow writes reads inside that transaction, in the unit
  that performs the write. A write's own guard may repeat a check the flow made.
- **Applicability:** relational rows. The transaction spans no call to the outside, such as a
  message send, a language model or a remote API: that answer is stored afterwards, in a
  transaction of its own. Object storage joins no transaction, so the bytes are kept before the
  row that binds them and deleted once the rows are gone. A check over records the flow does not
  write, such as another module's answer or a count across an owner's aggregates, runs before
  the transaction over a plain read.
- **Purpose:** a refused flow has written nothing, and an accepted one commits whole. A check
  judges what its commit will see, and no transaction holds rows through a call to the outside.
- **Absorbs:** W1, W2, S3.

#### 6. concurrent-rule-is-a-guard-in-the-write
- **Subject:** a rule that two concurrent writers could break between a read and a write.
- **Requirement:** the writing statement holds the rule, never a lock held in the process. The
  write re-asserts the state that was read (a conditional insert under a unique index, an update
  `WHERE status = 'pending'`) and fails as a defect when it changes no row. That failure is a
  lost race and is never caught to answer a refusal or a success. A rule that no single statement
  can hold, such as a count across records, is checked first, and the rare overshoot is accepted.
- **Applicability:** shared persistent state with more than one possible writer. State with a
  single writer needs no guard. A typed answer for the race, instead of a defect, is a check of
  its own that someone asks for explicitly.
- **Purpose:** checks stay pure functions over a plain read, no row is held while other work
  runs, and the database stays the last judge.
- **Absorbs:** W4.

#### 7. fact-sent-after-its-commit
- **Subject:** the send of a message that announces a fact.
- **Requirement:** it is sent after the commit of the writes it reports, never inside the
  transaction. A crash between the commit and the send leaves the record waiting. That cost is
  accepted, and only an outbox closes it, never a retry of the send or a sweep by age.
- **Applicability:** any message whose consumer reads the record it names. Before a project
  adopts an outbox, the gap is its accepted cost. After it adopts one, the outbox's own
  transaction holds the send.
- **Purpose:** a delivery always finds its record committed, and no send announces a write that
  rolled back.
- **Absorbs:** W3 (order, accepted gap, rejected alternatives).

#### 8. started-work-always-ends
- **Subject:** a record that marks work as started (pending, running), and every path that
  started it.
- **Requirement:** each outcome but success ends the work in a failed state with its cause: a
  failure, an interrupt, a refused send of the message that would carry it. Work that a dead
  handling left started is ended by the next handling that finds it.
- **Applicability:** work that a user or another step waits on. A notification with no record
  has nothing to end, and its refused send is logged.
- **Purpose:** no record stays started forever, and a reader of its status always sees an answer.
- **Absorbs:** W3 (a refused send fails the record when the user waits), H2 (the service ends
  its work on any outcome but success).

#### 9. delivery-is-safe-to-repeat
- **Subject:** the handling of a message that may arrive more than once.
- **Requirement:** running it twice changes nothing the first run did not.
  - The handling reads the work's record and writes under the status it read, never through a
    table of handled message ids.
  - An outside call whose repeat harms (a charge, an email) runs after the conditional write that
    claims the work (`pending → charging`).
  - An outside call whose repeat only costs is stated in the change as paid again per delivery.
- **Applicability:** at-least-once delivery: queues, webhooks, retried jobs. It does not cover
  an in-process call made once.
- **Purpose:** a redelivery neither repeats harm nor writes twice.
- **Absorbs:** H2 (idempotency), H3 (the clause "each is safe to run twice").

#### 10. one-handler-per-message-kind
- **Subject:** who handles a message kind, and that handler's name.
- **Requirement:** each message kind has exactly one handler, `<Message>Handler.handle`, or
  `<Work>Handler.handle` for several kinds that ask the same work. Another module's listener of
  that message runs inside this one handler, over its own module's service, and is ended on its
  own.
- **Applicability:** a topology of one queue per message kind. With one queue per listener, each
  listener is its own handler. Since a failure of one listener redelivers to all of them, each
  listener is safe to repeat.
- **Purpose:** a new listener needs no new queue, and a message's handling is found by its name.
- **Absorbs:** H3 (the general part), M1 (the handler clause, in A8's form).

#### 11. message-names-the-fact
- **Subject:** the name of a message one module sends to others.
- **Requirement:** `<Object><PastVerb>` (`OrderShipped`), for the fact its sender's commit made
  true, and never for a listener or the work a listener does (`OrderPlaced`, not `ShipOrder`).
  Its tag and its queue take that name. Each listener is named for its own work (`notifyCustomer`).
- **Applicability:** events. In a design that also has commands, a command sent to one known
  recipient is named for the work.
- **Purpose:** a second listener is added without a new name or a change to the sender, and no
  message is ambiguous between a fact and an order.
- **Absorbs:** M1.

#### 12. deployed-contract-renamed-by-migration
- **Subject:** a rename of a name or field another deployed party reads: a message's tag or
  field, a queue's name, an API route, a stored enum value.
- **Requirement:** before it, the change names the deployed environments it touches and what is
  lost there. It is done only with explicit approval and a drain plan: both names are decoded
  until nothing is in flight under the old one.
- **Applicability:** once any environment has deployed the name. Before the first deploy, a
  rename is a plain refactor.
- **Purpose:** a refactor never drops work already queued or breaks a caller. The type checker
  agrees with any rename, so it cannot catch this.
- **Absorbs:** M2.

#### 13. nested-route-is-the-link
- **Subject:** API routes for a thing and for its link to another thing.
- **Requirement:** the thing keeps one noun. Its top-level route acts on the thing itself
  (`DELETE /addresses/:id`). The route nested under the other thing acts on the link
  (`PUT`/`DELETE /orders/:orderId/addresses/:id`: link, unlink). No second noun is made for
  "the thing as used here".
- **Applicability:** HTTP resource APIs. An RPC-style contract names the act instead.
- **Purpose:** one noun keeps one set of routes, ids and glossary entry, and the path alone says
  whether a delete removes the thing or the link.
- **Absorbs:** SP1 (the route half).

#### 14. set-read-in-one-call
- **Subject:** a read or a delete of a set of records.
- **Requirement:** one batch call for the set, never one call per id.
- **Applicability:** sets whose members one statement can select. A per-item call that the
  outside API forces is the exception.
- **Purpose:** one statement serves the set, and the cost does not grow with its size.
- **Absorbs:** U5 (first half).

#### 15. argument-shapes-derive-from-the-model
- **Subject:** the type of an object a domain service's method takes.
- **Requirement:** it is derived from the model's own field declarations: the model's create and
  update variants for new or changed fields, and a pick of its fields for a filter
  (`OrderWhere`), narrowed in place where a method needs more. Only what no derivation gives is a
  type of its own, `<Model><Method>` (`OrderCreate`), with the argument's role when the method
  takes two (`OrderUpdateWhere`). Each such type is declared in the file of the service that
  takes it, never in the model's file.
- **Applicability:** domain services. The actor-facing unit publishes its own filter per model,
  picked from the model, never from a store's filter, so that a store's filter can change behind
  it.
- **Purpose:** the model's field list is the one author of every shape a method takes, and the
  model's file says what the concept is, not how a service is called.
- **Absorbs:** Y2.

#### 16. name-carries-its-role
- **Subject:** a type's, class's or file's name.
- **Requirement:** a type or class is `PascalCase` `<Name><Role>`, its last noun the role it plays
  (`OrderNotFoundError`, `OrderStore`, `PlaceOrderUseCase`, `OrderShippedHandler`). A file is
  `kebab-case` `<name>.<role>.ts`: one suffix from the project's closed list, `<name>` singular
  like its folder. A new role or suffix is added to its list before it is used.
- **Applicability:** a file no suffix fits is named for its owner and what it holds
  (`<owner>-<what>.ts`), or for the one name it exports. Entry files, a tool's config and
  generated files keep the names their tool expects.
- **Purpose:** the name says what kind of unit a caller holds and what a file may import, and no
  suffix is made for one file.
- **Absorbs:** Y1, N1, N2.

#### 17. service-named-by-its-role
- **Subject:** a domain or application service's class name, and the verbs of its methods.
- **Requirement:** the name is `[<Actor>]<Model>[<Aspect>]<Role>`. The role is one noun of the
  table, chosen by the first "Picked when" that answers yes, never a bare `Service`, `Manager` or
  `Facade`. Its methods use that role's verbs. A role that no row fits is added as a row with its
  verbs before it is used, its noun by default the agent noun of its main verb (`notify` →
  `Notifier`).
- **Applicability:** application and domain services. A client of an outside system is named for
  that system (`<System>Client`), and a configuration value takes no role.
- **Purpose:** the role says what a caller holds and may do. A method outside its role's verbs
  shows a unit doing another role's work (GRASP: one responsibility per role; SRP: one reason to
  change).
- **Absorbs:** S1, V2.

  | Role | Picked when (first yes) | Verbs |
  |---|---|---|
  | `Controller` | it serves one actor's reads and plain acts on an aggregate root, for a handler | `getOne`, `list`, `get<Child>`, `get<Child>s`, the act it forwards |
  | `Aggregator` | it opens the one transaction that writes two or more models of one aggregate | `create<Child>`, a move's verb (`ship`, `cancel`) |
  | `Store` | it owns one model's records over its data access | `getOne`, `getMany`, `getFirst`, `list`, `count`, `aggregate`, `create`, `update`, `delete` |
  | `Messager` | it accepts a command, checks it, records it and sends it on a queue | the command's verb (`place`, `reorder`) |
  | `Replier` | it runs the work a delivered message asks for and ends that work's record | `reply` |
  | `Generator` | it asks a language model for one output and stores it on a record | the output as a verb (`label`) |
  | `Refresher` | it syncs its records from an outside source | `refresh` |
  | `Limiter` | several commands or another module refuse work past a quota through it | `ensureBelow<Quota>` |
  | `Meter` | it records the usage of a client's calls | `<verb>To(<owner>)` |
  | `Authenticator` | it recognises a caller by a credential | `authenticate`, `signIn` |
  | `Calculator` | it derives a number, a sum or a window from records and writes nothing | `get<Value>` |
  | `Builder` | it assembles another unit's input from records and writes nothing | `get<Value>`, or the verb of what it derives |

#### 18. verb-marks-the-kind-of-work
- **Subject:** a function's or method's name.
- **Requirement:** it starts with a verb, and the verb marks the kind of work:
  - **Pure:** `build` derives a value, `ensure` guards an invariant and fails, `diff(wanted,
    stored)` returns what to create and what to update, and `is`/`has` is a predicate.
  - **Fresh impure value:** `generate`.
  - **Reads:** `getOne`/`getMany` fail with a not-found error when absent; `getFirst` returns an
    optional, its absence an answer; `list` reads every record or a browsed page, with no filter;
    `count` and `aggregate` read totals; `get<Value>` is a value derived in one place.
  - **Writes:** `create` stores a new record, `update` never creates, `delete`, and a one-field
    write is named for its intent (`rename`).
  - **Data access:** the database's own verbs (`select`, `insert`, `update`, `delete`).
  - **Domain act:** a state change of the domain takes its own verb (`ship`, `cancel`), and that
    verb is used instead of this list.
- **Applicability:** functions and methods. A service's `ensure<State>` reads what the pure check
  needs, then calls it, and writes nothing. Classes, types and files are named by their role, not
  by a verb.
- **Purpose:** a reader tells a pure function, a read and a write apart by the verb alone.
- **Absorbs:** V1 (except its layer bullet).

#### 19. name-and-body-say-one-thing
- **Subject:** a public name that a change adds, renames, or gives a new body.
- **Requirement:** the name, the parameters, the result and the errors read as one true sentence
  about the body.
  - The name says the intent, what is true after the call or what it returns, not how
    (`orders.update(order, { status: 'shipped' })` → `shipments.ship(order)`).
  - The body does exactly that: no more, no less, never the opposite.
  - The sentence needs no "and". A name that will not come is reported as a design finding,
    never settled with a vaguer word.
- **Applicability:** public units: exported functions, methods, types, errors. `process`,
  `handle`, `manage`, `data` and `helper` fail, unless they are a glossary term of the project
  (a handler's `handle`). Private one-line helpers are judged by their call site.
- **Purpose:** a reader sees the call, not the body. Name, parameters, result and errors are all
  they act on.
- **Absorbs:** Q1, Q3, Q6.

#### 20. one-concept-one-form
- **Subject:** a new name or signature, against the words and shapes already in the codebase.
- **Requirement:**
  - One word means one concept, and one concept has one word, across a unit, its model's
    functions, its errors and its tests.
  - Before a new name, the codebase is searched for synonyms and for other uses of the word.
  - A new function or type takes the form its neighbours of the same kind have: the same verb,
    argument order, absence form, case and file kind.
  - An operation a neighbouring unit already offers is called, never re-made under a new name.
- **Applicability:** wherever a neighbour of the same kind exists. A first of its kind follows
  the rules for its kind and names the precedent it copies. A project glossary term means only
  its entry.
- **Purpose:** the agent that writes and the agent that reviews copy one form, so neither invents
  a second word or shape, and no reader meets a pun (one verb for two acts) or a synonym (one act
  under two words).
- **Absorbs:** Q2, SQ9, SP1 (the noun half), Y3 (the case convention).

#### 21. body-at-one-level
- **Subject:** a function's body.
- **Requirement:** its lines are steps of one size, one level below its name. A step is cut out
  under a name of its own when two places use it, or when it is a piece of its model's rule (a
  check over the model's fields). Otherwise it stays inline.
- **Applicability:** any body. A flow that reads top to bottom with one-line steps is already at
  one level.
- **Purpose:** a reader follows a body at one height, and a rule's pieces sit with the rule even
  when used once.
- **Absorbs:** Q4.

#### 22. operations-grouped-by-meaning
- **Subject:** an exported function that is not a service method, and a fixed value that only one
  class reads.
- **Requirement:** it is a static of the one class named for its meaning (`OrderLabel.build`,
  `OrderPolicy.maxLines`), even when the group has a single member. The folder is searched for a
  group of that meaning before one is added.
- **Applicability:** this does not apply to:
  - a helper one flow uses, which stays unexported beside it;
  - test support, which stays functions;
  - a factory that returns a class a caller extends, or a factory called once per element of a
    list, which stays a function;
  - a fixed value read by two classes, a module function or another file, and a list or lookup
    table, which stay module constants;
  - a value read in the class's own base-class expression, where the class is not defined yet.

  A model's rules sit in groups by kind beside the model, never on the model's class. A test may
  keep its own copy of an expected value.
- **Purpose:** every operation of one meaning is found under one name, and a value sits with the
  rules that read it.
- **Absorbs:** G1, Y4.

### Layer: idiom

#### 23. effect-delivery-tail-ends-by-tag (Effect)
- **Subject:** the tail of an Effect handler of a delivered message.
- **Requirement:** one tail ends each expected error by its tag (`Effect.catchTags`) and lets a
  defect through. The tail never uses `Effect.catchCause`, `Effect.catchDefect`, a catch of every
  error, or `Effect.ignore`.
- **Applicability:** a delivery handler's tail. Elsewhere, ignoring a failure nobody waits on
  (such as a notification's refused send) follows the general error-handling rules.
- **Purpose:** a defect returns the message to the queue for redelivery or dead-lettering, and an
  expected failure is ended exactly once.
- **Absorbs:** H2 (the tail).

#### 24. effect-commit-to-send-uninterruptible (Effect)
- **Subject:** an Effect flow that commits and then sends, or that ends started work.
- **Requirement:** the span from the commit through the send is `Effect.uninterruptible`, given
  as the last argument of its `Effect.fn`. A long outside call inside it is `Effect.interruptible`
  on its own.
- **Applicability:** Effect code with a send or an end-of-work write after a commit. A flow with
  nothing after its commit needs it not.
- **Purpose:** an interrupt (a shutdown, a timeout) never lands between the commit and the send,
  or between the start and the end of work.
- **Absorbs:** W3 (the form).

#### 25. effect-layer-names (Effect)
- **Subject:** the name and place of an Effect `Layer`.
- **Requirement:**
  - A service's layer is a static on its class: `layer` for the primary one, `layer<Variant>`
    for the others (`layerTest` for a test double), a function when it takes options.
  - A layer that no single class owns is a `PascalCase` constant: `<Owner><What>Layer`, or
    `<Model>Test` for a test assembly (`layer<Model>Test(…)` when it takes options).
  - A layer or program that runs work is named for that work, never `run`, the word of the
    runners that take it.
- **Applicability:** Effect layers. A layer for a service declared elsewhere (a port) is a
  constant in the code that implements it, since a static there would make an import cycle.
- **Purpose:** the double sits with the service it stands in for, under the name the Effect team
  gives a variant: "`layer` for the primary layer and descriptive suffixes for variants (e.g.
  `layerTest`, `layerConfig`)".
- **Absorbs:** Y5, Y3 (the layer clause), V1 (the `layer<Variant>` bullet), G1 (the layer
  clause).

#### 26. static-calls-static-by-class-name (TypeScript)
- **Subject:** a static method that calls another static of its class.
- **Requirement:** it names the class (`OrderPolicy.ensureOpen`), never `this`.
- **Applicability:** static methods and arrow statics that may be held as a value. A static
  field's initializer, which runs once on the class (`Layer.effect(this, this.make)`), keeps
  `this`.
- **Purpose:** `this` in a static is the class only when it is called through the class. A static
  held as a value (`{ move: OrderMove.ship }`) runs correctly only when it names its class.
- **Absorbs:** G2.

---

## 2. Mapping: every unit of today

Ids:
- **H:** handlers.md
- **S:** service-roles.md
- **U:** use-cases.md
- **W:** writes-and-sends.md
- **N:** naming.md
- **G:** naming-groups.md
- **M:** naming-messages.md
- **Y:** naming-symbols.md
- **V:** naming-verbs.md
- **NB, Q:** name-and-body.md
- **SQ, SP:** stops.md questions and pairs

Worth comes from the matrix.

| block of today | worth | fate | by which rule(s) |
|---|---|---|---|
| H1 handler-calls-one-thing | B | absorbed | transport-stays-in-the-handler (the authorising read before it is also one-entry-unit-per-actor-and-aggregate's subject) |
| H2 message-handled-once | A | split, each part absorbed | delivery-is-safe-to-repeat; started-work-always-ends; effect-delivery-tail-ends-by-tag; transport-stays-in-the-handler (the end is the transport's). "once, unretried" is a project fact |
| H3 queue-handlers-in-the-worker | B | absorbed; the rest is project fact | one-handler-per-message-kind. Folder, chain, tsc check and host per queue are project facts |
| H4 handler-span | C | derived | name-carries-its-role + the span rule of the Effect group (`'<Class>.<method>'`) |
| S1 service-named-by-its-role (+ table) | B | absorbed; carve-outs are project facts | service-named-by-its-role |
| S2 one-controller-per-aggregate | B | absorbed, in A2's form | one-entry-unit-per-actor-and-aggregate |
| S3 creating-check-in-its-creator | A | absorbed, in A1's two cases | flow-commits-whole-or-writes-nothing (an aggregate's check reads inside the transaction); the owner-wide count is derived, see section 3 |
| U1 use-case-is-what-a-handler-calls | B | absorbed, without the event clause (A3) | cross-module-flow-has-one-orchestrator |
| U2 use-case-is-a-service | B | derived (A4: no transaction) | cross-module-flow-has-one-orchestrator + name-carries-its-role; the `Context.Service` form is the Effect group's service-kinds rule |
| U3 first-use-case-creates-its-folder | B | project fact | none |
| U4 use-case-holds-only-its-flow | B | absorbed | cross-module-flow-has-one-orchestrator |
| U5 sets-in-one-batch-call | C | split, each part absorbed | set-read-in-one-call; transport-stays-in-the-handler ("return a model as is") |
| W1 checks-before-writes | A | absorbed | flow-commits-whole-or-writes-nothing |
| W2 writes-in-one-transaction | A | absorbed; `Transaction`'s `run` form is a project fact | flow-commits-whole-or-writes-nothing |
| W3 send-after-commit | A | split, each part absorbed | fact-sent-after-its-commit; started-work-always-ends; effect-commit-to-send-uninterruptible. The queue service's refusal behaviour is a project fact |
| W4 no-lock-in-the-process | A | absorbed | concurrent-rule-is-a-guard-in-the-write; one-fact-one-place (fields its writer owns) |
| N1 file-name-carries-its-role (+ table) | B | absorbed; the suffix table is a project fact | name-carries-its-role |
| N2 file-without-a-role-names-its-owner | C | absorbed | name-carries-its-role (its Applicability) |
| G1 exported-function-is-a-static-of-its-group | C | absorbed; app exceptions are project facts | operations-grouped-by-meaning; effect-layer-names (layers) |
| G2 static-called-by-class-name | C | absorbed, in A5's form | static-calls-static-by-class-name |
| M1 event-names | B | absorbed | message-names-the-fact; one-handler-per-message-kind (the handler clause, A8) |
| M2 deployed-message-keeps-its-wire | A | absorbed, widened to any deployed contract | deployed-contract-renamed-by-migration |
| Y1 type-names | C | absorbed | name-carries-its-role |
| Y2 method-argument-types-from-the-model | B | absorbed | argument-shapes-derive-from-the-model |
| Y3 constant-names | C | split | case convention: one-concept-one-form (the neighbours' case); layer names: effect-layer-names; "a layer read once is written inline": dropped |
| Y4 class-fixed-value-is-a-static | C | absorbed | operations-grouped-by-meaning |
| Y5 test-layer-is-a-layer-test-static | C | absorbed; recorder and fake shapes are project facts | effect-layer-names |
| V1 verb-marks-the-kind-of-work (+ list) | C | absorbed, `count` added (A11) | verb-marks-the-kind-of-work; effect-layer-names (`layer<Variant>`, never `run`) |
| V2 role-has-its-verbs (+ list) | C | absorbed (a Verbs column) | service-named-by-its-role |
| NB0 six-questions-head-the-naming-rules | C | dropped; its rank is the owner's B1 | none |
| Q1 the name tells the intent | C | absorbed | name-and-body-say-one-thing |
| Q2 one word per concept | C | absorbed | one-concept-one-form |
| Q3 the body does what the name promises | C | absorbed | name-and-body-say-one-thing |
| Q4 one level of abstraction | C | absorbed, A7's exception kept | body-at-one-level |
| Q5 cohesion | C | dropped here; goes to another group | the one-purpose rule of the design-structure group, as its measure |
| Q6 one sentence, no "and" | C | absorbed | name-and-body-say-one-thing |
| NB7 finding-names-the-question | C | dropped | the reviewer's finding format (`.claude/agents/reviewer.md:66-67`: `path:line — rule line — … — <fix>`) + one-concept-one-form (a synonym swap is no fix) |
| SQ1 what breaks if removed | C | dropped here | the deletion test of the design-structure group |
| SQ2 already in Effect, Alchemy or the code | B | split | the neighbour half is one-concept-one-form; the precedent's mechanisms are not covered here (effect-core's `shape-copies-its-precedents-mechanisms`) |
| SQ3 rule a pure function in a module | B | not covered here | design-structure's `rules-and-models-stay-in-modules` |
| SQ4 named for what it returns; wraps or composes | C | derived | name-and-body-say-one-thing + the deletion test of design-structure (a pass-through) |
| SQ5 test helper beside its one test | C | dropped here (A38) | the tests group's test-support rule |
| SQ6 who reads it? none: not written | C | dropped here | effect-core's `one-name-per-failure`, widened as its matrix says; the owner kept 3 names only tests read (history C#4), so it stays C |
| SQ7 the unit knows only its own | B | absorbed | transport-stays-in-the-handler |
| SQ8 flow top to bottom, one tail | C | dropped here | effect-core's `failures-in-one-tail` and `generator-stays-flat` |
| SQ9 the neighbour's shape | C | absorbed | one-concept-one-form |
| SP1 one noun; the path says what a delete means | B | derived | one-concept-one-form (one noun) + nested-route-is-the-link (the path) |
| SP2 a use case writes only its own actor's | B | absorbed | one-fact-one-place |
| SP3 reuse by `sourceId`; bytes stored once | B | derived | one-fact-one-place (a reuse references its source) + one-concept-one-form (no link table as a second noun) |
| SP4 a diff and a read take Effect's and the neighbour's | C | derived (the matrix's delete) | verb-marks-the-kind-of-work (`diff(wanted, stored)`, `getOne`) + one-concept-one-form (the neighbour's verb, the library's operation) |

Tally, one primary fate per unit (50):
- **Absorbed (34):** H1, H2, H3, S1, S2, S3, U1, U4, U5, W1, W2, W3, W4, N1, N2, G1, G2, M1, M2,
  Y1, Y2, Y3, Y4, Y5, V1, V2, Q1, Q2, Q3, Q4, Q6, SQ7, SQ9, SP2. A split unit counts once here.
- **Derived (6):** H4, U2, SQ4, SP1, SP3, SP4.
- **Project fact (1):** U3.
- **Dropped (7):** NB0, NB7, Q5, SQ1, SQ5, SQ6, SQ8. Q5, SQ1, SQ5, SQ6 and SQ8 are stated by
  another group's rule.
- **Not covered here (2):** SQ2 (its precedent half), SQ3.

Besides these, three parts of split units are also derived (section 3): S3's owner-wide count,
H2 with W4 (the claim), and W3 with H2 (the end of work).

---

## 3. Derived by two rules

- **S3, owner-wide count:** concurrent-rule-is-a-guard-in-the-write (a count is checked first,
  overshoot accepted) + service-named-by-its-role (the `Messager` row orders a command's checks):
  the count runs in the command's service before its flow.
- **H4:** name-carries-its-role + the Effect span rule: a handler's span is
  `'<Role-named class>.<endpoint>'`.
- **U2:** cross-module-flow-has-one-orchestrator + name-carries-its-role: a use case is
  `<Verb><Object>UseCase`, its one method its verb. The service form comes from the Effect
  service kinds.
- **SQ4:** name-and-body-say-one-thing + the deletion test: named for what it returns; a
  pass-through goes.
- **SP1:** one-concept-one-form + nested-route-is-the-link: one noun; a nested route is the link.
- **SP3:** one-fact-one-place + one-concept-one-form: a reuse is a record naming its source, with
  no copy and no link table.
- **SP4:** verb-marks-the-kind-of-work + one-concept-one-form: use `diff`/`getOne` and the
  library's operations; no invented read verb.
- **H2 and W4 claim:** delivery-is-safe-to-repeat + concurrent-rule-is-a-guard-in-the-write: the
  claim is a guarded write that dies on a lost race.
- **W3 and H2 end:** started-work-always-ends + effect-commit-to-send-uninterruptible: in Effect,
  the end of work is reached even on interrupt.

## 4. Project facts (leave the rule set, go to the project's map)

- **H3:**
  - queue handlers live in `apps/queues/<module>/`;
  - each is given once to the app's one chain `Queues.make(…).handle(…).provide(…)`
    (`apps/queues/queues.ts:24`);
  - tsc refuses a queue that is unhandled or handled twice;
  - the workers run one host per queue;
  - one queue per event, and a queue per listener would be a decision change. Per
    `portability-design-roles-naming.md:147`, no doc holds the listener part today.
- **H2:** queues deliver "once, unretried" (the transport's retry policy).
- **H1:** a handler calls only what its module's entry exports; a service's `layer` or the app
  root provides the data layer.
- **S1:**
  - this app's role exemplars (`ChatReplier`, `ChatTitleGenerator`, `LlmPriceRefresher`, …);
  - `RowCodec` in the `Store` row;
  - the carve-outs: a package's or kernel part's `.client`, a script's `<topic>.service.ts`, a
    setting in `services/` with no role, Guard as a glossary term;
  - the file form `[<actor>-]<model>[-<aspect>]-<role>.service.ts`.
- **S2/A2:** the chat handler calls `ChatMessager` after `UserChatController.getOne`.
- **S3/A1:**
  - the owner-wide count is `<Model>Messager.layerWithLimits`;
  - `chat-aggregator.service.ts:80` (a check before the transaction) is the recorded defect
    (`roadmap.md:1099-1101`).
- **U3:** the first use case creates `application/use-cases/<module>/`, its Biome override and the
  plugin's entry exception (`architecture.md › A use case`).
- **W2:** the transaction service is `Transaction`, with `run` piped on the writes or given as the
  effect function's last argument.
- **W3:**
  - the queue service's `send` logs a refusal and fails with it (`aws.md:267`);
  - an outbox comes only on the owner's word;
  - which senders fail their record.
- **W4:** how a guard is built here (`RETURNING` filtered non-empty, `DbQuery.orDie`), in
  `database.md#guards`.
- **N1:**
  - the whole suffix table, with its Where column and the app's Holds;
  - `apps/rest-api`, `runtime/…`, `.stack`, `.template`, `.app`, `.resource`, `.command`;
  - floci, `make app-start`/`app-deploy`, drizzle-kit's glob.
- **N2:** the owner chain: package, kernel part, sub-entry, never `domain/` or `queues/`.
- **G1:**
  - `<App>App` statics and the `<App>AppLambda` constant;
  - `layerClientFrom<Source>` on our class over a library client;
  - Alchemy template factories;
  - "`scripts/` and `runtime/` read as `application/`".
- **M1:**
  - every queue message is an event;
  - a queue's name is the event's kebab form;
  - the entry in the `apps/queues` chain.
- **M2:** an Alchemy apply deletes a renamed queue with its dead-letter queue.
- **Y3:** `<App>RoutesLayer`.
- **Y5:**
  - `layer<Model>Test(…)` takes a mock of each repository;
  - `record<Entity>Writes(…)` returns `{ <handle>, mock }`;
  - a stateful fake `<verb><Thing>()` returns `{ <handle>, layer }`.
- **V1:**
  - `<Model>Move` groups the pure transitions;
  - `runMain` and Alchemy's `runProcess` are the runners.
- **Y2:**
  - six types break the rule today (`AggregateChatWhere`, `ContextChatWhere`, `ReplyChatWhere`,
    `TitleChatWhere`, `MessageManyWhere`, `RunCountWhere`);
  - the `<Model><Method>Where` widening is a drafted Later line (`roadmap.md:1153-1155`), not a
    decision.

## 5. Dropped, and why nothing is lost

- **NB0 six-questions-head-the-naming-rules:**
  - Its "ask in order" is a procedure, and its rank is "another line these refuse is a defect".
    Under the model, conflicts are removed when a rule is written, so no rank is needed.
  - Whether any tie-break stays is the owner's B1, and it is open.
  - Its questions are kept as rules 19, 20 and 21.
- **NB7 finding-names-the-question:**
  - The reviewer's finding format already asks for `path:line`, the rule line and the fix
    (`reviewer.md:66-67`).
  - "A synonym swap is no fix" follows from one-concept-one-form.
  - Question numbers no longer exist.
- **SQ1:** it is the deletion test of design-structure, whose "the purpose reappears" boundary
  also answers the wrap case (matrix note).
- **SQ5:** A38 settles it into the test-support rule: a helper the cases of one file share stays
  in that file.
- **SQ6:** effect-core's `one-name-per-failure` says "a field nobody reads is not written"; its
  matrix widens it to a type or a method.
- **SQ8:** effect-core's `failures-in-one-tail` and `generator-stays-flat` state it whole.
- **Y3, "a layer read once is written where it is read":** the code was kept against it (history
  A#3), and lint and tsc refuse the inline layer.
- **H3, "a queue per listener is the owner's decision":** governance. The topology is a project
  fact, and rule 10's Applicability states the other topology.

## 6. A and B units this basis does not yield

- **SQ2, the precedent half** (B): "a new abstraction names its precedent and copies its
  mechanisms". This is effect-core's `shape-copies-its-precedents-mechanisms`. Here only the
  neighbour half is kept (rule 20), so the effect-core basis must keep the other half.
- **SQ3** (B): a rule is a pure function in a module's domain, and its values and formula are
  the rule's. This is design-structure's `rules-and-models-stay-in-modules`.
- **NB0 as a tie-break** (C, but it decides disputes): it waits on B1.

## 7. Where the cascade model does not fit this group

1. **Closed vocabularies that a project extends.** The role table, the verb list and the file
   suffixes are portable only as a starter set.
   - This app's rows (`Meter`, `Generator`) and suffixes (`.stack`, `.template`, `.resource`)
     are project facts that an agent needs before it writes. In a map that does not load with
     the code, the agent invents a role or a suffix, and the reviewer flags it (merged.md root
     cause 4).
   - The model has no layer for "a project's extension of a portable vocabulary".
2. **Cross-group duplicates.** A per-group derivation cannot enforce "two rules never state one
   requirement". The pairs:
   - use-cases and design-structure's `ordered-flow-is-a-use-case`;
   - the role table and layering's `store-owns-its-records` and `aggregator-writes-its-models`;
   - effect-layer-names and effect-core's `layer-variant-is-a-static`;
   - body-at-one-level and `step-used-once-stays-in-its-flow`;
   - handler-span and `effectful-function-follows-llms`.

   A cross-group merge pass is needed before any rule is written.
3. **A general rule must still let its narrower case in.** transport-stays-in-the-handler has to
   allow "one authorising read" in its own words, or the controller rule contradicts it. The
   general rule does not name the narrower one, but their content overlaps. "Narrower wins by
   text" holds only when the general rule leaves the room.
4. **stops.md is not rules.**
   - Its questions are a shaper's procedure.
   - Its pairs are the owner's choices in one situation (memory `decisions-are-situational`).
   - Writing them as principles (one noun with a nested route, reuse by a source reference, one
     writer per fact) makes three situational choices universal. The owner should confirm that
     he wants them general.
5. **A principle split across layers loads apart.** H2's "a defect goes through, never
   `Effect.ignore`" narrows the general error rules, which offer `Effect.ignore`. The model
   resolves this by text only if both rules load for a handler file. `paths:` decides that
   (root cause 4).
6. **Approval gates.** M2 ("ask the owner first") is governance, which the model has no slot for.
   I kept it as "only with explicit approval", which travels but is not a design trait.
7. **No code to learn from.** No use case and no cross-module listener exist (`ls
   application/use-cases` fails). For these units "the code teaches the style" does not hold.
   The rule must carry the whole pattern, and the first instance's folder stays a project fact.

## Unverified

- That "one authorising read" covers every case of today's "at most the Controller's `getOne`",
  since only chat endpoints were counted (matrix: 10/10).
- That the Effect group's service-kinds rule will keep "a use case" in its list after its own
  basis, which U2's derivation depends on.
- The worth grades are the matrix author's, reused as given.
