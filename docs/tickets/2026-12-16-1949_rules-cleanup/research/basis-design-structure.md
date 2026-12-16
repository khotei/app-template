# Basis: design-structure group, one merge of two derivations

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Read-only in the tree; this file is the only
write. A proposal: the owner decides.

**Inputs, read whole:** `basis-design-structure-bottom-up.md` (31 rules),
`basis-design-structure-top-down.md` (10 rules), the 10 rule files of the group (`cat -n`),
`research/matrix-design-structure.md`, `research/portability-design-structure.md`, `merged.md`
(A1-A4, A7, A9, A10, A13, B1, root causes), `history.md` §3, `format.md`, and for cross-group
overlaps the design-roles, effect-core and tests bases. Code was opened where a block's fate
turned on it (listed in Evidence).

**Result: 26 rules for 40 blocks** (25 principles, 1 Effect idiom). Each rule has one
requirement, as the model asks ("a reviewer answers yes/no from a diff"). That is why the count
sits between the top-down's 10 and the bottom-up's 31:
- the top-down's 10 bundle two to four requirements per trait (R1, R2, R4, R5, R7, R9); split,
  they give about the same set as here;
- the bottom-up's 31 lose 5 here:
  - `models-refer-by-id` is derived;
  - `no-cycle-between-modules` merges into `dependencies-point-one-way`;
  - `fold-is-the-owners-call` merges into `minimal-inside-each-unit` (same subject);
  - `module-grouped-by-subdomain-type` becomes a project fact;
  - `layer-provided-at-the-outer-site` goes to the Effect group.

**Block fates (40):** absorbed 32, split 1, derived 3, project fact 2, dropped 2. All 40
blocks have a fate. Every worth-A/B requirement survives in a rule or a two-step combination,
except binding project lists, which by nature are no rule (Not covered).

---

## 1. The basis

Every rule: no link, no path, no symbol of this application, no rule named. Examples are neutral
(`Order`, payment, stock, a gateway).

### unit-keeps-one-purpose
- **Layer:** principle.
- **Subject:** a unit of code that a change adds or changes: a function, a model's rule, a
  service, a coordinator of a flow.
- **Requirement:** it holds exactly one purpose.
  - A fix, or more of that same purpose, edits it: one more field of its model, one more filter
    of its read, a write of its own records it lacked.
  - Behaviour of another purpose never goes into it. It arrives as a new unit around or over it.
  - A new unit that would only forward to another, owning nothing, is not made.
- **Applicability:** every unit a team writes and extends.
  - A unit owns something when its callers go through it: a kind of record, a published surface
    that keeps inner units out of its callers' reach, or a seam a test or a host replaces. Such a
    unit has a purpose even when its methods only forward.
  - This rule does not judge how plain a body is. It does not decide whether two existing units
    should become one.
- **Purpose:** a fix lands in one place, and its tests stay its own. A new purpose leaves the
  tested unit and its callers as they were. Each interface stays deep: much behaviour behind few
  methods.

### wrap-or-compose-by-who-needs-it
- **Layer:** principle.
- **Subject:** a new unit that adds behaviour to an existing one.
- **Requirement:**
  - **Every holder must get the behaviour** (a check every write passes, an audit, a retry, a
    meter on each call): it is a wrap. A wrap is a unit of the same interface around the old one,
    installed where the unit is provided, so no holder reaches the old one without it.
  - **Only some callers need it:** it is a new unit composed over the old one and named for what
    it adds, and the other callers keep the old one.
- **Applicability:** behaviour that is not the unit's own purpose.
  - Behaviour that is the unit's own purpose is an edit of the unit, even when every holder needs
    it.
  - An order of calls over several units is a composed unit too.
- **Purpose:** a check that every caller must pass cannot be forgotten by a caller. A capability
  that some callers want costs nothing to the others.

### guard-wrap-names-every-operation
- **Layer:** principle.
- **Subject:** a wrap whose behaviour every operation of the interface must get: a limit, an
  authorization check, a meter on every call.
- **Requirement:** it implements each operation by name and forwards none implicitly (no spread
  or inheritance of the inner implementation). An operation added to the interface later then
  fails to compile in the wrap until the wrap states what that operation gets.
- **Applicability:** languages that check an implementation against its interface. A wrap that
  adds behaviour to one operation (an audit of a delete) may forward the others implicitly.
- **Purpose:** an operation that silently inherits the inner implementation skips the check. That
  is a hole no test of the existing operations shows.

```diff
- return { ...inner, charge }       // a `refund` added later skips the limit
+ return { charge, refund }         // each operation states its check
```

### variation-is-a-value
- **Layer:** principle.
- **Subject:** a method's interface, when a caller needs a variant of what it already answers.
- **Requirement:** the variant is a value the method takes (a filter field, an ordering, a page),
  never a new method name per variant. A different question is a unit of its own, never a flag
  that switches one method between purposes.
- **Applicability:** a method that already answers that kind of question. A new purpose is a new
  unit.
- **Purpose:** the interface stays deep: few methods to learn, one question each, and a new variant
  adds no name.

```diff
- findOrdersByCustomerSortedByDate(customerId)    // a variant as a name
+ findOrders({ customerId }, { orderBy: 'date' })
```

### minimal-inside-each-unit
- **Layer:** principle.
- **Subject:** a simplification, and any removal, fold or merge of a unit.
- **Requirement:** "minimal" is judged inside each unit: the plainest body (few concepts, flat)
  and no dead code.
  - Any other removal is never made in passing: a unit folded into its caller or into the unit
    below, two units merged, a pass-through dropped.
  - Instead the change proposes it to the code's owner. The proposal names the purpose each unit
    holds and where that purpose lives afterwards.
  - A count of lines, callers or names is never the reason for a removal.
- **Applicability:**
  - **Dead code** is code that no production path reaches and that no published interface offers
    on purpose. It goes with its tests and doubles, without a proposal.
  - **A published name with no caller yet** (one part of a preset that callers may list) is not
    dead code.
  - **Copies of one definition that differ only in a value** are no units of their own purpose.
    They become one unit over that value, without a proposal.
  - **A unit holds a purpose** when, removed in thought, its purpose would reappear in a caller,
    or when it owns what its callers go through. This holds however short the unit is, or however
    rarely it is called.
- **Purpose:** a count says nothing of the purpose a unit holds, and a fold edits a tested unit
  for a purpose not its own. Whether two units hold one purpose is a judgement, which the code's
  owner settles.

### one-source-per-fact
- **Layer:** principle.
- **Subject:** a value, a formula, a business rule or a piece of wiring that more than one place
  needs: a limit, a URL's form, a route's pattern, a list of statuses.
- **Requirement:** it has one definition, which every other place reads, derives from or calls.
  Before writing a literal or a formula, search for an existing definition.
