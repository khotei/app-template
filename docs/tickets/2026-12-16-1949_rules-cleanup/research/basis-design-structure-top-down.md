# Basis, top-down: design-structure group

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Read-only. Proposal, the owner decides.

Scope: the 39 `###` blocks of `.claude/rules/design/{composition,minimal,layering,modules,module-entries,module-imports,module-reactions,rule-conflicts,domain-rules,comments}.md`,
plus composition.md's unheaded "Where a change goes" list and example, which binds (the matrix counts it): 40 units.

Method: I wrote the basis first, from what the code does consistently (code-chat, code-kernel-data,
code-generic-supporting, code-processes) and from the blocks' Purposes. Only then did I test each
block against it. Resolutions from merged.md that I follow: A3 (the module's own service sends the
event after its commit), A9 (dissolves: see R6), A10 ("plainest body"), A13 (a wrap that guards
every command names each method), A7 and B1 (the Q4 sentence leaves the meta rule), and DC-C3
("critical, kept only with a decision"). **B1 (one tie-break) stays open for the owner**; R10
carries the recommended side.

Result: **10 rules** (all `principle`), instead of 40 units. 21 units are absorbed by one rule,
15 come from a combination of two, 2 are project facts that keep a principle residue, and 2 are
dropped. The count is above the 5–9 aim because two of the rules cannot come from any structural
rule: comments (R9), and the meta tie-break (R10).

---

## 1. The basis

