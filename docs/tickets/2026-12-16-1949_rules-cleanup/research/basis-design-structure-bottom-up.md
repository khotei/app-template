# Basis, bottom-up: design-structure group

Researcher, 2026-12-16. Lab `rules-cleanup`, L1. Read-only in the tree. A proposal; the owner decides.

Input: the 10 files of `.claude/rules/design/` (composition, minimal, layering, modules,
module-entries, module-imports, module-reactions, rule-conflicts, domain-rules, comments), read
whole (`cat -n`, 560 lines); `research/matrix-design-structure.md`;
`research/portability-design-structure.md`; the entries of `research/merged.md` that touch the
group (A1, A2, A3, A4, A7, A9, A10, A13, DC-C3, D12, D21, B1); `research/history.md` §3C;
`research/format.md`.

**Blocks today: 40** = 39 `###` blocks (`grep -c '^### '`: 1+7+6+5+5+5+3+1+3+3) plus
composition.md's "Where a change goes" list with its code sample, which binds and the matrix
scored as a unit.

**Result: 31 rules** (29 principles, 2 Effect idioms) for 40 blocks. Of the 40: 31 are absorbed
by a rule (most with project facts stripped), 2 are split across rules, 6 are derived by a
combination (3 of them also leave project facts), 1 is dropped whole, and the rest of the cut is
clauses (A3, A7, comment form). The count falls less than the owner may hope: this group is
mostly distinct structural requirements of worth A or B, and most of the cut is in text (links,
paths, app symbols, restated guards), not in
rules. Where a smaller count would lose an A/B requirement, I kept the rule.

## 1. Bare requirements (step 1)

One sentence each, no example, no app name. `[A]`/`[B]`/`[C]` = matrix worth.