- **Applicability:**
  - A copy is a place that must change when the source changes. The test: if the owner changes
    one, must the other change too? Only "yes" makes them one fact.
  - Two definitions that only look alike, each changed for its own reason, are two facts, each
    kept by its owner.
  - Reusing another definition's schema for a value both hold is reading the one definition.
  - Where a dependency rule keeps a reader from the source, the reader keeps its own copy, and a
    test compares the copy with the source.
  - A variant built for another host from other inputs is no copy.
- **Purpose:** each copy is one more place to keep in step, and copies drift. A rule kept in one
  place changes in one place.

### one-owner-per-record
- **Layer:** principle.
- **Subject:** a kind of stored record and the code that reads or writes it.
- **Requirement:** one unit owns each kind of record: its reads, its writes and how its rows are
  coded. No code reaches those records past it. A unit composed over the owner reads and writes
  them only through the owner.
- **Applicability:**
  - Inside the module that holds the records.
  - Across modules, reads are open, and a write goes only through what the owning module
    publishes.
  - A record held as a field of another model is read with it and never written through it.
- **Purpose:** each record has one owner. A change of its shape, or of a check on its write,
  lands in one unit, and no write skips the owner's checks.

### aggregate-has-one-writer
- **Layer:** principle.
- **Subject:** an aggregate: two or more kinds of record under one root, held together by one
  invariant, which more than one service writes.
- **Requirement:** one unit over the records' owners writes every record under the root, and no
  other unit does. Each of its methods is one act of the aggregate, which commits its writes in
  one transaction.
- **Applicability:** aggregates of two or more kinds of record with several writing services.
  - A write of the root alone stays with the root's owner.
  - Readers still read through each record's owner.
  - A model of one kind of record needs no such unit.
- **Purpose:** every write to the aggregate is listed in one place, so its invariant holds
  whichever command writes it.

### module-flow-in-its-own-service
- **Layer:** principle.
- **Subject:** the flow of one module's command: the order of its calls over the module's units,
  its transaction, the events it sends, and its checks.
- **Requirement:** it sits in a service of that module, composed over the record owners and the
  aggregate's writer. Nothing outside the module orders those calls, opens that transaction,
  sends those events or applies the module's rules: not an entry point (a request handler, a
  message handler), and not a coordinator of several modules.
- **Applicability:** a flow whose own writes stay in one module.
  - Part of the flow: a check it asks of another module first, and the event it sends after its
    commit.
  - Not part of the flow: an entry point's read of the record it acts on, made for its caller
    before it calls the flow.
  - A command that orders writes of two modules has its own unit above them, which calls this
    service as one step.
- **Purpose:** a caller can neither bypass nor reorder the module's rules, transaction and sends,
  and a module's flow is found in the module.

### method-applies-its-own-rules
- **Layer:** principle.
- **Subject:** a method that changes or decides on a record's state, and the rules of that
  record's model.
- **Requirement:** it applies those rules itself and relies on no other call having run first. A
  write it makes states, as a condition of the write, the state the record must still be in,
  which its caller passes.
- **Applicability:** every such method, whoever calls it. Who may act on a record is settled by
  the read that hands the record over (a read by its owner). A method that takes the record
  relies on that read and on nothing else.
- **Purpose:** a method stays right whoever calls it, in whatever order.

```diff
- orders.update(order, { status: 'paid' })                                  // trusts its caller
+ orders.update(order, { status: 'paid' }, { where: { status: 'pending' } })
```

### business-rule-is-pure
- **Layer:** principle.
- **Subject:** a business rule: a check that refuses an action, a choice between outcomes, a cost.
- **Requirement:** it is a pure function of values passed in (the time and ids included), built
  from small pieces of one condition or one step each. The service that writes reads what the
  rule needs, calls it and writes. The unit that owns the records holds no rule.
- **Applicability:** the domain's decisions. The database's own constraints (a column type, a
  check, a unique index) are no business rules, and neither are formatting and wiring.
- **Purpose:** a pure piece is tested with plain values and no setup, and a new rule combines
  tested pieces. A change of a rule lands in the service that calls it, not in the record's owner.

### status-move-is-a-checked-transition
- **Layer:** principle.
- **Subject:** a change of a record's status within a closed set of moves.
- **Requirement:** a pure function from the status the record was read in to the next one,
  checked against one table of allowed moves.
  - A move the table refuses is a defect: a crash, never an expected error.
  - A refusal a user can reach is a check of its own before the move. It fails with an expected
    error named for the state that refuses (`OrderShippedError`).
- **Applicability:** status fields with a closed set of moves. Other rules are plain business
  rules.
- **Purpose:** callers move a record they just read or moved, so a refused move means a bug. A
  user's refusal gets a typed answer instead of a crash.

### domain-lives-in-modules
- **Layer:** principle.
- **Subject:** a business rule, a status move, a choice between outcomes or a domain model, and
  the shared infrastructure beside the modules.
- **Requirement:** it lives in the module whose domain it is, beside its model, even when every
  module needs it. Shared infrastructure keeps only:
  - what the database enforces;
  - its own technical errors;
  - client-free contracts a module implements.
- **Applicability:** code that several modules share. Tools, clients and technical errors stay
  shared.
- **Purpose:** the shared layer is tools and data, and the vocabulary is the domain's. A module
  changes its rules without touching the others.

### port-speaks-the-domain
- **Layer:** principle.
- **Subject:** the boundary to an external client or system: a port's values and errors, or those
  of a service over a client that has no port.
- **Requirement:** they are the domain's types and errors, never the client's. The client's answer
  is decoded into the domain's schema at the boundary. An answer that lacks a field fails there,
  as the service's expected error.
- **Applicability:** every boundary to something outside the codebase. Inside the adapter, the
  client's types are free.
- **Purpose:** the domain names no client, so another implementation fits the same port. A changed
  upstream answer fails at the boundary, not deep in a flow.

### module-publishes-a-small-surface
- **Layer:** principle.
- **Subject:** what code outside a module takes of it, and what the module's entries export.
- **Requirement:** outside code takes only names that a module's entries export. It never takes a
  file behind them, a group of rules, a mapper, or a namespace import of an entry. Each entry
  exports by name, never by wildcard, and gains a name only when an outside reader takes it.
- **Applicability:** every import across a module's boundary: from another module, an app, a
  script or a test. Inside a module, a file imports the file that defines a name, never its own
  module's entry.
- **Purpose:** a change inside a module reaches only the readers of the few names its entries list.

```diff
- export * from './services'                              // publishes the inner services too
+ export { OrderPlacement } from './services/order-placement'
```

### entry-per-kind-of-reader
- **Layer:** principle.
- **Subject:** a module's entries, when readers of different kinds take from it.
- **Requirement:** each kind of reader takes its own entry:
  - the models: ids, models, errors and wire shapes;
  - the services others call, with the types their methods take;
  - any message declarations that build-time wiring reads.

  Each reader takes the entry of what it runs on, and a name is exported by one entry.