### R1 one-purpose-per-unit
- **Layer:** principle.
- **Subject:** a unit of code (a function, a model's method, a service, a module) and a change to
  what it does.
- **Requirement:** a unit keeps the one purpose it was made for. A fix, or its own purpose
  extended (one more field of its model, one more filter field of its read), edits the unit. A
  variation of a question the unit already answers is a value it takes (a filter field, an
  option), never a new method name. A new purpose is a new unit:
  - a **wrap** with the same interface, when every caller must get it (an audit, a guard that
    every write passes);
  - a **composed** unit named for what it adds, when only some callers need it;
  - a unit **named for its role**, when the purpose is an order of calls over several units.
- **Applicability:** this holds for code a team owns and extends. It does not hold for generated
  code or a one-off script. A wrap's body holds only what it adds.
- **Purpose:** a fix lands in one place. When behaviour grows, the tested units and their callers
  stay as they were. Each interface stays small: few methods, one question each.

### R2 minimal-inside-the-unit
- **Layer:** principle.
- **Subject:** what "minimal" asks of code, and the removal of code.
- **Requirement:** minimal is judged inside each unit: the plainest body (few concepts, flat),
  and no dead code.
  - Code that no production path reaches and no published interface offers is deleted, with its
    test doubles and its tests.
  - Every other removal is never made in passing: a unit folded into its caller or into the unit
    below, two units merged, a pass-through dropped, a published name that has no caller yet.
    Such a removal is proposed, naming the purpose each unit holds and where that purpose lives
    afterwards.
  - A count of lines, callers or names is never the reason for a removal.
- **Applicability:**
  - Copies of one definition that differ only in a value are not two units. They become one unit
    over that value without a proposal.
  - A unit is no pass-through, however short or rarely called, when its purpose would reappear in
    a caller if it were deleted, or when it owns something its callers go through (a set of
    records, a seam between parts).
- **Purpose:** a count says nothing of the purpose a unit holds, and a fold edits a tested unit for
  a purpose that is not its own. Whether two units hold one purpose is a judgement, which the
  person who owns the design settles.

### R3 one-definition-per-fact
- **Layer:** principle.
- **Subject:** a value, a formula, a business rule or a wiring that more than one place needs (a
  limit, a URL's form, a route's pattern, a list of statuses).
- **Requirement:** it has one definition, and every other place reads it, derives from it or calls
  it. Before writing a literal or a formula, search for an existing definition. A rule that
  another module owns is called through what that module publishes, never repeated.
- **Applicability:** two pieces that look alike but would change for different reasons are two
  facts, each kept by its owner. The test: if the owner changes one, must the other change too?
  Only "yes" makes them one fact.
- **Purpose:** each copy is one more place to keep in step, and copies drift. A rule kept in one
  place changes in one place.

### R4 one-owner-per-record-set
- **Layer:** principle.
- **Subject:** reads and writes of stored records.
- **Requirement:**
  - Inside a module, a model's records are read and written only through one owning unit, its
    store.
  - Records that one invariant ties together (an aggregate of several models) are written only by
    one unit for that aggregate, with all its writes in one transaction.
  - Another module's records are written only through what that module publishes.
  - Every write is conditional on the state it was decided from, which the caller passes (for
    example, the status it read). So a write assumes nothing about who called it.
- **Applicability:**
  - Reads across modules are open: a module may read any records, and it writes only its own.
  - A write of the aggregate's root alone stays with the root's store.
  - A transaction never spans two modules.
- **Purpose:** each record has one owner that every caller goes through, so a change to how it is
  stored lands in one unit. An aggregate's invariant holds whichever command writes it. A
  concurrent change between the read and the write fails instead of being overwritten.

### R5 rule-is-a-pure-function-beside-its-model
- **Layer:** principle.
- **Subject:** a business rule: a check that refuses an action, a status transition, or a choice
  between outcomes.
- **Requirement:**
  - It is a pure function of the values passed in (time and ids included), built from small
    pieces of one condition or one step each.
  - It is kept beside its model in the module that owns the model, even when other modules need
    it.
  - The unit that makes the write a rule governs calls the rule itself on every path, never
    relying on a caller having checked.
  - A unit that only stores records holds no rule, and neither does shared infrastructure.
- **Applicability:** this holds for the domain's decisions. It does not hold for the database's
  own guarantees (a column type, a check constraint, a unique index), which the storage schema
  keeps as a second line of defence. It does not hold for formatting or wiring.
- **Purpose:** a pure piece is tested with plain values and no setup, and a new rule combines
  tested pieces. A method stays right whoever calls it, in whatever order.

### R6 module-reached-through-its-entries
- **Layer:** principle.
- **Subject:** what code outside a module takes of it, and what a module's entries export.
- **Requirement:** outside code takes only the names that a module's entries export. It never
  takes a file behind them, a namespace import of an entry, or an internal helper. Each entry
  exports by name, never with a wildcard, and only what an outside reader takes today: the
  services others call and the types their methods take, ids, models, errors and messages.
- **Applicability:** inside a module, code imports the file that defines a name, never its own
  module's entry.
- **Purpose:** a change inside a module reaches only the readers of the few names its entries
  list. A reader couples to the module's published language, not to its inner shape.

### R7 dependencies-point-toward-stability
- **Layer:** principle.
- **Subject:** an import from one part of the code to another: between modules, between layers,
  and between source and tests.
- **Requirement:**
  - A part imports only what it runs on, and only from a part that is at least as stable as
    itself and no higher in the layering.
  - Between modules: a core module (the most volatile) may depend on supporting and generic ones,
    and a supporting module on generic ones, never the reverse.
  - Within a module: the domain (its models and rules) imports no service, storage, client or
    configuration.
  - The parts that assemble the others sit above everything: use cases, processes, wiring and
    test support. Nothing below them imports them.
  - There is no cycle, type-only imports included.
  - An edge against this direction is kept only with a recorded decision that names why.
- **Applicability:** this holds for static imports. Where a tool already refuses an edge, the rule
  still covers what the tool cannot see, such as a cycle through type-only imports.
- **Purpose:** dependencies run one way, so a part is read, built and tested without the parts
  above it. A change in a volatile part stays out of the stable ones (the Stable Dependencies
  Principle).

### R8 call-when-the-answer-is-needed
- **Layer:** principle.
- **Subject:** how one module reaches another module's work.
- **Requirement:**
  - Use a synchronous call of a service the other module publishes when the caller's flow needs
    the answer, or must not complete without the other module's work. The caller then accepts the
    other module's latency and failure as its own (an order waits on its payment's answer).
  - Otherwise, the module that owns the fact sends an event after its own commit, naming no
    listener, and the other module reacts to that event.
- **Applicability:** an event never orders a flow whose next step needs the result of the step
  before it.
- **Purpose:** a call ties the caller to the callee's latency and failures, a cost that only a
  flow needing the answer should pay. An event lets a second module listen without a change to
  the sender, and the sender's flow does not wait.

### R9 comment-says-only-why
- **Layer:** principle.
- **Subject:** a comment or a doc comment in code, a build file or a script.
- **Requirement:** a comment holds only what a reader cannot get from the names, the types or the
  history:
  - why: a decision and the alternative it rejected, a coupling that is surprising from a
    distance, an invariant the type cannot express, a usage constraint;
  - on a workaround of a tool's defect or limit: the upstream issue (or a statement that there is
    none) and when the workaround can go, behind one searchable marker.

  It never restates the code, a type or a name. It never marks steps, and never carries a ticket
  id or history.