| # | Block | Bare requirement |
|---|---|---|
| 1 | composition › unit-keeps-one-purpose [B] | A unit keeps the one purpose it was made for; new behaviour arrives as new units over it; its interface stays deep. |
| 2 | composition › Where a change goes (list 1–4 + sample) [B] | First yes decides: a fix or the unit's own purpose → edit; every holder behind one interface → wrap; some callers → compose a new unit; an order over one module's models → its role service (aggregate writes → its writer); two modules' writes → a coordinator; another module's check before → the published service calls it. |
| 3 | minimal › less-code-never-fewer-units [B] | Minimal is the plainest body inside each unit and no dead code, never fewer units; no count folds or merges units (A10: "few concepts, flat"). |
| 4 | minimal › deletion-test [B] | A unit earns its place if, removed in thought, its purpose reappears in a caller; one that adds and owns nothing is a pass-through (owner kept pass-throughs twice: propose, do not delete). |
| 5 | minimal › variation-is-a-value [B] | A variation of a method's question is a value it takes (incl. an order or page option, owner L9.1), never a new name; another purpose is a new unit. |
| 6 | minimal › tests-are-no-caller [C] | Code only tests reach is dead. |
| 7 | minimal › what-still-goes [B] | A deletion removes dead code, a pass-through, a copy per variant; never moves added behaviour into the unit below; a named predicate is no copy. |
| 8 | minimal › fold-is-the-owners-call [B] | A fold or merge of units is proposed to the owner with each unit's purpose and where it lives after. |
| 9 | minimal › one-definition-per-fact [B] | One definition per fact, every other place reads or derives it; search before writing a literal; provide a layer once per graph at the outer site; a guard-blocked copy is recorded and asked. |
| 10 | layering › model-imports-only-utils [B] | A model takes another model's id, never its class and rules, save a read-only field; a port may import a model's type. |
| 11 | layering › port-speaks-the-domain [B] | A port's values and errors are the domain's; a client's answer is decoded at the boundary, a missing field failing as a typed domain error. |
| 12 | layering › store-owns-its-records [A] | One owner per model's records that every caller goes through; it holds no rule; it never reaches another model's owner. |
| 13 | layering › composed-service-reaches-records-through-the-store [B] | A service over a record owner reaches those records only through it. |
| 14 | layering › aggregator-writes-its-models [A] | An aggregate of 2+ models that several services write has one writer, each method one act in one transaction; no other unit writes them. |
| 15 | layering › role-service-is-the-last-grouping [B] | A module's flow (order, transaction, sends) sits in one role service over its owners and aggregate writer; nothing above holds the module's rules; it calls no coordinator. |
| 16 | modules › decision-read-before-an-exception [C] | Before arguing an exception, read the boundary's recorded decision. |
| 17 | modules › module-sits-in-its-subdomain-type [B] | A module sits in the group of its subdomain type; its import name hides the type. |
| 18 | modules › layer-folders-by-entry-and-model [B] | Files that change for one reason share a folder: published services apart, the rest by model; tests mirror; settings out of the pure domain. |
| 19 | modules › rules-and-models-stay-in-modules [B] | Business rules and domain models live in modules, never in shared infrastructure, which keeps only DB constraints and tools. |
| 20 | modules › rule-called-never-copied [A] | Another module's rule is called through its published surface, never repeated; its records are written only through that surface; test: would its owner's change force ours? |
| 21 | module-entries › model-entry-exports-by-name [B] | The models' entry exports by name only what an outside reader takes today, from model files only; no wildcard, no rule group. |
| 22 | module-entries › entry-exports-the-services-others-call [B] | The services' entry exports by name only services others call, never the domain, inner services or a barrel; no service exists only to forward. |
| 23 | module-entries › entry-changes-by-addition [C] | An export changes by addition; a removal names its readers. |
| 24 | module-entries › queues-entry-reads-them-alone [B] | The messages' entry is imported only by the wiring. |
| 25 | module-entries › other-layers-take-the-entries-names [B] | Another module takes only names an entry publishes; never a file, rule group, mapper, namespace import. |
| 26 | module-imports › no-cycle-between-modules [B] | No import cycle between modules (type-only included); inside a module two models never hold each other. |
| 27 | module-imports › depend-toward-stability [B] | A module depends only on modules at least as stable (generic ≥ supporting ≥ core); against it only with a recorded decision. |
| 28 | module-imports › no-import-of-a-part-above [B] | A part never imports a part above it in the declared order. |
| 29 | module-imports › test-support-stays-in-tests [B] | Test support never in source; database-backed support never in a unit test. |
| 30 | module-imports › kernel-taken-narrowly [B] | The process root and the data's tests take only the listed shared parts. |
| 31 | module-reactions › reaction-is-an-event [B] | A reaction to another module's fact listens to an event sent after the commit, naming no listener. |
| 32 | module-reactions › ordered-flow-is-a-use-case [B] | An ordered flow of two modules' writes is one synchronous coordinator, never a chain of events; no transaction spans two modules. |
| 33 | module-reactions › sync-call-or-event [B] | Call synchronously when the answer is needed and failure coupling is acceptable; otherwise an event. |
| 34 | rule-conflicts › two-rules-pull-apart [B] | When two rules ask for different code, state what each protects, apply the one whose loss is concrete, leave the code if neither, ask if both. |
| 35 | domain-rules › status-move-is-a-pure-transition [A] | A status move is a pure transition over one table of allowed moves; a refused move is a defect; a user-reachable refusal is a named check before it. |
| 36 | domain-rules › rule-is-a-pure-function [B] | A business rule is a pure function over values passed in, built from one-condition pieces tested alone; services read, call, write. |
| 37 | domain-rules › method-applies-its-own-rules [A] | A method applies its model's rules itself, assuming nothing of its caller; a plain write states the state the row must still be in. |
| 38 | comments › comment-says-why [C] | No comment by default; a comment says why, never what; a doc only what name and types cannot say. |
| 39 | comments › what-a-comment-never-holds [C] | A comment never restates the code or holds history (ticket ids); directives are code. |
| 40 | comments › workaround-is-labelled [C] | A workaround opens with one searchable marker naming the upstream issue and says when it can go. |

## 2. Clusters by what they protect (step 2)

| Cluster (Purpose) | Members |
|---|---|
| P1. A change lands in one place; tested units stay as they were | 1, 2 (items 1–3), 3, 4, 5, 6, 7, 8 |
| P2. A fact has one source, so copies cannot drift | 9, 20 (copy half) |
| P3. A record and its invariant have one writer | 12, 13, 14, 15, 20 (write half), 37 |
| P4. A business rule is testable and lives in the domain | 19, 35, 36 |
| P5. The domain names no client, and models couple by id | 10, 11, 26 (inside a module) |
| P6. A change inside a module reaches only its few published names | 17 (import name), 21, 22, 23, 24, 25 |
| P7. Dependencies run one way, so a part is built and changed without those above it | 26, 27, 28, 29, 30 |
| P8. Cross-module work couples only as tightly as it must | 2 (item 4), 31, 32, 33 |
| P9. Files are found where their reason to change is | 17 (folder), 18 |
| P10. A reader can trust what a comment says | 38, 39, 40 |
| P11. A pull between rules is settled in the open | 16, 34 |

## 3. The basis (traits)

Format: traits.sh fields; neutral examples only; no link, path, app symbol or rule name.
Layer: **principle** unless marked **idiom (Effect)**.