- **Applicability:** modules whose readers run on less than the whole module: a user interface or
  a contract that reads models, or wiring that reads messages. A module of models only has one
  entry.
- **Purpose:** a reader of a model, or a static graph of messages, loads no service and no database
  layer, and couples only to the published language.

### files-sit-with-what-changes-with-them
- **Layer:** principle.
- **Subject:** the folder of a file inside a module, and of its test.
- **Requirement:**
  - The files of one model (its schema, its rules, its id, the services over its records) sit in
    folders named for that model.
  - What the module publishes sits apart from what it keeps inside.
  - A service and its setting sit together.
  - A test mirrors the folder of the file it tests.
- **Applicability:** files inside a module. The folder names are the project's. A file that serves
  several models sits with the most specific model its name starts with, else with the model that
  declares what it takes.
- **Purpose:** what the module publishes is listed in one place, and a model's files are found by
  its name. What changes for one reason changes in one folder.

### dependencies-point-one-way
- **Layer:** principle.
- **Subject:** an import between parts of the code: files, a module's layers, shared parts,
  modules.
- **Requirement:** a part imports only parts at or below its place in the declared order, never
  one above. No two parts import each other, directly or around a loop, type-only imports
  included.
- **Applicability:** every static import. The order is the project's map. In any such order:
  - the domain sits lowest: it imports no service, setting, data access or client;
  - the parts that assemble others (a coordinator of several modules, a process, the composition
    root) sit above everything they assemble.

  An edge against the order stays only with a recorded decision that names why. A cycle between
  modules breaks in one of two ways: the shared id or error moves to the module that owns it, or
  the flow moves to a coordinator above both.
- **Purpose:** dependencies run one way, so a part is read, built and tested without the parts
  above it. No two parts form a cycle that makes them change together.

### depend-toward-stability
- **Layer:** principle.
- **Subject:** an import from one module to another, in a codebase that classifies modules by
  subdomain type (core, supporting, generic).
- **Requirement:** a module depends only on modules of a type at least as stable as its own:
  generic is the most stable, then supporting, then core, the most volatile.
- **Applicability:** module-to-module edges, a module's test support included. An edge against
  this order stays only with a recorded decision that names why. A codebase that does not
  classify its modules has no such order.
- **Purpose:** a change in a volatile module stays out of the stable ones (the Stable Dependencies
  Principle: core domains change most).

### test-support-stays-in-tests
- **Layer:** principle.
- **Subject:** an import of test support: doubles, fixtures, helpers.
- **Requirement:** production code never imports it. A unit test never imports support that needs
  a database, a bucket or another external system.
- **Applicability:** every import of test support. Test support may import production code.
- **Purpose:** production runs without its tests' doubles, and a unit test reaches nothing outside
  the process.

### sync-call-or-event
- **Layer:** principle.
- **Subject:** how one module's flow reaches another module's work.
- **Requirement:** a synchronous call of a service the other module publishes, when the caller's
  flow needs the answer or must not finish without the work. An order waits on its payment's
  answer; a paid call's usage is recorded with the call. Otherwise, an event: the module whose
  fact it is sends it, naming no listener, and the other module listens to it.
- **Applicability:** a module's own flow reaching another module. The caller of a synchronous call
  takes the callee's latency and failures as its own. It does not cover a command whose own
  writes span both modules in an order: that command runs above both.
- **Purpose:** a call ties the caller to the callee's latency and failures, a cost that only a flow
  needing the answer should pay. An event lets a second module listen without a change to the
  sender, and the sender's flow does not wait.

### ordered-flow-has-one-coordinator
- **Layer:** principle.
- **Subject:** a command whose own writes span two or more modules in an order (place an order,
  then reserve its stock).
- **Requirement:** one coordinator above the modules runs it synchronously, calling each module's
  published service in turn. It is never one module's service calling the other's write, and
  never a chain of events. Each module's call commits in its own transaction, and no transaction
  spans two modules.
- **Applicability:** writes of two modules ordered by one command. Two calls are no such flow:
  each is a synchronous call inside one module's flow.
  - A check another module answers before one module's own flow.
  - A record another module keeps of the caller's own work (the usage of a paid call).
- **Purpose:** one path from the request to the last write, debuggable without following events.
  Each module's writes stay its own, so a module can be extracted without unpicking a shared
  commit.

### comment-says-why
- **Layer:** principle.
- **Subject:** a comment or a doc comment in code, a build file or a script.
- **Requirement:** none by default. A doc only for what a caller cannot get from the name and the
  types. A comment says why, never what:
  - a decision and the alternative it rejected;
  - a coupling surprising from a distance;
  - an invariant a type cannot express;
  - a usage constraint.

  It never restates the code, a name or a type, never marks steps, and never carries a ticket id
  or the change's history.
- **Applicability:** all comments and docs. Linter and compiler directives are code, not comments.
  A comment that a change makes wrong was restating code: delete it.
- **Purpose:** a comment that restates code goes stale with it, and a stale comment is acted on
  with full confidence. A "why" does not go stale with the code it explains.

```diff
- // loop over the lines and add up the totals
+ // the queue may deliver a message twice, so this write must stay idempotent
```

### workaround-is-labelled
- **Layer:** principle.
- **Subject:** a comment on code that works around a defect or a limit of a tool, not a choice of
  the codebase's own, in code, a build file or a script.
- **Requirement:** it opens with one fixed, searchable marker that names the upstream issue, or
  says that none exists. Then it says what it works around and when it can go.
- **Applicability:** workarounds of tools only. The upstream reference it names is no ticket id and
  no history of the change.
- **Purpose:** every workaround is found by one search and removed at the release that fixes it.

```ts
// WORKAROUND(owner/repo#123): the client drops the header on a redirect; remove at 4.2
// WORKAROUND(no issue): the bundler inlines this import twice; remove when it dedupes
```

### two-rules-pull-apart
- **Layer:** principle (a rule over the rule set, not over code).
- **Subject:** a choice that two rules settle differently.
- **Requirement:**
  - Never pick silently. Name each rule that applies, and say what each protects and what goes
    wrong here if it loses.
  - Apply the rule whose loss does concrete harm.
  - When neither loss does, leave the code as it is.
  - When both do, give both options with their cost and ask the code's owner.
  - Record the trade-off where the change is recorded.
- **Applicability:**
  - Two rules of equal scope.
  - A rule whose Applicability states a narrower scope that covers the case holds there; that is
    no pull.
  - An explicit instruction of the code's owner is no rule. It stands, and the rule it bends is
    named with its cost.
- **Purpose:** a silent pick hides the trade-off from the reader who has to live with it. Two
  agents that weigh the same losses settle the same way.