- **Applicability:** linter and compiler directives are code, not comments. A comment that a
  change makes wrong was restating code: delete it.
- **Purpose:** a stale comment is acted on with full confidence. A "why" does not go stale with
  the code it explains. Each workaround is found by one search and removed when its fix ships.

### R10 two-rules-pull-apart (meta; B1 open)
- **Layer:** principle (over the rule set, not over code: see Model fails, 1).
- **Subject:** a choice that two rules settle differently.
- **Requirement:**
  - List each rule that applies, and never pick silently. Say what each rule protects and what
    goes wrong here if it loses.
  - Apply the rule whose loss does concrete harm. When neither loss does, leave the code as it
    is. When both do, give both options with their cost and ask.
  - Record the trade-off where the change is recorded.
  - An explicit instruction of the person who owns the design stands, and the rule it bends is
    named with its cost.
- **Applicability:** for pulls between rules of equal scope. A rule that states its own narrower
  scope is no pull: it holds inside that scope.
- **Purpose:** a silent pick hides the trade-off from the reader who has to live with it. Two
  agents that weigh the same losses settle the same way.

Paste test: no rule has a link, a path, a symbol of this application, or another rule's name. The
examples are neutral (`Order`, payment, audit). Each Applicability says where its rule stops. No
two rules state one requirement:
- "a store holds no rule" is only in R5;
- "a transaction never spans two modules" is only in R4;
- "never fewer units by a count" is only in R2;
- "test support is above source" is only in R7.

---

## 2. Mapping: every unit of today