### unit-keeps-one-purpose
- **Subject:** a unit of code: a function, a model's function, a service, a coordinator of a flow.
- **Requirement:** it holds one purpose, one reason to change, and is edited only to fix it or to
  extend that same purpose (one more field of its model, one more filter of its read); any other
  behaviour arrives as a new unit around it or over it.
- **Applicability:** every unit in code. It does not decide how small a body is, nor whether two
  existing units hold one purpose.
- **Purpose:** a fix lands in one place, its tests stay its own, and a new purpose leaves the
  tested unit and its callers as they were.

### wrap-or-compose-by-who-needs-it
- **Subject:** new behaviour that is not the unit's own purpose.
- **Requirement:** behaviour every holder of the unit must get (a guard every write passes, an
  audit, a retry) is a wrap with the same interface, installed where the unit is provided, so no
  caller can reach the unit without it; behaviour only some callers need is a new unit composed
  over the old one and named for what it adds, the other callers keeping the old one.
- **Applicability:** a change that is not a fix or the unit's own purpose. It does not apply to an
  order of calls across several models or modules, which is a flow, not a unit's behaviour.
- **Purpose:** a guard that every caller must pass cannot be forgotten by a caller, and an
  optional capability costs nothing to the callers that do not want it.

### guard-wrap-names-every-operation
- **Subject:** a wrap whose behaviour every operation of the interface must pass (a limit, an
  authorization check).
- **Requirement:** it implements each operation by name, and forwards none by default (no spread
  of the inner implementation), so an operation added later fails to compile until it states its
  guard.
- **Applicability:** wraps that guard all operations. A wrap that adds behaviour to one operation
  (an audit of `delete`) forwards the rest unchanged.
- **Purpose:** a later operation that silently inherits the inner implementation skips the guard,
  which is a security or money hole no test of the old operations shows.

### minimal-inside-each-unit
- **Subject:** what "minimal" or "simpler" measures.
- **Requirement:** the plainest body inside each unit (few concepts, flat) and no dead code, never
  fewer units; a count of lines, callers or names never justifies removing or merging a unit.
  Dead code is code no production path reaches, whatever tests cover it, and goes with its tests.
- **Applicability:** any proposal to simplify. It does not weigh whether a unit should exist,
  which is a question of its purpose, not of its size.
- **Purpose:** a count says nothing of the purpose a unit holds; a fold edits a tested unit for a
  purpose not its own.

### fold-is-the-owners-call
- **Subject:** removing a unit so its callers take the unit below, folding one unit into another,
  or merging two units into one.
- **Requirement:** it is proposed, never made in passing: the proposal names the purpose each unit
  holds, shows whether that purpose would reappear in a caller were the unit removed, and says
  where each purpose lives after; the owner decides.
- **Applicability:** a unit that exists. Dead code and a repeated literal or formula are no fold
  and go without asking. A unit that owns something its callers pass through (a record, a seam for
  a test or a host) is never a pass-through.
- **Purpose:** whether two units hold one purpose is a judgement; a unit removed for brevity takes
  a purpose with it that the next change has to rebuild.

### variation-is-a-value
- **Subject:** a unit's interface when a caller asks for something new.
- **Requirement:** a variation of a question a method already answers is a value it takes (a
  filter field, an ordering, a page), never a new method name; a different question is a unit of
  its own, never a flag that switches one method between purposes.
- **Applicability:** a method that already answers the question's kind. It does not apply to a
  new purpose, which is a new unit.
- **Purpose:** the interface stays deep: few methods to learn, one question each.

```diff
- findOrdersByCustomerSortedByDate(customerId)     // a variation as a name
+ findOrders({ customerId }, { orderBy: 'date' })
```