### wrap-provides-the-same-tag
- **Layer:** idiom (Effect).
- **Subject:** a wrap of an Effect service.
- **Requirement:**
  - It is a layer on the same service tag. The layer reads the implementation below with
    `yield*` and provides the tag again, so every holder of that layer gets the wrapped service
    and the inner `make` stays unedited.
  - A method it adds is `Effect.fnUntraced`, and only the step it adds carries a span.
- **Applicability:** Effect services wrapped for every holder.
- **Purpose:** every holder of the wrapped layer gets the behaviour, and the inner implementation
  stays as tested. A trace shows the added step once, not the method twice.

```ts
static readonly layerWithLimit = Layer.effect(
  this,
  Effect.gen(function* () {
    const inner = yield* OrderGateway
    const limits = yield* SpendLimiter
    const ensureBelowLimit = Effect.fn('OrderGateway.ensureBelowLimit')(function* (customerId: CustomerId) {
      yield* limits.ensureBelow(customerId)
    })
    const charge = Effect.fnUntraced(function* (order: Order) {
      yield* ensureBelowLimit(order.customerId)
      return yield* inner.charge(order)
    })
    const refund = Effect.fnUntraced(function* (order: Order) {
      yield* ensureBelowLimit(order.customerId)
      return yield* inner.refund(order)
    })
    return OrderGateway.of({ charge, refund })
  }),
).pipe(Layer.provide(this.layer))
```

---

## 2. Every block of today

40 units: the 39 `###` blocks (`grep -c '^### '` over the 10 files: 1+7+6+5+5+5+3+1+3+3), plus
composition.md's "Where a change goes" list with its code sample, which binds.

| block of today | fate | by which rule(s) |
|---|---|---|
| composition › unit-keeps-one-purpose | absorbed | unit-keeps-one-purpose. The aside on question 5 of name-and-body belongs to the naming group; the decision link is dropped |
| composition › Where a change goes (list 1–4 + sample) | split | Item 1 → unit-keeps-one-purpose. Item 2 → wrap-or-compose-by-who-needs-it + guard-wrap-names-every-operation (A13). Item 3 → wrap-or-compose-by-who-needs-it. Item 4 → module-flow-in-its-own-service + aggregate-has-one-writer + ordered-flow-has-one-coordinator + sync-call-or-event; its event clause is cut (A3). The sample → wrap-provides-the-same-tag, rewritten per A13. Names (`layer<Variant>`, `<Model><Aspect><Role>`) are project facts |
| minimal › less-code-never-fewer-units | absorbed | minimal-inside-each-unit, in A10's wording ("plainest body, few concepts, flat") |
| minimal › deletion-test | absorbed | minimal-inside-each-unit: the test now measures a purpose in Applicability, and "delete it" becomes "propose" (owner overrides `cffb6c59e8`, `4f420c4cc8`) |
| minimal › variation-is-a-value | absorbed | variation-is-a-value (an ordering or page option, owner's `33b1222d0f`) |
| minimal › tests-are-no-caller | absorbed | minimal-inside-each-unit: dead code is "no production path and no published interface", so three published parts with no caller stay (`b1021b196c`) |
| minimal › what-still-goes | absorbed | minimal-inside-each-unit (dead code; copies by value; a fold of added behaviour is proposed); one-source-per-fact (a named predicate is one definition, not a copy) |
| minimal › fold-is-the-owners-call | absorbed | minimal-inside-each-unit |
| minimal › one-definition-per-fact | absorbed | one-source-per-fact. Its clause on where a layer is provided goes to the Effect group (see Not covered). "List the copies in a `Decision:` and ask" becomes the code's form: a copy compared with its source by a test |
| layering › model-imports-only-utils | derived | one-owner-per-record (a held record is read-only) + dependencies-point-one-way (no cycle, type-only included). Reusing another model's field schema is one-source-per-fact. The `.util` leaf is a project fact |
| layering › port-speaks-the-domain | absorbed | port-speaks-the-domain |
| layering › store-owns-its-records | absorbed | one-owner-per-record; "holds no rule" → business-rule-is-pure. What a store sees, `RowCodec`, the role list and the folders are project facts |
| layering › composed-service-reaches-records-through-the-store | absorbed | one-owner-per-record |
| layering › aggregator-writes-its-models | absorbed | aggregate-has-one-writer; "applies its rules" → method-applies-its-own-rules |
| layering › role-service-is-the-last-grouping | absorbed | module-flow-in-its-own-service; "calls no use case" → dependencies-point-one-way. The processes' providers and Biome overrides are project facts; the A3 clause is cut |
| modules › decision-read-before-an-exception | dropped | see Dropped |
| modules › module-sits-in-its-subdomain-type | project fact | The folders, the type table and the specifier are this project's layout; the specifier is held by `application/package.json` › `exports`. The residue (modules classified by type) is depend-toward-stability's Subject |
| modules › layer-folders-by-entry-and-model | absorbed | files-sit-with-what-changes-with-them. "A setting stays out of the pure domain" → dependencies-point-one-way. The folder map is a project fact |
| modules › rules-and-models-stay-in-modules | absorbed | domain-lives-in-modules. The kernel's usage-meter contract is a project fact |
| modules › rule-called-never-copied | derived | one-source-per-fact (called, never repeated; the change test) + module-publishes-a-small-surface (only through published names) + one-owner-per-record (writes only through what the owner publishes) |
| module-entries › model-entry-exports-by-name | absorbed | module-publishes-a-small-surface (by name, taken today, no wildcard, no rule group) + entry-per-kind-of-reader (models apart). The path, the suffixes and Biome are project facts |
| module-entries › entry-exports-the-services-others-call | absorbed | entry-per-kind-of-reader + module-publishes-a-small-surface. "No service made only to forward" → unit-keeps-one-purpose. A9 dissolves: a record owner is published when it is what others call |
| module-entries › entry-changes-by-addition | dropped | see Dropped |
| module-entries › queues-entry-reads-them-alone | derived | entry-per-kind-of-reader (message declarations behind their own entry, each reader taking the entry of what it runs on) + dependencies-point-one-way. Who may import it is a project fact |
| module-entries › other-layers-take-the-entries-names | absorbed | module-publishes-a-small-surface. The test entry's path is a project fact |
| module-imports › no-cycle-between-modules | absorbed | dependencies-point-one-way (no cycle, type-only included; how to break one). The model-nesting half → one-owner-per-record + the Drizzle group's select-only field |
| module-imports › depend-toward-stability | absorbed | depend-toward-stability. "Critical finding" is review severity, no code requirement (section 6, item 7) |
| module-imports › no-import-of-a-part-above | absorbed | dependencies-point-one-way. The order and its exceptions are a project fact |
| module-imports › test-support-stays-in-tests | absorbed | test-support-stays-in-tests. The specifiers are a project fact |
| module-imports › kernel-taken-narrowly | project fact | The two lists are this project's; the residue (the composition root sits above what it assembles) is dependencies-point-one-way. See Not covered |
| module-reactions › reaction-is-an-event | derived | sync-call-or-event (otherwise an event, naming no listener) + the design-roles group's fact-sent-after-its-commit ("after its commit") |
| module-reactions › ordered-flow-is-a-use-case | absorbed | ordered-flow-has-one-coordinator. The check clause is its Applicability |
| module-reactions › sync-call-or-event | absorbed | sync-call-or-event, with the meter boundary written into its Requirement |
| rule-conflicts › two-rules-pull-apart | absorbed | two-rules-pull-apart. The question-4 sentence is dropped (A7, B1); `Decision:` becomes "where the change is recorded". **B1 is open** |
| domain-rules › status-move-is-a-pure-transition | absorbed | status-move-is-a-checked-transition; the write under the status read → method-applies-its-own-rules. The names and the `Store.update` form are project facts |
| domain-rules › rule-is-a-pure-function | absorbed | business-rule-is-pure. "A static of its group" is the Drizzle group's; "pieces tested alone" is the tests group's; "or a use case" is cut (module-flow-in-its-own-service) |
| domain-rules › method-applies-its-own-rules | absorbed | method-applies-its-own-rules |
| comments › comment-says-why | absorbed | comment-says-why. The form clause and the test-support role line are dropped (worth C, code split 20:7 and 13:35); "the sentence of 6" is the naming group's |
| comments › what-a-comment-never-holds | absorbed | comment-says-why. "The commit's `Refs:`" is a project fact |
| comments › workaround-is-labelled | absorbed | workaround-is-labelled. The project's spelling and its `git grep` are project facts |

Totals: 32 absorbed, 1 split, 3 derived, 2 project facts, 2 dropped. That makes 40.

## 3. Derived by combination

| block | rules | the derived requirement |
|---|---|---|
| model-imports-only-utils | one-owner-per-record + dependencies-point-one-way | A model holds another's record read-only, one way, never both ways. |
| rule-called-never-copied | one-source-per-fact + module-publishes-a-small-surface | Another module's rule is called through its published names, never repeated. |
| rule-called-never-copied (writes) | one-owner-per-record + module-publishes-a-small-surface | Another module's records are written only through what it publishes. |
| queues-entry-reads-them-alone | entry-per-kind-of-reader + dependencies-point-one-way | Wiring takes the messages' entry, which loads no service or data. |
| reaction-is-an-event | sync-call-or-event + fact-sent-after-its-commit (design-roles) | The fact's module sends after commit, naming no listener; others listen. |
| role-service "calls no use case" | module-flow-in-its-own-service + dependencies-point-one-way | A module's service never calls the coordinator above it. |
| store "never another model's store" | one-owner-per-record + unit-keeps-one-purpose | Reaching two kinds of record is a unit composed over both owners. |
| "a setting stays out of the domain" | dependencies-point-one-way + files-sit-with-what-changes-with-them | A setting sits with its service; the domain imports none. |
| "pieces are tested alone" | business-rule-is-pure + tests group's test-a-requirement-once-where-it-lives | Each piece is tested alone; a combination only for what it adds. |

## 4. Project facts to rehouse

None of these is a rule. Each goes to the project's map (architecture.md, naming, a
`<layer>/CLAUDE.md`), or is already there:
- **The wrap's names** (composition item 2, the sample): `layer<Variant>`,
  `layerWith<Variant>[NoDeps]` over `layerNoDeps`; a service composed over the wrapped one takes
  it under its `layerNoDeps`. The one real wrap is `chat-messager.service.ts:131-175`.
