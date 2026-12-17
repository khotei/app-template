# Basis, top-down: design-roles-naming group

Lab `rules-cleanup`, step L1, researcher, 2026-12-16. Tree `/Users/v/lab/app-template` on
`docs/rules-cleanup`, read-only. This is a proposal; the owner decides.

**Scope.** 31 `###` blocks in 10 files (handlers 4, service-roles 3, use-cases 5,
writes-and-sends 4, naming 2, naming-groups 2, naming-messages 2, naming-symbols 5, naming-verbs 2,
name-and-body 2). The six numbered questions of name-and-body count as 6 more units. stops.md adds
9 questions and 4 pairs. That makes **50 units**, the same count as matrix-design-roles-naming.md.

**Result.** 9 rules: 8 principles and 1 idiom (Effect on TypeScript). Every unit of worth A or B is
kept, either by one rule or by two rules together, except two half-units that belong to the
design-structure and effect-core groups (section 4). In numbers:
- 17 units are absorbed by one rule, and 2 more in part;
- 22 are derived from two rules (2 of these need a third rule for one clause);
- 1 is a project fact only, and 16 other units have a project-fact part that moves to the
  project's map;
- 7 are dropped, each with its reason;
- 1 stays open for the owner (B1).

**Method.** I wrote the basis first, from the Purposes of the group's files and from
`code-chat.md`, `code-processes.md` and `code-generic-supporting.md`. The facts I leaned on:
- handlers never catch errors and carry no rule (processes C12; 0 repository imports in apps);
- each queue handler ends expected errors by tag in one tail (processes C17-C18);
- guarded writes die when no row changes (chat #13);
- every service ends in one role noun (19/19);
- pure groups are classes of `static readonly` members (chat #19, processes C15);
- an error is `<Model><Problem>Error` (chat #21);
- events are `<Object><PastVerb>`, 3/3.

Then I tested the basis against every unit. The resolutions of merged.md are followed: A1, A2,
A3, A4, A5, A6, A7, A8, A11, A14, A38. Of the matrix's owner verdicts only B1 stays open.

---

## 1. The basis

The format is traits.sh: Subject, Requirement, Applicability, Purpose, then Context for examples.
Each rule has no link, no path and no symbol of this application. Examples use `Order` and
neutral names. No rule names another rule. A narrower case is stated in the Applicability of the
rule it narrows.

### R1 adapter-holds-only-its-transport — principle
- **Subject:** an entry point that receives from outside the application: an HTTP endpoint, a
  queue consumer, a CLI command.
- **Requirement:** it does three things and nothing more:
  1. it decodes its input;
  2. it calls one operation of the application layer, preceded at most by the read that resolves
     the record the caller acts on, with the caller as its owner;
  3. it turns the outcome into its transport's answer. Each expected failure becomes the answer
     its transport gives (a status, or a logged and acknowledged skip). An unexpected failure is
     left to reach the transport's own failure path.

  Everything that knows the transport is in it: a status, a cookie, a wire shape, redelivery,
  acknowledgement. Nothing below it knows the transport.
- **Applicability:**
  - Holds for every handler of a request, a message or a command.
  - An event can have several independent listeners: no order between them, and no value passed
    from one to another. Its consumer then calls one operation per listener and ends each alone.
  - Listeners that must run in order are a flow over modules. Such a flow is one operation of the
    application layer, not the adapter's.
  - A domain error that already declares its transport answer (a status on the error) passes
    as it is.
  - The composition root that wires adapters is no adapter.
- **Purpose:** a transport can change (a queue swapped, an endpoint added) without touching a
  rule, a rule is tested without a transport, and how a handling ends is the transport's policy,
  as a status is the api's.
- **Context:** `Effect.map((order) => OrderMapper.build(order))` where the wire adds a field.
  In Effect, the expected errors of a handling's tail are ended by tag (`Effect.catchTags`). A
  catch of every cause (`catchCause`, `catchDefect`, `Effect.ignore`) there would acknowledge a
  defect as handled.

### R2 name-states-what-the-unit-does — principle
- **Subject:** every public name that a change adds or renames, or whose body it changes: a
  function, a method, a class, a type, a file.
- **Requirement:** the name, read with its parameters, result and errors, is one true sentence of
  what the unit does, no more and no less.
  - A function opens with a verb that marks its kind of work: a read, a write, a pure derivation,
    a check that refuses, or a predicate. It says what is true after the call.
  - A unit (a class, a service, a file, a type) ends with the noun of its one role.
  - A name that only says that something happens fails: `process`, `handle`, `manage`, `data`,
    `helper`, `Service`, `Manager`, `Utils`.
  - A body that does more than its name, less, or the opposite also fails.
- **Applicability:**
  - It covers names that a reader calls or imports. A local in a short body is free.
  - A word that the project's glossary defines for a role passes (a "handler" that handles).
  - A name that a tool or framework requires keeps its form: an entry file, a config file, a
    generated file.
  - The body's steps are all one level below the name.
  - When no true sentence without "and" comes, the unit is split. It is not renamed to a vaguer
    word.
- **Purpose:** a reader acts on the call, not the body. A true name lets an implementer and a
  reviewer judge a unit by its name, and a vague name hides a second purpose.
- **Context:** `orders.update(order, { status: 'shipped' })` → `shipments.ship(order)`.
  `isValid(order): string[]` → `findOrderProblems(order)`. `OrderService` → `OrderStore`,
  `OrderShipMessager`.

### R3 one-concept-one-word-one-author — principle
- **Subject:** a concept that a change names, defines, stores or decides: a word, a type's shape,
  a fixed value, a stored record or its bytes, a rule.
- **Requirement:** each concept has exactly one word and exactly one author. Every other place
  uses that word, and it refers to that author, derives from it, or asks it.
- **Applicability:**
  - Within one codebase and its glossary.
  - A library's own operation is the author wherever the library has one.
  - A test may keep its own copy of an expected value, because it states the expected output.
  - A write's guard may re-check what its flow checked before. The guard belongs to the write.
- **Purpose:** two words for one thing, or one word for two, make an implementer and a reviewer
  read the same code differently. A second author of a shape, of bytes or of a record drifts from
  the first.
- **Context:** what one author means for each kind of concept:
  - **A word:** reuse the neighbour's verb, argument order and file kind. Never give one word two
    meanings: `orders.place` stores an order, so `shipments.place` is a pun; use
    `shipments.dispatch`.
  - **A shape:** derive it from the model's fields with a `Pick` or a model variant. The type is
    declared beside the method that takes it.
  - **Stored data:** one record type has one writer. Reuse is a record that names its source
    (`invoices(…, sourceId)`), never a copy of the bytes and never a link table under a second
    noun.
  - **Routes:** keep one noun. The top-level path is the thing (`DELETE /addresses/:id`); the
    nested path is the link (`DELETE /orders/:orderId/addresses/:id`).
  - **A rule:** a rule and the value it reads live with the owner of the data they guard.

### R4 exactly-one-purpose — principle
- **Subject:** a unit that a change adds or changes: a service, a class, a method, a function, a
  type, a field, an error, a use case.
- **Requirement:** it has exactly one purpose, which one sentence states.
  - A unit with no purpose is not written. It has no purpose when no branch, caller or operator
    reads it, or when it is a pass-through that adds nothing.
  - A unit with two purposes is two units. The new one wraps or composes the first, which stays
    unedited.
- **Applicability:**
  - A purpose is measured, not argued. List for each member what it requires, who calls it and
    who would ask for its change. Sets that do not overlap are two units.
  - A unit held together by something weaker by design says so where it is decided (a store's
    reads and writes over one table).
  - A step in a body gets a name of its own when two places use it or when it is a piece of a
    model's rule. Otherwise it stays inline.
- **Purpose:** a unit with one purpose has one reason to change, its name can be true, and new
  behaviour comes by composing, not by growing a unit.

### R5 every-exit-leaves-a-settled-state — principle
- **Subject:** a flow that writes: a service's method, a flow over modules, a message's handling.
- **Requirement:** every way the flow ends leaves its records final, or in a state that the next
  attempt acts on. The ways are success, refusal, failure and interrupt. That means:
  - every check comes before the first write, so a refusal has written nothing;
  - the writes of one data owner commit together in one transaction;
  - a step that committed before a later failure is settled by a write of its own (the work's
    record marked failed). It is never left started.
- **Applicability:**
  - A transaction spans one data owner (one module) and nothing else.
  - A flow over several owners orders their calls, and each call commits its own writes. A step
    that must undo an earlier owner's write does so by the flow's own compensation.
  - Storage that joins no transaction, such as an object store, keeps the bytes before the row
    that binds them, and deletes them after the rows are gone.
  - A process that dies between two commits is no exit the code handles. Its cost is the
    project's recorded decision.
- **Purpose:** no refusal, failure or interrupt leaves half-written work, or work stuck as started,
  for the next request or delivery.

### R6 write-guards-its-own-precondition — principle
- **Subject:** a rule that two writers could break: two requests, two processes, or one message
  delivered twice.
- **Requirement:** the write itself enforces the rule, and nothing is held while other work runs.
  - The write re-asserts the state its writer read (`… where status = 'pending'`) and fails when
    no row changes.
  - A write sets only the fields its writer owns.
  - No lock, transaction or row is held across an outside call: a send, a language model's
    answer, an HTTP call. The call's result is stored by a write after it.
  - A failed guard is never caught to answer success or refusal. "No row changed" means a lost
    race and a gone record alike.
- **Applicability:**
  - A redelivered message is a second writer. Its handling claims the work by such a guarded
    write before any outside call whose repeat harms (a charge, a mail).
  - A call whose repeat only costs money is named in the change as paid again per delivery.
  - The claim is the record's status, never a table of handled message ids.
  - Some rules no single write can guard, such as a count across one owner's records. Such a rule
    is checked by a read before the flow, and it accepts the overshoot of concurrent writers.
  - A typed answer for a lost race is a check of its own.
- **Purpose:** checks stay pure functions over a plain read, the process holds no lock, and two
  writers or two deliveries never both succeed.

### R7 fact-sent-after-its-commit — principle
- **Subject:** a message that one part of a system sends for others to react to: an event on a
  queue.
- **Requirement:** it carries a fact that the sender's commit made true, and it is sent only after
  that commit. It is never sent inside the transaction.
- **Applicability:**
  - Work a sender wants done is carried as the fact that calls for it.
  - Each listener is named for its own work, so a second listener comes without a new message or
    a change to the sender.
  - The queue may refuse a send. That refusal fails the record only when a user waits on the
    work; otherwise it is logged.
  - A send lost to a crash after the commit leaves the record waiting. Whether an outbox closes
    that window is the project's decision. The window is never closed by a retry loop, by a sweep
    by age, or by a send inside the transaction.
- **Purpose:** a delivery always finds its record committed, and a sender does not know who reacts.
- **Context:** `OrderPlaced`, not `ShipOrder`; its listeners are `notifyCustomer` and
  `reserveStock`.

### R8 deployed-name-changes-by-migration — principle
- **Subject:** a rename of a name that another deployed party reads: a message's tag or field, a
  queue's name, a route, a stored key.
- **Requirement:** it is a migration, not a refactor. The change names the stages that deployed the
  old name and what each one would lose, and it goes to the project's owner before it lands.
- **Applicability:**
  - Only once a stage has deployed the name. Before that it is an ordinary rename.
  - The type checker accepts every such rename, so it never shows the loss.
- **Purpose:** a rename never drops queued work. A renamed queue is a new queue, and an
  infrastructure deploy can remove the old one with its dead-letter queue. A body queued under the
  old tag no longer decodes.
- **Context:** `OrderPlaced` → `OrderSubmitted` after deploy: work still queued under
  `order-placed` is lost.

### R9 behaviour-hangs-on-its-class — idiom (Effect on TypeScript)
- **Subject:** exported behaviour and the fixed values it reads, in TypeScript written with Effect.
- **Requirement:** it lives on a class named for its meaning:
  - a pure group is a class of `static readonly` members (`OrderLabel.build`), which call each
    other by the class's name, never `this`;
  - a unit with dependencies is a `Context.Service` with one `make`, and its layers are its
    statics: `layer`, `layer<Variant>`, and `layerTest` for its double;
  - a fixed value that only that class reads is its `static readonly`.
- **Applicability:** these stay functions or constants:
  - a helper that one flow uses stays unexported beside it;
  - test support stays plain functions;
  - a factory stays a function, whether a caller extends it (`class X extends Template(id, …)
    {}`) or calls it once per element;
  - a layer that no one class owns (several services merged, or a contract declared in another
    package) is a constant `<Owner><What>Layer`;
  - a value read in a `Context.Service`'s `make` stays a module constant, because TypeScript
    refuses the class inside its own base expression;
  - a lookup table stays a constant;
  - a static field's initializer may use `this` (`Layer.effect(this, this.make)`).
- **Purpose:**
  - a reader finds every operation of one meaning under one name;
  - a double sits with the service it stands in for, under the name Effect gives a variant;
  - a static held as a value (`{ ship: OrderMove.ship }`) still runs.

---

## 2. Mapping: every unit of today

Fates: **absorbed** (one rule says it) · **combination** (two rules yield it) · **project fact**
(goes to the project's map) · **dropped** · **open** (the owner's).

| # | Unit of today | Worth | Fate | By which rule(s), and what each part becomes |
|---|---|---|---|---|
| 1 | handlers › handler-calls-one-thing | B | absorbed | R1. Its example becomes `OrderMapper.build` (A14). |
| 2 | handlers › message-handled-once | A | combination | R5 + R6: the work settles on every exit, interrupt included; the claim is a guarded write; a harmful call comes after the claim; no table of message ids. Its tail clause (end each expected error by tag, let a defect through) is R1 with its Effect Context. This is the one unit that needs three rules. |
| 3 | handlers › queue-handlers-in-the-worker | B | combination + project fact | R1 (the Applicability on independent listeners, each ended alone) + R6 (each is safe to run twice, because a redelivery is a second writer). Project fact: the folder `apps/queues/<module>/`, the one `Queues.make(…).handle(…).provide(…)` chain, tsc refusing a queue handled 0 or 2 times, one host per queue, and the decision of one handler per event rather than a queue per listener. |
| 4 | handlers › handler-span | C | dropped | The code shows it 15/15 (matrix). The span form `<Owner>.<member>` is the Effect group's idiom, not a naming or roles concern. |
| 5 | service-roles › service-named-by-its-role (+ table) | B | combination + project fact | R2 (a unit ends with the noun of its one role; `Service`/`Manager` fail) + R3 (one word per role, so the role nouns are one closed vocabulary). Project fact: the 12 role rows and their "Picked when" column, the file form `[<actor>-]<model>[-<aspect>]-<role>.service.ts`, and the exemptions (`.client`, scripts, settings, Guard). |
| 6 | service-roles › one-controller-per-aggregate | B | combination + project fact | R1 + R3. The owner filter is a rule, so it is not in the adapter (R1). An actor's access to one root has one author (R3). Together: one unit per actor and aggregate root, through which every read passes the owner. Project fact: the A2 split (the Controller holds reads and plain acts; the handler calls the command's `Messager` after `getOne`). |
| 7 | service-roles › creating-check-in-its-creator | A | combination + project fact | Case 1 (a check over one aggregate's state): R3 (the check lives with the creator, the record's one author) + R6 (it reads inside the creating write's transaction). Case 2 (a count across an owner's records): the count Applicability of R6. Project fact: which role holds each case (the `Aggregator`; `<Model>Messager.layerWithLimits`), per A1. |
| 8 | use-cases › use-case-is-what-a-handler-calls | B | combination | R1 (only an adapter calls an operation of the application layer) + R4 (a unit of no purpose is not made: a read alone or a forward is no use case). The event clause goes (A3); R7 already sends a fact from its owner after the commit. |
| 9 | use-cases › use-case-is-a-service | B | combination | R9 (a unit with dependencies is a `Context.Service`) + R2 (`<Verb><Object>UseCase`, its method `<verb>`). One method by default follows from R4. `Transaction` goes (A4). |
| 10 | use-cases › first-use-case-creates-its-folder | B | project fact | The folder, its Biome override and the plugin exception. Already in architecture.md › A use case. |
| 11 | use-cases › use-case-holds-only-its-flow | B | combination | R3 (rules and records have one author, the module's service; the use case asks it and never touches a repository) + R5 (no transaction across modules; compensation). |
| 12 | use-cases › sets-in-one-batch-call | C | dropped | Its subject is a store's (matrix). The batch half belongs to the data-access rules. "Return a model as is" is R1 (the wire shape is the adapter's). |
| 13 | writes-and-sends › checks-before-writes | A | absorbed | R5 (every check before the first write). Its "a step's guard may repeat a check" is in R3's Applicability. |
| 14 | writes-and-sends › writes-in-one-transaction | A | combination | R5 (one data owner's writes commit together; the bucket Applicability) + R6 (no transaction across an outside call; its answer stored after). Project fact: `Transaction`'s `run`, piped or as the last argument. |
| 15 | writes-and-sends › send-after-commit | A | combination + project fact | R7 (send after the commit) + R5 (an interrupt is an exit, so the span from commit to send cannot be interrupted; a refused send fails the record when the user waits). Project fact: what `<Message>Queue.send` does on refusal, the lost-send cost, and an outbox only on the owner's word. |
| 16 | writes-and-sends › no-lock-in-the-process | A | absorbed | R6, with the guard defined inline (the portability gap closed). |
| 17 | naming › file-name-carries-its-role (+ table) | B | combination + project fact | R2 (a file ends with its role) + R3 (one suffix per role, a closed list). Project fact: the suffix table, its Where column, and the entries and tool files that keep their names. |
| 18 | naming › file-without-a-role-names-its-owner | C | combination + project fact | R2 (a file names what it holds) + R3 (that word is its one export's name, or its owner's). Project fact: the owner chain (package, kernel part, sub-entry). |
| 19 | naming-groups › exported-function-is-a-static-of-its-group | C | absorbed | R9, with the per-element factory in its Applicability (A6). Project fact: `<App>App`, `<App>AppLambda`, `layerClientFrom<Source>`. |
| 20 | naming-groups › static-called-by-class-name | C | absorbed | R9, with the static-field-initializer exception (A5). |
| 21 | naming-messages › event-names | B | combination + project fact | R7 (a message carries a committed fact) + R2 (the name says what is true): `<Object><PastVerb>`. A handler is named by R2 for what it does: `<Event>Handler` for one event, `<Work>Handler` when several events ask the same work. Both forms follow, which settles A8 without a clause. Project fact: every queue message is an event, entered in the app's one chain. |
| 22 | naming-messages › deployed-message-keeps-its-wire | A | absorbed | R8. Project fact: "the next apply deletes the old queue with its dead-letter queue". |
| 23 | naming-symbols › type-names | C | combination | R2 (role noun last: `<Model><Problem>Error`, `<Verb><Object>UseCase`) + R3 (one word per role). |
| 24 | naming-symbols › method-argument-types-from-the-model | B | combination + project fact | R3 (a shape derives from the model, its one author) + R4 (the model's file keeps its one purpose, so the argument type sits beside the method that takes it). The Controller's published where is a pick of the model, not of a store's where: R3, since it derives from the author and not from a derivation that changes for other reasons. Project fact: `<Model>Where`, `<Actor><Model>Where`, and the drafted `<Model><Method>Where` (Later; merged.md: the rule decides). |
| 25 | naming-symbols › constant-names | C | dropped | Its casing contradicts about 30 PascalCase schema constants, and the code shows the casing in use. Its layer half is R9's Applicability (`<Owner><What>Layer`). Project fact: `<App>RoutesLayer`. |
| 26 | naming-symbols › class-fixed-value-is-a-static | C | absorbed | R9 (a fixed value that only the class reads; the `make` exception; a test keeps its copy, per R3). |
| 27 | naming-symbols › test-layer-is-a-layer-test-static | C | combination + project fact | R9 (`layerTest` is a static on the service) + R2 (`layer<Variant>`). Project fact: `<Model>Test` / `layer<Model>Test(…)`, and the `{ handle, layer }` and `{ handle, mock }` shapes. |
| 28 | naming-verbs › verb-marks-the-kind-of-work (+ list) | C | absorbed + project fact | R2 (a verb marks the kind of work). Project fact: the verb list. A11 adds `count`. Open in that list: `create` (a factory, and a write) is a pun under R3. |
| 29 | naming-verbs › role-has-its-verbs (+ list) | C | combination + project fact | R2 (role and verb say the same thing) + R3 (one verb per act within a role). Project fact: the verbs of each role, best kept as a column of the role table. |
| 30 | name-and-body › six-questions-head-the-naming-rules | C | open | The questions are absorbed below. Its ranking sentence ("another rule's line … is a defect of that line") has no place in a trait set, where no rule ranks another. That is B1, the owner's. |
| 31 | name-and-body › Q1 the name tells the intent | C | absorbed | R2. |
| 32 | name-and-body › Q2 one word per concept | C | absorbed | R3. |
| 33 | name-and-body › Q3 the body does what the name promises | C | absorbed | R2. |
| 34 | name-and-body › Q4 one level of abstraction | C | combination | R2 (the steps are one level below the name) + R4 (cut a step out when it is reused or a piece of a model's rule, per A7). |
| 35 | name-and-body › Q5 cohesion | C | absorbed | R4 (a purpose measured by what each member requires, who calls it and who asks for its change). |
| 36 | name-and-body › Q6 one sentence, no "and" | C | combination | R2 (a name is one true sentence) + R4 (an "and" means two purposes, so split). |
| 37 | name-and-body › finding-names-the-question | C | dropped | The format of a review finding is the review procedure's (reviewer agent, toolkit group), not a design rule. Its question numbers disappear with the basis. |
| 38 | stops › Q1 what breaks if this is removed | C | absorbed | R4 (a unit with no purpose is not written). |
| 39 | stops › Q2 already in Effect, Alchemy or the code | B | absorbed in part | R3 (a library's or neighbour's operation is the author; reuse it). The half on a precedent's mechanisms is effect-core's (section 4). |
| 40 | stops › Q3 a rule is a pure function in the model, in a module | B | absorbed in part | R3 (a rule and the value it reads live with their owner, never in the kernel). The "pure function" half is the design-structure group's (section 4). |
| 41 | stops › Q4 named for what it returns, no pass-through, wraps or composes | C | combination | R2 + R4. |
| 42 | stops › Q5 a test helper beside its one test | C | dropped | Settled into the tests group (A38): one home for where a helper sits. |
| 43 | stops › Q6 who reads it? none: not written | C | absorbed | R4. |
| 44 | stops › Q7 a unit knows only its own | B | absorbed | R1 ("nothing below it knows the transport"). |
| 45 | stops › Q8 top to bottom, failures in one tail | C | dropped | It belongs to the Effect group (a flat generator, failures in one tail), where it is stated in full (matrix). |
| 46 | stops › Q9 the neighbour's shape | C | absorbed | R3 (reuse the neighbour's verb, argument order and file kind). |
| 47 | stops › pair: one noun, the path says what a delete means | B | combination | R3 (one noun, no second noun for the link) + R2 (the nested path names the link, the top-level path the thing). Stays as R3's Context example. |
| 48 | stops › pair: a use case writes only what its own actor owns | B | combination | R3 (the next actor's record has its own author) + R7 (the sender sends the fact; the next actor's handler writes its record). |
| 49 | stops › pair: reuse by a record that names its source | B | absorbed | R3 (one author of the bytes; reuse by a `sourceId` record). Stays as R3's Context example. |
| 50 | stops › pair: a diff and a read take Effect's and the neighbour's | C | dropped | Stale: R3 plus the project's verb list state it (`diff(wanted, stored)`, `getOne`); stops.md deletes a pair once a rule states it. |

Tally (counted from the table): absorbed 17 (1, 13, 16, 19, 20, 22, 26, 28, 31, 32, 33, 35, 38,
43, 44, 46, 49) · absorbed in part 2 (39, 40) · combination 22 (2, 3, 5, 6, 7, 8, 9, 11, 14, 15,
17, 18, 21, 23, 24, 27, 29, 34, 36, 41, 47, 48) · project fact only 1 (10) · dropped 7 (4, 12,
25, 37, 42, 45, 50) · open 1 (30) = 50.

---

## 3. What the combinations give, which no single rule says

- **R5 + R6 = idempotent delivery.** A message handled twice cannot double its effect. Its record
  never stays started. Neither rule names a queue.
- **R1 + R6 = several listeners in one consumer.** Each listener runs alone and is safe to repeat,
  so one consumer may serve several modules' listeners. R1's Applicability separates this from a
  flow over modules.
- **R3 + R6 = where a creating check sits.** With the creator, read inside its write. A count
  across records is checked before the flow and accepts the overshoot.
- **R2 + R3 = a project's role, suffix and verb vocabularies.** Each list grows by a row, and the
  lists themselves are project facts.
- **R2 + R7 = how events and their handlers are named.** Both handler forms follow, and A8 needs
  no clause.
- **R5 + R7 = the commit-to-send span cannot be interrupted.** Effect spells it with
  `Effect.uninterruptible`, which any Effect reader knows, so no idiom rule is needed.
- **R1 + R4 = when a use case exists.** Only for an ordered flow over modules that an adapter
  calls.
- **R3 + R4 = where an argument type is declared.** It derives from the model, sits beside the
  method that takes it, and never sits in the model's file.

---

## 4. Not covered (A or B)

- **stops Q2, second half (B):** "which construct is its precedent, and which of its mechanisms
  does this shape copy". This is effect-core's `shape-copies-its-precedents-mechanisms`. R3 gives
  only "reuse what exists".
- **stops Q3, the purity half (B):** "a rule is a pure function in the model". This is
  design-structure's (`business-rule-is-pure` in the sibling bottom-up basis). R3 gives only that
  a rule lives with its owner.

## 5. Where the cascade model does not fit this group

1. **Overlap across groups.** The sibling bottom-up basis has `unit-keeps-one-purpose`,
   `one-source-per-fact` and `one-owner-per-record`. Those are R4 and two halves of R3. From
   inside one group, "two rules never state one requirement" cannot be checked. Naming's "one
   word per concept" and structure's "one source per fact" are one principle (one author), so the
   groups must merge it into one home. Otherwise R3 narrows to words and derived shapes.
2. **The idiom layer is one library, but the class-of-statics form is the language's.** R9 needs
   TypeScript and Effect together: `static readonly`, `this` in a static, the base-expression
   gotcha, plus `Context.Service` and its layers. "Effect on TypeScript" works only because
   Effect is TypeScript-only.
3. **Project vocabularies sit between a rule and a fact.** These are the role table with its
   "Picked when" column, the suffix table and the verb list. R2 and R3 require such a vocabulary
   to exist and be consulted, and the code cannot teach "Picked when" (matrix). The model puts
   project facts outside the rule set. But a rule may not name where they live, so a pasted set
   assumes the target project keeps a glossary that loads where the names are written. This is
   root cause 4 (a binding line that does not load where it binds) moved, not removed.
4. **Decisions have no layer.** Some content is the project's recorded choice, not a fact and not
   a pattern:
   - the lost send accepted, and an outbox only on the owner's word;
   - one handler per event rather than a queue per listener;
   - which senders fail their record.

   The rules can only say "is the project's decision". The project's decisions file must hold
   the rest. One of these (another module's listener inside the event's handler) has no doc home
   today (portability).
5. **Some units need three rules.** `message-handled-once` takes R1 + R5 + R6, and
   `creating-check-in-its-creator` takes R3 + R6 plus R6's Applicability. "A combination of two"
   is a target, not a law. Splitting a block into clauses was needed.
6. **Judgement rules are not all yes/no from a diff.** R2, R3 and R4 hold the six questions. R4's
   measure (who calls each member, who asks for its change) and R3's "the neighbour's word" need
   reading beyond the diff. This is the class of findings that history sends to `judgement` and
   Later.
7. **A tie-break is no trait.** The six questions' ranking sentence (B1) is a rule about rules.
   The trait format resolves conflicts at write time and has no precedence, so its place is
   outside the set (one group preamble, or nothing). It stays open for the owner.
8. **Puns inside the project's own vocabulary.** R3 forbids one word for two acts. The current
   verb list gives `create` to a factory and to a write. A pasted R3 would flag the project's own
   list, so the vocabulary needs fixing in the project, not in R3.
9. **Pairs and questions are a different artifact.** stops.md holds before → after precedents and
   a checklist, not traits. In the model the pairs become Context examples of R3. The questions
   dissolve into R1-R4, and the file's binding status (toolkit C12) disappears with it.