### one-source-per-fact
- **Subject:** a value, a formula, a rule or a wiring that another place already defines (a name,
  a URL's form, a route, a limit, a business rule).
- **Requirement:** one definition that every other place reads or derives; search for it before
  writing a literal or formula; where a boundary forbids reading the source, list the copies and
  ask before keeping one.
- **Applicability:** a copy is a place that must change when the source changes. Two definitions
  that only look alike, each changed for its own reason (two modules' similar limits), are two
  facts. A variant built per host from different inputs is no copy.
- **Purpose:** each copy is one more place to keep in step, and copies drift.

### one-owner-per-record
- **Subject:** a kind of stored record and the units that read or write it.
- **Requirement:** one unit owns each kind of record (its reads, writes and row coding), and every
  write goes through it; a unit composed over it reaches those records only through it.
- **Applicability:** inside the module that holds the records, reads go through the owner too.
  Another module may read the records directly, but writes them only through what the owning
  module publishes. An aggregate's records narrow the writers further.
- **Purpose:** each record has one writer, so a change of its shape or of a guard on it lands in
  one unit, and no write skips the owner's checks.

### aggregate-has-one-writer
- **Subject:** an aggregate of two or more kinds of record that more than one service writes.
- **Requirement:** one unit over the records' owners writes every record under the root; each of
  its methods is one act of the aggregate that applies its rules and commits in one transaction,
  and no other unit writes those records; readers still read through each record's owner.
- **Applicability:** aggregates of two or more kinds of record with several writing services. A
  write of the root alone stays its owner's; a single-record model needs no such unit.
- **Purpose:** every write to the aggregate is listed in one place, so its invariant holds
  whichever command writes it.

### module-flow-in-one-service
- **Subject:** the flow of one module's command: its order of calls over its own models, its
  transaction, the messages it sends.
- **Requirement:** it sits in one service of the module named for its role, composed over the
  record owners and the aggregate writer; nothing above it (a request handler, a cross-module
  coordinator) holds the module's rules, transaction or sends, and it calls no coordinator.
- **Applicability:** a flow inside one module, including the event it sends after its commit. A
  flow whose writes span two modules is a coordinator's.
- **Purpose:** each entry point calls one service per command, and the module's rules and sends
  cannot be bypassed by a caller that orders the calls itself.

### method-applies-its-own-rules
- **Subject:** a service method and the rules of the model it acts on.
- **Requirement:** it applies them itself and never relies on another call having run first; a
  plain write assumes nothing of its caller, which passes the state the row must still be in as a
  condition of the write.
- **Applicability:** every method that changes or decides on a model's state.
- **Purpose:** a method stays right whoever calls it, in whatever order.

```diff
- orders.update(order, { status: 'paid' })                        // trusts the caller checked
+ orders.update(order, { status: 'paid' }, { where: { status: 'pending' } })
```

### business-rule-is-pure
- **Subject:** a business rule: a check that refuses a write, a choice between outcomes, a cost.
- **Requirement:** a pure function over values passed in (the time, ids), combined from small
  pieces of one condition each; the service that composes the record owner reads, calls it and
  writes; the record owner holds no rule. Each piece is tested alone, a combination only for what
  it adds.
- **Applicability:** rules of the domain. A database constraint is no business rule and stays in
  the schema.
- **Purpose:** a pure piece is tested with plain values and no wiring, and a new rule combines
  tested pieces.

### status-move-is-a-guarded-transition
- **Subject:** a change of a record's status.
- **Requirement:** a pure transition checked against one table of allowed moves, applied to the
  status the record was read in; a move the table refuses is a defect (a crash, not an expected
  error), and a refusal a user can reach is a check of its own before the move, failing with an
  error named for the state that refuses (`OrderShippedError`).
- **Applicability:** status fields with a closed set of moves. Other rules are plain pure rules.
- **Purpose:** callers move a record they just read or moved, so a refused move means a bug, and
  a user's refusal gets a typed answer instead of a crash.

### domain-lives-in-modules
- **Subject:** a business rule, a status move, a choice between outcomes or a domain model.
- **Requirement:** it lives in the module whose domain it is, even when every module needs it;
  shared infrastructure keeps only what the database enforces (a column, a check, an index), its
  own errors and client-free contracts a module implements.
- **Applicability:** code shared by several modules. Tools and technical errors stay shared.
- **Purpose:** the shared layer is tools and data, the vocabulary is the domain's, and a module
  changes its rules without touching every other module.

### port-speaks-the-domain
- **Subject:** the values and errors of a port, or of a service over an external client that has
  no port.
- **Requirement:** the domain's words, never the client's types or errors; the client's answer is
  decoded through the module's own schema, so a field it leaves out fails as the service's typed
  error.
- **Applicability:** every boundary to an external client or system.
- **Purpose:** the domain names no client, so another implementation fits the same port, and a
  changed upstream answer fails at the boundary, not deep inside.

### models-refer-by-id
- **Subject:** a reference from one model to another, in one module or across modules.
- **Requirement:** by the other's id, or as a read-only field holding what is read with it, never
  through the other's class and rules, and never both ways; a port may name another model's type
  only.
- **Applicability:** model definitions. A service may call another model's rules through its
  owner.
- **Purpose:** a model loads without another's rules, and two models never form a cycle that
  forces them to change together.

### module-publishes-a-small-surface
- **Subject:** what one module, an app or a script takes of another module.
- **Requirement:** only the names the module's entry points export by name, and each entry
  exports only what an outside reader takes today; never a file inside the module, a rule group,
  a mapper, a wildcard re-export or a namespace import.
- **Applicability:** every import across a module's boundary, tests included (through the
  module's test entry). Inside a module, files import each other freely within the dependency
  order.
- **Purpose:** a change inside a module reaches only the readers of the few names its entries
  list.

```diff
- export * from './services'                       // publishes the inner services too
+ export { ChargeCapture } from './services/charge-capture'
```

### models-published-apart-from-services
- **Subject:** a module's entry points.
- **Requirement:** the models' entry exports only model-side names (ids, models, errors, wire
  shapes) and loads no service and no data access; the services' entry exports the services
  others call, whatever their role, and none of the models' names; an entry read by build-time
  wiring (message declarations) loads neither.
- **Applicability:** modules with services. A module of models only has one entry.
- **Purpose:** a reader of a model, or a static graph of messages, loads the domain's files alone,
  no service and no database layer, and couples to the published language only.

### module-grouped-by-subdomain-type
- **Subject:** where a module sits, and a module whose subdomain type changes.
- **Requirement:** it sits in the group of its subdomain type (core, supporting, generic); the
  name other code imports it by names no type.
- **Applicability:** a codebase that classifies modules by subdomain type.
- **Purpose:** the place says how much the business invests and how much modelling the module
  gets, and a change of type moves files without changing its importers.

### files-sit-with-what-changes-with-them
- **Subject:** the folder of a file inside a module, and of its test.
- **Requirement:** the files of one model sit in one folder named for it; what the module
  publishes sits apart from what it keeps inside; a service and its setting sit together; a test
  mirrors the folder of the file it tests.
- **Applicability:** files inside a module. The folder names are the project's.
- **Purpose:** what the module publishes is listed in one place, a model's files are found by its
  name, and what changes for one reason changes in one folder.

### dependencies-point-one-way
- **Subject:** an import between parts of the codebase (layers, shared parts, modules' folders).
- **Requirement:** a part imports only parts below it in the declared order, never one above;
  domain code imports no service, setting or data access.
- **Applicability:** every import. The order itself (which part sits above which) is the
  project's map; between modules the order is set by stability.
- **Purpose:** dependencies run one way, so a part is read, built and tested without those above
  it.

### no-cycle-between-modules
- **Subject:** two modules that import each other, by value or by type only.
- **Requirement:** none: the shared id or error moves to the module that owns it, published by
  its models' entry, or the flow moves to a coordinator above both.
- **Applicability:** module-to-module imports, type-only imports included, which a value-cycle
  checker misses.
- **Purpose:** two modules in a cycle are one module in two folders: each change of one may force
  the other.

### depend-toward-stability
- **Subject:** an import from one module to another.
- **Requirement:** a module depends only on modules of a subdomain type at least as stable as its
  own (generic most stable, then supporting, then core); an edge against it stays only with a
  recorded decision that names why.
- **Applicability:** module-to-module edges in a codebase that classifies modules by subdomain
  type.
- **Purpose:** a change in a volatile module stays out of the stable ones (the Stable
  Dependencies Principle; core domains change most).

### test-support-stays-in-tests
- **Subject:** an import of test support (fakes, fixtures, helpers).
- **Requirement:** never from production code; support that needs a database or another external
  system never from a unit test.
- **Applicability:** every import of test support.
- **Purpose:** production runs without its tests' doubles, and a unit test reaches no database or
  bucket.

### sync-call-or-event
- **Subject:** how a module reaches another module's work.
- **Requirement:** a synchronous call of a service the other module publishes when the caller
  needs the answer in its own flow and may fail with the callee (an order waits on its payment's
  answer); otherwise an event the other module listens to, sent by the fact's module after its
  commit and naming no listener.
- **Applicability:** cross-module work. A call whose answer the caller ignores stays a call when
  the caller must not finish without the callee's work (a billed request's usage record).
- **Purpose:** a call ties the caller to the callee's latency and failures, which only a flow that
  needs the answer should pay; an event lets a second module listen without a change to the
  sender.

### ordered-flow-has-one-coordinator
- **Subject:** a flow that orders writes of two or more modules.
- **Requirement:** one coordinator above the modules runs it synchronously, never a chain of
  events; each module's call commits in its own transaction, and no transaction spans two
  modules.
- **Applicability:** writes of two modules in an order. A check another module answers before one
  module's own flow is no such flow: the module's service calls it, then runs its flow.
- **Purpose:** one path from the request to the last write, debuggable without following events,
  and no module's commit waits on another's.

### comment-says-why
- **Subject:** a comment or a doc in code.
- **Requirement:** none by default; a doc only for what a caller cannot get from the name and the
  types; a comment says why, never what: a decision and its rejected alternative, a gotcha
  surprising from a distance, an invariant a type cannot express, a usage constraint. It never
  restates the code or holds the change's history (a ticket id, a step).
- **Applicability:** all comments and docs. Lint directives and compiler pragmas are code and
  stay.
- **Purpose:** a comment that restates code goes stale with it, and a stale comment is acted on
  with full confidence.

```diff
- // loop over the lines and add up the totals
+ // the queue may deliver a message twice, so this write must stay idempotent
```

### workaround-is-labelled
- **Subject:** a comment on code that works around a defect or limit of a tool, not a choice of
  ours, in code, a build file or a script.
- **Requirement:** it opens with one fixed searchable marker naming the upstream issue (or that
  none exists), as `WORKAROUND(owner/repo#123):`, and says what it works around and when it can
  go.
- **Applicability:** workarounds of tools only. An upstream reference there is no ticket id.
- **Purpose:** every workaround is found by one search and removed at the release that fixes it.

### two-rules-pull-apart
- **Subject:** a choice two rule lines settle differently.
- **Requirement:** never pick silently: say what each protects and what goes wrong here if it
  loses; apply the one whose loss does concrete harm; when neither does, leave the code; when
  both do, give both options with their cost and ask. Record the trade-off where the change is
  recorded. The owner's word is no rule line: it stands, and the line it changes is named with
  its cost.
- **Applicability:** a choice between rule lines that both apply. Open: B1 (owner) decides
  whether this is the only tie-break.
- **Purpose:** a silent pick hides the trade-off from the reader who has to live with it.

### wrap-is-a-layer-variant — idiom (Effect)
- **Subject:** a wrap of an Effect service.
- **Requirement:** a static layer beside the service's own, built with `Layer.effect` on the same
  tag, that reads the inner implementation below and provides the tag again; an added method is
  `Effect.fnUntraced` with a span on the added step only.
- **Applicability:** Effect services. Whether it forwards the other methods depends on whether the
  wrap guards every operation.
- **Purpose:** every holder of the wrapped layer gets the behaviour, the inner `make` stays
  unedited, and traces show the added step once.

### layer-provided-at-the-outer-site — idiom (Effect)
- **Subject:** where an Effect layer is provided.
- **Requirement:** once per graph; when its readers sit at two depths, the outer site provides it
  and the inner reader's provide nests inside that site.
- **Applicability:** Effect layer graphs. A per-host variant built from different inputs is
  another layer.
- **Purpose:** a layer listed twice still builds once, but the reader cannot tell which site
  serves whom.

## 4. Mapping: every block of today

| Block of today | Fate | By which rule(s) |
|---|---|---|
| composition › unit-keeps-one-purpose | absorbed | unit-keeps-one-purpose |
| composition › Where a change goes, item 1 (edit) | absorbed | unit-keeps-one-purpose |
| composition › item 2 (wrap) | absorbed | wrap-or-compose-by-who-needs-it; guard-wrap-names-every-operation (A13) |
| composition › item 3 (compose) | absorbed | wrap-or-compose-by-who-needs-it; naming of the composed unit → naming group (project fact) |
| composition › item 4 (placements) | split, derived | module-flow-in-one-service; aggregate-has-one-writer; ordered-flow-has-one-coordinator; sync-call-or-event. Clause "event after one service's call → use case" dropped (A3) |
| composition › code sample | idiom | wrap-is-a-layer-variant (A13: no shared span, untraced method) |
| minimal › less-code-never-fewer-units | absorbed | minimal-inside-each-unit (A10 wording) |
| minimal › deletion-test | absorbed | fold-is-the-owners-call (test as proposal content; owner kept pass-throughs twice) |
| minimal › variation-is-a-value | absorbed | variation-is-a-value (ordering/page option per owner L9.1) |
| minimal › tests-are-no-caller | absorbed | minimal-inside-each-unit (dead-code definition) |
| minimal › what-still-goes | derived | fold-is-the-owners-call + variation-is-a-value + one-source-per-fact |
| minimal › fold-is-the-owners-call | absorbed | fold-is-the-owners-call |
| minimal › one-definition-per-fact | absorbed + idiom | one-source-per-fact; layer clause → layer-provided-at-the-outer-site |
| layering › model-imports-only-utils | absorbed + fact | models-refer-by-id; `.util` leaf → project fact |
| layering › port-speaks-the-domain | absorbed | port-speaks-the-domain |
| layering › store-owns-its-records | absorbed + fact | one-owner-per-record; "holds no rule" → business-rule-is-pure; what it sees → project fact |
| layering › composed-service-reaches-records-through-the-store | absorbed | one-owner-per-record |
| layering › aggregator-writes-its-models | absorbed | aggregate-has-one-writer |
| layering › role-service-is-the-last-grouping | absorbed + fact | module-flow-in-one-service; process wiring → project fact; use-case event clause dropped (A3) |
| modules › decision-read-before-an-exception | project fact / derived | two-rules-pull-apart (say what the boundary protects) + where decisions live (project) |
| modules › module-sits-in-its-subdomain-type | absorbed + fact | module-grouped-by-subdomain-type; folder names → project fact |
| modules › layer-folders-by-entry-and-model | absorbed + fact | files-sit-with-what-changes-with-them; folder map, tie-break → project fact |
| modules › rules-and-models-stay-in-modules | absorbed | domain-lives-in-modules |
| modules › rule-called-never-copied | derived | one-source-per-fact + one-owner-per-record (+ module-publishes-a-small-surface) |
| module-entries › model-entry-exports-by-name | absorbed | module-publishes-a-small-surface; models-published-apart-from-services |
| module-entries › entry-exports-the-services-others-call | absorbed + fact | models-published-apart-from-services; "no forwarding service" = fold-is-the-owners-call; store export (A9) → project fact |
| module-entries › entry-changes-by-addition | dropped | worth C; a one-repo type check refuses every broken reader |
| module-entries › queues-entry-reads-them-alone | project fact / derived | models-published-apart-from-services + module-publishes-a-small-surface |
| module-entries › other-layers-take-the-entries-names | absorbed | module-publishes-a-small-surface |
| module-imports › no-cycle-between-modules | split | no-cycle-between-modules (modules); models-refer-by-id (inside a module) |
| module-imports › depend-toward-stability | absorbed | depend-toward-stability (DC-C3: align decisions.md wording) |
| module-imports › no-import-of-a-part-above | absorbed + fact | dependencies-point-one-way; the order and its exceptions → project fact |
| module-imports › test-support-stays-in-tests | absorbed | test-support-stays-in-tests |
| module-imports › kernel-taken-narrowly | project fact / derived | dependencies-point-one-way + module-publishes-a-small-surface |
| module-reactions › reaction-is-an-event | derived | sync-call-or-event + dependencies-point-one-way (the sender imports no listener) |
| module-reactions › ordered-flow-is-a-use-case | absorbed | ordered-flow-has-one-coordinator |
| module-reactions › sync-call-or-event | absorbed | sync-call-or-event |
| rule-conflicts › two-rules-pull-apart | absorbed, open | two-rules-pull-apart; question-4 sentence dropped (A7/B1) |
| domain-rules › status-move-is-a-pure-transition | absorbed | status-move-is-a-guarded-transition |
| domain-rules › rule-is-a-pure-function | absorbed | business-rule-is-pure |
| domain-rules › method-applies-its-own-rules | absorbed | method-applies-its-own-rules |
| comments › comment-says-why | absorbed; form dropped | comment-says-why |
| comments › what-a-comment-never-holds | absorbed | comment-says-why |
| comments › workaround-is-labelled | absorbed | workaround-is-labelled |

## 5. Derived by combination

- what-still-goes = fold-is-the-owners-call + variation-is-a-value: a copy per variant becomes one
  unit taking the varying value, proposed.
- what-still-goes "never move added behaviour below" = unit-keeps-one-purpose + fold-is-the-owners-call.
- rule-called-never-copied = one-source-per-fact + one-owner-per-record.
- reaction-is-an-event = sync-call-or-event + dependencies-point-one-way.
- kernel-taken-narrowly = dependencies-point-one-way + module-publishes-a-small-surface.
- queues-entry-reads-them-alone = models-published-apart-from-services + module-publishes-a-small-surface.
- Where a change goes, item 4 = module-flow-in-one-service + aggregate-has-one-writer (+ coordinator, sync call).
- store "never another model's store" = one-owner-per-record + unit-keeps-one-purpose.
- setting out of the pure domain = dependencies-point-one-way + files-sit-with-what-changes-with-them.
- decision-read-before-an-exception = two-rules-pull-apart + the project's map of decisions.

## 6. Project facts (leave the rule set, go to the project's map)

- composition item 3: names `<Model><Aspect><Role>`, `ensure<Combined>`; sample/A13: `layer<Variant>`,
  `layerWith<Variant>[NoDeps]`, `layerNoDeps`.
- store-owns-its-records: rows coded through `RowCodec`; the store sees repositories, ports, clock,
  `SecureRandom`, `Digest`, `Transaction`; a `Controller` reads its aggregate's stores; role list
  (Aggregator, Messager, Limiter, Meter); folders `queues/`, `adapters/`.
- role-service-is-the-last-grouping: the api provides `<Message>Queue` classes, the workers the `.llm`
  file, each admitted by a Biome override of its own file.
- module-sits-in-its-subdomain-type: folders `application/core|supporting|generic/`; specifier
  `@app-template/application/<module>`.
- layer-folders-by-entry-and-model: `services/facade/`, `services/<model>/`, `domain/<model>/`,
  `domain/index.ts`, `__tests__/` mirror; longest-model-name tie-break; settings as
  `Context.Service` + `layerFromConfig` or `Context.Reference`.
- rules-and-models-stay-in-modules: a kernel part's `.model` holds its usage meter contract.
- model-imports-only-utils: the leaf is the `.util` file.
- model-entry-exports-by-name: path `<module>/domain/index.ts`, `.model`/`-state`/`.util` suffixes,
  Biome holds the path.
- entry-exports-the-services-others-call: `<module>/index.ts`, `services/facade/`, "its assistant";
  a supporting or generic module may publish its record owner when that is all others call (A9).
- queues-entry-reads-them-alone: `<module>/queues/index.ts`, `@app-template/queues`, `apps/queues`,
  the Alchemy stack's static graph.
- no-import-of-a-part-above: the kernel's order, the data's e2e exception, `queues/` and `adapters/`
  never importing use cases.
- kernel-taken-narrowly: what `runtime` and the data's tests may take.
- no-cycle-between-modules: Biome's `noImportCycles` misses type-only cycles (a tool fact).
- depend-toward-stability: `make check` passes such an edge; decisions live in `decisions.md`.
- status-move: `<Model>Move` static, `<Model>StatusInvalidError { id, from, to }` naming,
  `<Model>Store.update(..., yield* <Model>Move.x(...))`.
- test-support-stays-in-tests: `<folder>/testing`, `#testing/<part>/…`, `<folder>/testing/e2e`.
- comments: `git grep -n "WORKAROUND("`; the commit's `Refs:` paragraph.
- decision-read-before-an-exception: decisions live in `docs/knowledge/decisions.md`.

## 7. Dropped

- entry-changes-by-addition: worth C; in one repository the type check under `make check` refuses
  every reader a removed export or changed signature breaks (matrix).
- composition item 4's "the event a module's fact raises after one service's call → a use case":
  resolved by A3 (owner's L1.71 Shape row); the sends sit in the module's service.
- rule-conflicts' question-4 sentence ("a step leaves the flow only when two places use it"): A7
  settles it toward naming-group question 4; if B1 makes this the one tie-break, it goes whole.
- comment-says-why form clause (`/** */`, `/* */`, `//`) and the test-support role prefix: taste;
  the code is split 20:7 and 13:35 (sweep 83, 103), so the rule cannot be read off the code either
  way; the why-not-what core stays.

## 8. Not covered, and where the model does not fit

Not covered (A/B blocks the basis does not fully yield):
- tests-are-no-caller (C): owner L1.51 kept three public names only tests reached; the basis
  defines dead code by production paths and cannot say why those three stayed. Boundary unknown.
- sync-call-or-event's ignored-answer case: I wrote it from the matrix's reading of decisions.md
  (usage meter); the exact reason it stays a call is my inference.
- "no transaction spans two modules" is also stated by the writes-and-sends group: across groups
  two rules may state one requirement until that group's basis is merged with this one.

Model fails:
1. The "Where a change goes" list is an ordered procedure (first yes decides). As separate traits
   the order is lost; it holds only while each rule's Applicability excludes the others' scopes. A
   fix that also every holder needs (a guard) is the seam where implementer and reviewer can
   still split.
2. Principles about placement and direction (dependencies-point-one-way,
   files-sit-with-what-changes-with-them, models-published-apart-from-services) are inert without
   the project's map (the order, the folder names). The model puts the map outside the rule set,
   but nothing loads the map where the rule binds (root cause 4 in merged.md).
3. two-rules-pull-apart is a rule about rules, not about code; with "narrower wins by text" it
   overlaps the cascade itself, and B1 (one tie-break) is open with the owner.
4. Idiom versus principle overlaps the effect group: wrap-is-a-layer-variant and
   layer-provided-at-the-outer-site may also be derived by the effect-core basis.
5. Severity has no field: depend-toward-stability's "kept only with a recorded decision" is a
   review-process requirement, not a trait of code.
6. "Narrower wins by text" needs the general rule to state its own stop: one-owner-per-record
   carries the cross-module read in its own Applicability (records open, writes through the
   owner), which is a scope, not an exception by name, but it sits close to the line the model
   draws.