- **Composed units' names** (composition item 3): `<Model><Aspect><Role>`, `ensure<Combined>`.
- **one-definition-per-fact:** `layerFrom<Source>`, the per-host client layer. The forced copy and
  its test: `activeRunStatuses` in `run.model.ts:111` and in the data's table, compared at
  `run-store.service.test.ts:78`.
- **model-imports-only-utils:** the id leaf is `<model>.util.ts`. Its rule text says the leaf
  "imports only `effect`", which is stale: 6/6 `.util` files import `packages/schema` (matrix).
- **store-owns-its-records:**
  - the name `<Model>Store`, rows coded through `RowCodec`, `*NotFoundError`;
  - what a store sees: repositories, its ports, the clock, `SecureRandom`, `Digest`,
    `Transaction`, never `queues/` or `adapters/`;
  - a `Controller` reads its aggregate's stores.
- **aggregator-writes-its-models:** `<Root>Aggregator` over the stores and `Transaction`.
- **role-service-is-the-last-grouping:**
  - the role vocabulary (Controller, Aggregator, Messager, Replier, Limiter, Meter);
  - the api provides `<Message>Queue` and the workers the `.llm` file, each admitted by a Biome
    override of its own file;
  - the handler calls `<Actor><Root>Controller.getOne`, then the Messager (A2).
- **module-sits-in-its-subdomain-type:** `application/core|supporting|generic/`, the Subdomains
  table, and the specifier `@app-template/application/<module>` (held by `application/package.json`
  › `exports`).
- **layer-folders-by-entry-and-model:**
  - `services/facade/`, `services/<model>/`, `domain/<model>/`, and `domain/index.ts` alone at
    `domain/`'s root;
  - only an entry is an `index.ts`; the `__tests__/` mirror;
  - settings as `Context.Service` with `layerFromConfig`, or `Context.Reference`.
- **rules-and-models-stay-in-modules:** a kernel part's `.model` holds its errors and the
  usage-meter contract.
- **model-entry-exports-by-name:** `<module>/domain/index.ts` =
  `@app-template/application/<module>/domain`. It is the one path that a `domain/`, the API
  contract and the web may take, held by Biome (`biome.base.json:124`). Its files are `.model`,
  `-state` and `.util`.
- **entry-exports-the-services-others-call:** `<module>/index.ts` exports from `services/facade/`;
  chat exports its assistant; user exports `UserStore` (A9).
- **queues-entry-reads-them-alone:** `<module>/queues/index.ts` = `.../<module>/queues`, imported
  only by `@app-template/queues`, `apps/queues` and a use case's send; the Alchemy stack's static
  graph reads it.
- **other-layers-take-the-entries-names:** the test entry is `<module>/__tests__/testing/index.ts`
  = `/testing`.
- **no-cycle-between-modules:** Biome's `noImportCycles` misses an `import type` cycle (a tool
  fact).
- **depend-toward-stability:**
  - `make check` passes such an edge;
  - decisions live in `docs/knowledge/decisions.md`;
  - align `decisions.md:89-90,117-118` to "kept only with a recorded decision" (DC-C3).
- **no-import-of-a-part-above:** the kernel's order (architecture.md › Dependency rules); the
  data's e2e exception; `queues/` and `adapters/` never import a use case.
- **test-support-stays-in-tests:** `<folder>/testing`, `#testing/<part>/…`,
  `<folder>/testing/e2e`.