Fates: **absorbed** (one rule states it), **combination** (two rules yield it), **project fact**
(the requirement is this application's layout, with a principle residue), **dropped**.

| block of today | fate | by which rule(s), and what the combination gives |
|---|---|---|
| composition › unit-keeps-one-purpose | absorbed | R1 |
| composition › Where a change goes (list 1–4, example) | combination | R1 + R4. Items 1–3 are R1. In item 4, an order over several models goes to a role-named unit (R1), and the aggregate's writes go to its owning unit (R4). Two modules' writes go to a use case (R8 + R1, below), with the event sent by the module's own service (R8, after A3). A check another module answers comes before the flow, by a sync call of its published service (R8 + R6). The example's no-spread boundary (A13) is R1 + R5: a guard every write passes must be named on each method. The wrap's Effect form (a layer variant) belongs to the Effect layers idiom group |
| minimal › less-code-never-fewer-units | absorbed | R2 (A10: "plainest body") |
| minimal › deletion-test | absorbed | R2 Applicability (the test of a pass-through). "Delete it" becomes "propose", per the two owner overrides |
| minimal › variation-is-a-value | absorbed | R1 ("a value it takes: a filter field, an option", which fits the owner's `{ orderBy }`) |
| minimal › tests-are-no-caller | absorbed | R2 ("no production path reaches and no published interface offers", which fits owner override `b1021b196c`) |
| minimal › what-still-goes | combination | R2 + R3: dead code goes; copies that differ by a value become one unit, unproposed |
| minimal › fold-is-the-owners-call | absorbed | R2 ("proposed, naming the purpose each holds and where it lives after") |
| minimal › one-definition-per-fact | absorbed | R3. Its layer-provide clause belongs to the Effect layers idiom group. Its "an import guard keeps a reader from the source" case is R3 + R10 |
| layering › model-imports-only-utils | combination | R7 + R3: a model imports another model's id from its one leaf, never its class. The `.util` leaf is a project fact |
| layering › port-speaks-the-domain | combination | R7 + R3: a port names only domain types; a client's answer becomes a model through the model's one schema |
| layering › store-owns-its-records | combination | R4 + R5: one store per model, every caller goes through it, and it holds no rule |
| layering › composed-service-reaches-records-through-the-store | absorbed | R4 |
| layering › aggregator-writes-its-models | absorbed | R4 (one unit per aggregate, one transaction). R5 makes it apply its rules |
| layering › role-service-is-the-last-grouping | combination | R1 + R7: a module's top unit is named for its role, composes the module's services, and calls no use case. The process-specific providers are project facts; the A3 clause is cut |
| modules › decision-read-before-an-exception | dropped | `.claude/CLAUDE.md`'s decisions bullet says the same thing more widely; the block is a path tie |
| modules › module-sits-in-its-subdomain-type | project fact | The folders and the subdomain table are this application's. The residue (core, supporting and generic ranks set the allowed edges) is R7 |
| modules › layer-folders-by-entry-and-model | combination | R1 + R6: one model's files change together in one place, and published units sit in one place. The folder map is a project fact. "A setting stays out of the domain" is R7 |
| modules › rules-and-models-stay-in-modules | combination | R5 + R3: rules and models live in their owning module; infrastructure keeps only storage guarantees |
| modules › rule-called-never-copied | combination | R3 + R4: another module's rule is called, not copied; its records are written only through its published units |
| module-entries › model-entry-exports-by-name | combination | R6 + R7: a light entry for ids, models and errors, loading no service or storage |
| module-entries › entry-exports-the-services-others-call | combination | R6 + R1: export by name the services others call, and make no unit only to forward. A9 dissolves: a store is exported when it is what others call |
| module-entries › entry-changes-by-addition | dropped | Within one compile unit, the type checker refuses every reader that a removed or changed export breaks. Deployed message contracts belong to the messages group |
| module-entries › queues-entry-reads-them-alone | combination | R6 + R7: the messages get an entry of their own, and the wiring imports only that entry. The importer list is a project fact |
| module-entries › other-layers-take-the-entries-names | absorbed | R6 |
| module-imports › no-cycle-between-modules | absorbed | R7 ("no cycle, type-only included"). How to break a cycle is R7 + R3 (the shared id stays with its owner) or R8 + R1 (move the order to a use case). The select-only field is the Drizzle idiom group's |
| module-imports › depend-toward-stability | absorbed | R7 (DC-C3: "kept only with a recorded decision") |
| module-imports › no-import-of-a-part-above | absorbed | R7. The folder order and the exception for the data's e2e are project facts |
| module-imports › test-support-stays-in-tests | absorbed | R7 (test support sits above; "only what it runs on" keeps e2e support out of a unit test) |
| module-imports › kernel-taken-narrowly | project fact | The lists for `runtime` and the data's tests are this application's. The residue ("imports only what it runs on") is R7 |
| module-reactions › reaction-is-an-event | absorbed | R8 |
| module-reactions › ordered-flow-is-a-use-case | combination | R8 + R1: two modules' ordered writes are one synchronous composed unit above both, never a chain of events. R4 adds "each module commits its own transaction" |
| module-reactions › sync-call-or-event | absorbed | R8 (its boundary "must not complete without the other's work" covers the meter call) |
| rule-conflicts › two-rules-pull-apart | absorbed | R10. Its Q4 sentence is dropped (A7, B1: a specific override housed in the meta rule, naming another rule). **B1 open** |
| domain-rules › status-move-is-a-pure-transition | combination | R5 + R4: a pure transition over allowed moves, written under the status read, so a refused move is a defect. The split between a defect and a typed failure is the Effect failures idiom's (another group) |
| domain-rules › rule-is-a-pure-function | absorbed | R5 |
| domain-rules › method-applies-its-own-rules | combination | R5 + R4: the writer calls its rules itself, and its write is conditioned on the state the caller passes |
| comments › comment-says-why | absorbed | R9. The form clause (TSDoc, `/* */`, `//`) and the test-support role line are dropped: worth C, and the code is mixed (20 : 7; 13 : 35) |
| comments › what-a-comment-never-holds | absorbed | R9 |
| comments › workaround-is-labelled | absorbed | R9. The `WORKAROUND(<owner>/<repo>#<n>):` spelling is a project fact |

Totals: absorbed 21, combination 15, project fact 2, dropped 2 = 40.

---

## 3. Project facts, to rehouse outside the rule set
- module-sits-in-its-subdomain-type: the folders `application/core|supporting|generic/`, which
  module sits where, and the specifier `@app-template/application/<module>` that hides the type.
- layer-folders-by-entry-and-model: `services/facade/`, `services/<model>/`, `domain/<model>/`, the
  single file `domain/index.ts`, the `__tests__/` mirror, and a setting placed beside its service.
- model-entry-exports-by-name: `<module>/domain/index.ts`; its files are `.model`, `-state` and
  `.util`; Biome holds the file kinds.
- entry-exports-the-services-others-call: `<module>/index.ts` re-exports from `services/facade/`.
  The chat exports its assistant, and user exports `UserStore`.
- queues-entry-reads-them-alone: `<module>/queues/index.ts`, imported only by `apps/queues`,
  `@app-template/queues` and a use case's send. The Alchemy graph reads the messages.
- other-layers-take-the-entries-names: the test entry is `<module>/__tests__/testing/index.ts`.
- no-import-of-a-part-above: the folder order (architecture.md › dependency rules), the exception
  for the data's e2e, and the rule that `queues/` and `adapters/` never import a use case.
- kernel-taken-narrowly: `runtime` takes the configuration, tables, migrations, the api's, the
  workers' and the modules' entries, and `@app-template/queues`. The data's tests take only the
  kernel's configuration.
- test-support-stays-in-tests: the specifiers `<folder>/testing`, `#testing/<part>/…` and
  `<folder>/testing/e2e`.
- role-service-is-the-last-grouping: the role vocabulary (Controller, Aggregator, Messager,
  Replier, Limiter, Meter). The api provides `<Message>Queue` and the workers provide `.llm`, each
  admitted by a Biome override.
- store-owns-its-records: `RowCodec`, `Transaction`, and what a store may see; `*NotFoundError`.
- rules-and-models-stay-in-modules: a kernel part's `.model` holds its errors and the usage-meter
  contract.
- status-move-is-a-pure-transition: the names `<Model>Move` and `<Model>StatusInvalidError`.
- one-definition-per-fact: the naming `layerFrom<Source>`.
- no-cycle-between-modules: `noImportCycles` misses `import type` cycles (a tool fact).
- depend-toward-stability: `make check` passes such an edge.
- workaround-is-labelled: the `WORKAROUND(<owner>/<repo>#<n>):` and `WORKAROUND(no issue):`
  markers; `git grep -n "WORKAROUND("` lists them.
- what-a-comment-never-holds: the ticket goes in the commit's `Refs:` paragraph.

## 4. Worth A or B the basis does not fully yield
- status-move-is-a-pure-transition (A): R5 + R4 give a pure transition and a guarded write. That a
  refused move *dies*, while a refusal the user can reach is a typed error, comes from the Effect
  failures idiom (another group). If that idiom is not loaded, the derivation is partial.
- port-speaks-the-domain (B): the decode half ("a field the client leaves out fails as the
  service's typed error") rests on R3 plus the Effect schemas and failures idioms.
- kernel-taken-narrowly and queues-entry-reads-them-alone (B): the binding lists of who may import
  what are project facts. The basis gives only the principle; the lists still bind and need a home
  that loads where they bind.
- The wrap's form (A13: a `layer<Variant>`, an untraced method, and no spread when it guards every
  command): R1 + R5 give "name each method". The Effect form is the layers idiom group's.

## 5. Where the cascade model fails for this group
1. **A meta rule has no layer.** R10 governs the rule set, not code. It is neither a principle of
   an architecture style nor an idiom, and the model's "narrower wins by text" needs it for the
   pulls of equal scope. B1 is still open.
2. **One requirement per trait against a small basis.** R4, R5, R7 and R9 hold two to four clauses
   on one subject. traits.sh's decomposability check (Trait.ts:77) would split them, into about 16
   rules. The owner's "few rules, many combinations" and the format's "one rule per trait" pull
   apart here.
3. **Project facts that bind.** The model puts a project fact "outside the rule set, in the map".
   But kernel-taken-narrowly, queues-entry's importers and the test-support paths are requirements
   a reviewer must refuse. A map that `review-rules` never loads (merged.md, root cause 4) loses
   them. The third layer needs a home that is loaded and binding, scoped by `paths:`.
4. **A derived requirement is written nowhere.** For status-move, ordered-flow, store-owns and
   method-applies, the implementer and the reviewer must find the same pair of rules. That is the
   stated goal, but nothing ensures it. Each rule's `context` could carry one derived case as an
   example (traits allows examples there), not as a requirement.
5. **The owner's word is situational.** The overrides of deletion-test and tests-are-no-caller can
   only be written as "never remove unasked; propose". That keeps a question path that the goal
   ("fewer questions") pulls against.
6. **Severity is no code requirement.** "A critical finding" (depend-toward-stability) belongs to
   the review process, and no layer holds it. R7 keeps only "kept only with a recorded decision".
7. **The relevance filter is project-side.** A portable rule cannot carry `paths:`. Today four
   module files never load on `runtime/`, `packages/` and `apps/queues/`, where they bind (matrix).
   The model must say who writes `paths:` when a rule is pasted.
8. **No idiom layer in this group.** Every idiom the blocks carry (the wrap as a layer variant, a
   layer provided once per graph, a select-only field, defect against typed failure) belongs to
   the Effect or Drizzle groups. So this group's correctness depends on those groups' bases.

## Unverified
- Whether traits.sh's decomposability check would actually split R4, R5, R7 and R9 (not run).
- Whether the derivations in section 2 lead two independent agents to the same answer (no
  experiment was run). Only such a run, with an implementer and a reviewer given only this basis,
  would show the goal is met.