- **kernel-taken-narrowly:**
  - `runtime` takes the configuration, the tables and migrations, the api's, the workers' and the
    modules' entries, and `@app-template/queues` (held by `biome-imports.grit:74-107`, matrix);
  - the data's tests take only the kernel's configuration (review only).
- **status-move-is-a-pure-transition:**
  - `<Model>Move` statics and `<Model>StatusInvalidError { id, from, to }`;
  - the form `<Model>Store.update(<record>, yield* <Model>Move.<move>(…))`;
  - the defect is raised as an Effect death (the Effect failures group).
- **rule-is-a-pure-function:** `<Model>Policy` and the other groups (the Drizzle model-rules group).
- **comments:**
  - `WORKAROUND(<owner>/<repo>#<n>):` and `WORKAROUND(no issue):` (the rule's example keeps the
    form), listed by `git grep -n "WORKAROUND("`;
  - a ticket goes in the commit's `Refs:` paragraph.
- **decision-read-before-an-exception:** decisions live in `docs/knowledge/decisions.md`, already
  in `.claude/CLAUDE.md`.
- **Stale sides to fix** (no rule):
  - `decisions.md` › Use cases above the modules says a use case "composes the modules' services
    and model rules". The model entry publishes no rule group (`biome.base.json:124`, matrix), so
    a use case can call only services. module-flow-in-its-own-service follows the entry.
  - `use-cases.md:11-12` (A3).

## 5. Where the two derivations disagreed, and what held

1. **Granularity: 31 rules against 10. Held: one requirement per rule, 26 rules.** The top-down
   bundled two to four requirements per trait, and the model, the format
   (`checkDecomposability`, `Trait.ts:77`) and the output schema each ask for one. The bottom-up
   kept two traits on one subject (`minimal-inside-each-unit` and `fold-is-the-owners-call`),
   which state one requirement from two sides; they are merged here.
2. **guard-wrap-names-every-operation.** The bottom-up has a rule; the top-down derives it from
   R1 + R5. **Held: the rule.** The derivation needs a reader to foresee an operation added later,
   and A13 rates the loss as concrete. The code names every member in both wraps:
   - `chat-messager.service.ts:167`, "No spread of `inner`: a command added later fails tsc here";
   - `b1021b196c`, the meter wrap: "a member a library upgrade adds would pass through
     unrecorded".
3. **module-flow-in-its-own-service.** The bottom-up has a rule; the top-down derives it from
   R1 + R7, but in fact it needs R1, R4, R5, R7 and R8. **Held: the rule.** This placement carries
   the record:
   - A3: who sends the event, three files on the wrong side;
   - owner overrides C11 and C7.

   The bottom-up's Purpose "each entry point calls one service per command" is dropped: the
   owner's A2 has the handler call the Controller's `getOne`, then the Messager. Its
   Applicability now states that case.
4. **status-move and port-speaks-the-domain.** The top-down derives both, and says itself that
   each derivation is partial. **Held: rules.**
5. **models-refer-by-id.** The bottom-up has a rule; the top-down derives it from R7 + R3.
   **Held: derived, but from one-owner-per-record + dependencies-point-one-way.** The block's
   "never the other's class" is false in the code:
   - `assistant-reply.model.ts:13` reuses `Message.fields.text`;
   - `chat.model.ts:8` and `message.model.ts:8` hold `Run`.

   What holds is "read-only, one way". The field-schema reuse is one-source-per-fact.
6. **models-published-apart-from-services.** The bottom-up has a rule; the top-down derives it
   from R6 + R7. **Held: a rule, generalized to entry-per-kind-of-reader**, which also yields the
   queues entry. It no longer says "the models' entry loads no service". That would state
   dependencies-point-one-way's "the domain imports no service" a second time. Reason to keep it
   at all: the published-surface ids were rewritten in 6 rounds (matrix, churn 23).
7. **module-grouped-by-subdomain-type.** The bottom-up has a rule; the top-down calls it a project
   fact. **Held: a project fact.** The requirement is the folder layout and the specifier, and the
   specifier is held by configuration (`application/package.json` › `exports`). The only portable
   residue, "modules are classified by type", is the Subject of depend-toward-stability.
8. **files-sit-with-what-changes-with-them.** The bottom-up has a rule; the top-down derives it
   from R1 + R6 plus project facts. **Held: the rule.** R1 and R6 speak of units and imports, not
   folders. Placement had the most churn (modules.md 28 modifications) and a recorded dispute
   (history §3A row 1).
9. **The layer provided at the outer site.** The bottom-up keeps an Effect idiom here; the
   top-down sends it to the Effect group. **Held: the Effect group.** effect-core's basis trait 9
   already says "build it once, in one graph"; the outer-site detail must be added there.
10. **The wrap as a layer variant.** The bottom-up keeps an Effect idiom here; the top-down sends
    it to the Effect group. **Held: the idiom here.** `effect/layers.md` ›
    `layer-variant-is-a-static` says only where a variant is declared and how it is named. The
    mechanism (the same tag, read below and provided again) and the span fix (A13) are this
    group's.
11. **depend-toward-stability.** It is a rule of its own in the bottom-up and a bullet of R7 in
    the top-down. **Held: a rule of its own.** It has its own principle (SDP), its own subject and
    its own exception.
12. **decision-read-before-an-exception.** The bottom-up calls it a project fact or derived; the
    top-down drops it. **Held: dropped.**
13. **Dead code.** The bottom-up says "no production path"; the top-down adds "and no published
    interface offers". **Held: the top-down's.** `b1021b196c` kept three published parts of a
    preset that had no caller; the bottom-up itself listed that case as Not covered.
14. **two-rules-pull-apart's Applicability.** The bottom-up wrote "Open: B1", which is not an
    applicability. **Held: the top-down's scope**: equal scope only, and a stated narrower scope
    is no pull.
15. **Reads across modules.** The bottom-up says "may read directly"; the top-down says "reads
    are open". **Held: "reads open; writes only through what the owner publishes"**, the words of
    decisions › Records open, rules called.
16. **"No transaction spans two modules".** The bottom-up puts it in the ordered flow; the
    top-down in R4, the records. **Held: in ordered-flow-has-one-coordinator**, the rule whose
    subject is a command over two modules. The matrix proposed cutting it here in favour of
    writes-and-sends. But the design-roles bottom-up basis scopes its transaction rule to "one
    module's flow" (`flow-commits-whole-or-writes-nothing`) and states no ban across modules, so
    the A4 requirement could be lost there.
17. **The meter boundary.** The bottom-up puts it in sync-call's Applicability, as an exception;
    the top-down in its Requirement. **Held: the Requirement** ("or must not finish without the
    work"), with the scope against the ordered flow in both rules' Applicabilities.
18. **The forced copy.** Both kept "list the copies and ask". **Held, as a proposal: the code's
    form, a test that compares the copy with its source** (`run-store.service.test.ts:72-79`, one
    site). It turns a question to the owner into a check, which serves the goal. The owner
    confirms or keeps "ask".
19. **Comments.** One rule in the top-down (R9), two in the bottom-up. **Held: two.** A workaround
    has its own subject and its own requirement: the marker and the exit.

## 6. Where the cascade model does not fit

1. **A rule over rules has no layer.** two-rules-pull-apart governs the rule set, not code. The
   model's "narrower wins by text" relies on it for pulls of equal scope. B1 (one tie-break) is
   open with the owner.
2. **A boundary needs text in both rules.** Between sync-call-or-event (general) and
   ordered-flow-has-one-coordinator (narrower), the general rule must say in its own words where it
   does not hold. Otherwise both apply to "place an order, then reserve stock" and ask for
   different code. That brief scope line is close to restating the narrower rule. The same seam
   sits between wrap-or-compose and unit-keeps-one-purpose: the old list's "first yes decides" is
   lost, and survives only as Applicabilities that exclude each other.
3. **Binding project facts have no home in the model.** The lists of kernel-taken-narrowly, the
   queues entry's importers, the test-support specifiers and the dependency order bind a reviewer.
   A map outside the rule set is lost when review does not load it (merged.md root cause 4: `make
   review-rules` lists `.claude/rules/` only). The third layer needs a binding home, scoped by
   `paths:`.
4. **Some principles do nothing without the map.** dependencies-point-one-way,
   files-sit-with-what-changes-with-them and depend-toward-stability need the project's order,
   folder names and classification.
5. **Groups are not disjoint subjects.** Several requirements here are also stated in another
   group's basis, so "two rules never state one requirement" can be checked only after the
   cross-group merge:
   - unit-keeps-one-purpose ≈ design-roles R4 `exactly-one-purpose`;
   - method-applies-its-own-rules' conditional write ≈ design-roles R6 / bottom-up #6, and the
     tests group's `store-holds-what-rival-writers-could-break`;
   - variation-is-a-value ≈ effect-core 7 `variation-is-data-the-caller-writes`. Its Purpose,
     "not by an option on a shared function", reads against the owner's `{ orderBy }`;
   - ordered-flow's transaction clause ≈ design-roles top-down R5.

   Proposed homes: composition and flow placement here, concurrency and send order in
   design-roles.
6. **Applicability doubles as the place for definitions.** Dead code, "a unit owns something" and
   the dependency order sit in Applicability. traits.sh calls that field "circumstances and
   exceptions", and the format has no field for a definition.
7. **Severity has no field.** depend-toward-stability's "a critical finding" (DC-C3) is a rule of
   the review process. Only "kept only with a recorded decision" survives as a code requirement.
8. **The owner's word is situational.** The owner overrode minimal.md four times (history §3C).
   That can only be written as "propose every removal", which keeps a question path that the goal
   ("fewer questions to the owner") pulls against.
9. **The idiom bundles two clauses.** wrap-provides-the-same-tag holds the same-tag mechanism and
   the span. Split, the span clause would be a rule of one sentence on a subject the Effect group
   also covers (spans).
10. **The relevance filter is project-side.** A portable rule carries no `paths:`. Today four
    module files never load on `runtime/`, `packages/` and `apps/queues/`, where they bind
    (matrix).

## 7. Checks of the result

### (1) The paste test, on every rule
For each of the 26 traits: no link, no path, no symbol of this application, no rule named. A
search of section 1 for `@app-template`, `chat`, `Run`, `Messager`, `Aggregator`, `Controller`,
`RowCodec`, `Transaction`, `layerNoDeps`, `facade`, `kernel`, `.util`, `Biome`, `make `, `docs/`,
`](`, `.md` found no hit inside a trait (command in Evidence). Two edge cases:
- **workaround-is-labelled:** its example shows the `WORKAROUND(` form this project also uses. It
  is a generic convention, not an application symbol.
- **wrap-provides-the-same-tag:** it names Effect's API (`Layer.effect`, `Effect.fnUntraced`,
  `.of`), as an idiom may.

### (2) Pairwise: each pair on one subject, its situation, and the answer
Each line names the situation and what both rules ask; "agree" means one code satisfies both.
- **unit-keeps-one-purpose × wrap-or-compose:**
  - an audit every holder needs: a new unit, a wrap. Agree.
  - a validation that is the unit's own purpose, which every holder needs: edit (wrap-or-compose's
    Applicability). Agree.
- **unit-keeps-one-purpose × minimal-inside-each-unit:**
  - a new pure forwarder: not made, unless it owns a seam or a published surface. Agree.
  - an existing pass-through: its removal is proposed. Agree; no rule removes it unasked.
  - a plainer body: an edit inside the unit, which neither forbids. Agree.
- **wrap-or-compose × guard-wrap:**
  - a limit on every operation: a wrap that names each one. Agree.
  - an audit of one operation: a wrap that may forward the rest. Agree.
- **guard-wrap × wrap-provides-the-same-tag:** the idiom's example names `charge` and `refund` and
  spreads nothing. Agree.
- **wrap-or-compose × module-flow:** a limit every command of a module passes: a wrap of the
  module's service, which is still "a service of that module". Agree.
- **variation-is-a-value × minimal:** two existing methods that differ only by a value: one method
  taking it, no proposal (minimal's copies clause). Agree.
- **minimal × one-source-per-fact:**
  - copies that differ by a value: one definition, no proposal. Agree.
  - look-alikes that change for different reasons: keep both, and a merge is proposed. Agree.
- **minimal × module-publishes-a-small-surface:**
  - a new export with no outside reader: not added ("gains a name only when..."). Agree.
  - an existing export whose readers are gone: its removal is proposed. Small-surface is silent on
    removal. Agree.
- **one-source × module-publishes-a-small-surface:** another module's rule: called through a
  published name (a service, since no rule group is published). Agree.
- **one-source × domain-lives-in-modules:** a rule every module needs: one definition, in its
  owning module, called by the others. Agree.
- **one-owner-per-record × aggregate-has-one-writer:** a composed service writes an aggregate's
  child through its owner. One-owner is satisfied and says nothing of who calls; aggregate
  forbids it. One code (only the aggregate's writer calls) satisfies both. Agree.
- **one-owner × method-applies:** a plain write: it goes through the owner, conditioned on the
  state read. Agree.
- **one-owner × business-rule-is-pure:** the owner codes and stores, and holds no rule. Agree.
- **aggregate × module-flow:** a command over an aggregate: the aggregate's writer does the act in
  its transaction; the module's service orders the checks, the act and the sends. Agree.
- **aggregate × method-applies:** each act applies its own rules. Agree.
- **module-flow × ordered-flow:**
  - two modules' writes: the coordinator above calls each module's service. Agree.
  - a check of another module first: inside the module's service, which is no ordered flow.
    Agree.
- **module-flow × sync-call-or-event:** the event after the commit is sent by the module's own
  service, the fact's module. Agree.
- **module-flow × method-applies:** a handler reads the record by its owner, then calls the flow.
  Module-flow: that read is no part of the flow. Method-applies: the method relies on that read
  alone. Agree, on two subjects.
- **module-flow × business-rule-is-pure:** a coordinator never calls a module's rule; the module's
  service reads, calls and writes. Agree. The old "or a use case" is cut.
- **business-rule-is-pure × status-move:** a move is a pure transition, the narrower case stated in
  its own Applicability. Agree.
- **status-move × method-applies:**
  - the transition takes the status read;
  - the write is conditioned on it.

  Two clauses, two rules, no repeat. Agree.
- **business-rule × domain-lives-in-modules:**
  - business-rule says a database constraint is no rule (its scope);
  - domain-lives says what shared infrastructure keeps (its placement).

  Not one requirement. Agree.
- **port-speaks-the-domain × domain-lives-in-modules:** the contract types are the domain's;
  shared infrastructure keeps client-free contracts. Agree.
- **module-publishes-a-small-surface × entry-per-kind-of-reader:** the services' entry gains a
  service only when another module calls it. Agree.
- **entry-per-kind-of-reader × dependencies-point-one-way:** the models' entry exports a service.
  Refused by "the domain imports no service" alone; entry-per-kind no longer repeats it. Agree.
- **files-sit-with × dependencies-point-one-way:** a setting sits beside its service; the domain
  imports none. Agree.
- **dependencies-point-one-way × depend-toward-stability:** a generic module imports a core one.
  Both refuse it unless a recorded decision keeps it. Agree.
- **dependencies-point-one-way × test-support-stays-in-tests:** production imports a double. Both
  refuse it, test-support by its own subject. Agree.
- **sync-call-or-event × ordered-flow:** "place an order, then reserve stock". sync-call's
  Applicability excludes a command whose own writes span both modules, and ordered-flow says one
  coordinator above. Agree after the fix. Without the line in sync-call, they asked for different
  code.
- **sync-call × ordered-flow, the meter:** a paid call's usage is recorded in another module.
  - sync-call: a call ("must not finish without the work");
  - ordered-flow: no such flow (its Applicability).

  Agree.
- **comment-says-why × workaround-is-labelled:** a workaround's upstream issue. The narrower rule
  states that it is no ticket id. Agree.
- **two-rules-pull-apart × every rule:** it applies only to equal scope, so it adds no second
  answer where a rule states a narrower scope.

### (3) Every block has a fate
40 rows in section 2: 32 absorbed, 1 split, 3 derived, 2 project facts, 2 dropped.

### (4) Every worth-A/B requirement survives
- **Worth A:**
  - store-owns-its-records → one-owner-per-record + business-rule-is-pure;
  - aggregator-writes-its-models → aggregate-has-one-writer;
  - rule-called-never-copied → two direct combinations;
  - status-move → status-move-is-a-checked-transition + method-applies-its-own-rules;
  - method-applies-its-own-rules → its rule.
- **Worth B:** every block maps to a rule or a two-rule combination (section 2), with four
  exceptions listed under Not covered.

### Dropped
- **modules › decision-read-before-an-exception:** worth C. `.claude/CLAUDE.md` holds the same
  instruction more widely ("Asked to change a module boundary … read that decision first and state
  what breaks"), and the file's path is a project fact.
- **module-entries › entry-changes-by-addition:** worth C. In one repository, the type check under
  `make check` refuses every reader that a removed export or a changed signature breaks (matrix).
  A deployed message's wire is the design-roles group's (`deployed-name-changes-by-migration`).

### Not covered: A/B parts the basis does not yield
- **module-imports › kernel-taken-narrowly (B):** its two lists of what `runtime` and the data's
  tests may import are project facts that bind. The basis gives only the direction. The data's
  tests half is review-only, so its home must load where it binds.
- **module-entries › queues-entry-reads-them-alone (B), the importer list:** a project fact. The
  entry's existence is derived.
- **minimal › one-definition-per-fact (B), "a layer is provided once per graph, at the outer site
  when readers sit at two depths":** handed to the Effect group. Its trait 9 states "build it
  once, in one graph"; the outer-site half must be added there, or it is lost.
- **Requirements that rest on another group's basis:**
  - module-reactions › reaction-is-an-event (B): "after its commit" rests on design-roles'
    fact-sent-after-its-commit (present in both design-roles bases);
  - domain-rules › rule-is-a-pure-function (B): "pieces tested alone" rests on the tests group.

## Evidence
- Block count: `grep -c '^### '` over the 10 files gives 1+7+6+5+5+5+3+1+3+3 = 39, plus the list
  = 40. This matches the matrix.
- **Wrap form:** `chat-messager.service.ts:131-175`, `sed -n 125,180p`: `Effect.fnUntraced` on
  `ask` and `retry`, the span on `ensureBelowLimits` alone, `:167` "No spread of `inner`".
- **Dead code:** `git show -s b1021b196c`, `Decision:`: "LlmCall.retry, failAsLlmError and
  ensureFinished stay public on the owner's word … against minimal.md › tests-are-no-caller".
- **Pass-throughs:** `git show -s cffb6c59e8`, `Decision:`: "UserChatService forwards … against
  minimal.md › deletion-test read alone: they are chat's published seam … 'deep services'".
- **Model imports:** `git grep` of `.model` imports from `.model` files gives 7 hits; the field
  reuse is at `assistant-reply.model.ts:13`.
- **No module imports its own entry:**
  `git grep -nE "from '@app-template/application/<m>'|from '#<m>(/index)?'"` inside each module,
  tests excluded: 0 hits in chat, usage, user and identity.
- **Forced copy:** `git grep activeRunStatuses`; the test is at
  `run-store.service.test.ts:72-79`.
- **Specifier:** `application/package.json` › `exports` maps `./chat` to `./core/chat/index.ts`,
  among others.
- **Meter:** `decisions.md:1057-1068`. **Use cases:** `decisions.md:135-193`. **Records open:**
  `decisions.md:628-660`.
- **Paste test:** `awk '/^## 1/,/^## 2/'` of this file, piped to `grep -nE` over the terms listed
  in check (1).

## Unverified
- No experiment shows that an implementer and a reviewer given only this basis reach the same
  answer. Only such a run would show the goal is met.
- The meter boundary in sync-call-or-event and ordered-flow-has-one-coordinator (a usage record
  is no ordered flow) is my reading of `decisions.md:1057-1068`. The owner has not stated it.
- The idiom's example was not compiled. Its API matches `chat-messager.service.ts:131-175`.
- I did not run whether traits.sh's `checkDecomposability` accepts the rules that hold a list:
  unit-keeps-one-purpose, minimal-inside-each-unit and wrap-provides-the-same-tag.
