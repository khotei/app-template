# Allocation: one home per requirement

Lab `rules-cleanup`, L1.4. Allocator, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`
(`docs/rules-cleanup`), read-only; this file is the only write. A draft outside the tree: the
owner decides.

**Read whole:** `lab.md` (Intent, L1 Notes); `readiness.md`; the five bases
(`basis-design-structure.md` DS, `basis-design-roles-naming.md` DR, `basis-effect-core.md` EC,
`basis-tests-drizzle-alchemy.md` TD, `basis-workflow.md` WF); `replay-code.md` (RC) and
`replay-disputes.md` (RD); the eight covers (CA architecture, CT tooling, CD data, CG glossary, CM
memory, CX decisions, CC CLAUDE.md and toolkit, CL loading). Ids like `CG W4`, `RC F5`, `RD A12`
are those files' own. No code was re-read: every code fact below is the cited file's.

**In short.**
- The 130 basis rules plus `behaviour-only-as-asked` become **109 rules in `.claude/rules/`**:
  104 in the seven folders, 5 rules for rules that L2 writes. 10 process rules leave the rule set.
  The 3 owner-optional rules would make 112.

  ```
  always 3 · principles-structure 32 · principles-roles-naming 20 · effect 17 · typescript 2
  tests 18 · data-and-deploy 12 · rules-for-rules (L2) 5 · process (not rules) 10
  ```
- **Merges:** readiness's 15 pairs give 12 fewer rules (the 3 duplicates and 9 more); 1 merge is
  refused (`service-only…` + `no-interface…`); 2 pairs become clause moves, not merges (§6).
- **Every one of the 95 deduplicated clauses has a home** (§1.1, last column), and so does each of
  the 33 requirements two to five basis rules restate (§1.2): the one rule that keeps it, and what
  the others lose.
- **Vocabulary:** 11 words that carried two or three senses get one sense each, and 46 more terms
  get a defining rule (§2). The flow over modules is called a **use case**, nothing else.
- **CLAUDE.md:** 45 fact lines the rules need in order to bind, by file (§3.2: root 11, of which
  one is three physical lines; application 15; kernel 9; apps 7; runtime 2; packages 1); the
  capacity question stays the owner's.
- **Fixes owed:** 13 F items (15 instances), 2 D and 16 S items (17 instances) of RC, 9 RD
  failures plus 4 more RD points, 10 further pulls and examples, and RC's 10 unexplained
  requirements, each with its home and the change (§4).
- **Pending the owner:** 14 points, each written the way today's accepted code does it, with the
  alternative (§5), and 5 confirmations of research-settled choices.

**Decisions this allocation makes that readiness left open** (each reversible in L1.4's text pass):
1. **The two principle folders split by question, not by source group.** `principles-structure`
   holds where code lives and how units are built and wired (units, modules, imports, functions,
   flows of steps, services, settings). `principles-roles-naming` holds what each unit at a
   boundary does and the protocol of outcomes (handlers, transactions, guards, sends, deliveries,
   failures) and names. So effect-core's 17 principles split 12 / 4 (and 1 to `always`), and none
   sits in `effect/`, which then drops in or out whole.
2. **An eighth home, `rules-for-rules`,** for the five workflow rules about instruction files. The
   task's folder list has none, they bind instruction files rather than code or a plan, and L2
   writes them. The tie-break goes to `always`, where every reviewer holds it (RD O8).
3. **Test placement rules go to `tests`:** `test-support-stays-in-tests` (DS) and
   `check-change-seen-failing` (WF), so both test-support rules sit together (CL pair list).
4. **Effect test idioms go to `tests`** and `effect-model-variants` to `data-and-deploy`, as the
   task's folders are cut by concern there. Cost: dropping `effect/` alone leaves four test idioms
   and one data idiom behind.

---

## 1. Homes

### 1.1 The rules, by folder

Columns: requirement in at most 12 words · home folder · home rule · basis rules absorbed · clauses
folded in (cover or replay file and id). A clause marked **(owner)** waits on §5; its text there is
the code's form.

**always (3)**: no `paths:`; loaded in every agent.

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| A1 | Two rules pulling apart: concrete harm decides, neither leaves, both ask | always | `two-rules-pull-apart` | DS two-rules-pull-apart | RD O8 (the owner's explicit instruction, recorded with the rule it bends, stands: in the Subject); RD §2 risk (concrete harm defined); CC D7, CX (B1 settled by the owner's `[D]`, no longer "open") |
| A2 | A library's name or behaviour checked in its pinned source | always | `library-facts-from-the-pinned-version` | TD library-facts-from-the-pinned-version; EC library-api-checked-at-its-source | CM W6 (the project's own call of an API is no evidence of what it does) |
| A3 | A fact a reader trusts is written only as observed | always | `claim-only-what-was-seen` | WF claim-only-what-was-seen | — |

**principles-structure (32)**

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| S1 | A unit holds one purpose; other behaviour arrives as a new unit | principles-structure | `unit-keeps-one-purpose` | DS unit-keeps-one-purpose | — (CX W1 goes to S11, readiness DS #1) |
| S2 | Added behaviour: a wrap naming every operation, or a composed unit | principles-structure | `wrap-or-compose-by-who-needs-it` | DS wrap-or-compose-by-who-needs-it; DS guard-wrap-names-every-operation | RD O6 (a check that refuses for a reason outside the unit's own records is never its own purpose) |
| S3 | A variant is a value the method takes, never a name | principles-structure | `variation-is-a-value` | DS variation-is-a-value | RD §3.3 (U5: a set of keys is one value of one call, never a call per key) |
| S4 | Minimal is judged inside a unit; folding or merging units is proposed | principles-structure | `minimal-inside-each-unit` | DS minimal-inside-each-unit | CM W1 (between variants of one design: fewest concepts, never fewest lines); CC D4, RD §3.3 (SQ6: a field, error or type nothing reads is dead code) |
| S5 | A value, formula or rule has one definition others read | principles-structure | `one-source-per-fact` | DS one-source-per-fact | CD W9 + CX W3 + RC F13 (a storage constraint backing a rule is no copy; a copy is compared by a test only where no type check or decode does; no leaf both import); RC F10 (a narrower list a lower layer keeps as its own check is no copy) |
| S6 | Each write goes through its one owner; an aggregate's, its writer | principles-structure | `one-owner-per-record` | DS one-owner-per-record; DS aggregate-has-one-writer | CG W8 (the root: the record whose id every other record carries) |
| S7 | One module's command flow sits in that module's own service | principles-structure | `module-flow-in-its-own-service` | DS module-flow-in-its-own-service | CL W2 (Subject names handlers and use cases as break sites) |
| S8 | A method applies its model's rules itself, trusting no earlier call | principles-structure | `method-applies-its-own-rules` | DS method-applies-its-own-rules (its write-condition sentence and example go to R5) | — |
| S9 | A business rule: pure, typed over its fields, in its kind's group | principles-structure | `business-rule-is-pure` | DS business-rule-is-pure; TD model-rules-beside-the-model | CG W9 (a state is derived on read, never stored; a stored lifecycle field is a status) |
| S10 | A status move is pure and checked against one table of moves | principles-structure | `status-move-is-a-checked-transition` | DS status-move-is-a-checked-transition | RC §3 item 2 (the write takes the record as read and the next status, so it is conditioned on the status read: the reason brought back from the project fact) |
| S11 | Rules and models live in their module; shared code keeps tools | principles-structure | `domain-lives-in-modules` | DS domain-lives-in-modules | CG W4 = CX W1 (a module is one business capability, never one per table or aggregate); CC W3 (the values a rule reads and its formula are the rule's) |
| S12 | A boundary's values and errors are the domain's, decoded there | principles-structure | `port-speaks-the-domain` | DS port-speaks-the-domain | CG W10, adapter half (an adapter implements a port or a service over a client) |
| S13 | Outside code takes only what an entry publishes for its reader | principles-structure | `module-publishes-a-small-surface` | DS module-publishes-a-small-surface; DS entry-per-kind-of-reader | CG W3 (what an entry is); RC F12 (a published method's types are published with it); CA W3 (a shared part that is no module follows it); RC S31 (an implementation a process provides is a kind of reader); CG W17 (Purpose without "published language") |
| S14 | A file sits in its model's folder; a test mirrors its source | principles-structure | `files-sit-with-what-changes-with-them` | DS files-sit-with-what-changes-with-them | — |
| S15 | Imports run one way along the declared order, never round a cycle | principles-structure | `dependencies-point-one-way` | DS dependencies-point-one-way | CA W2 (an import of any entry is an import of the module; a dynamic or type `import()` and a loader's call are imports, with a literal specifier); CG W6 (a module's layers); the record of a kept edge **(owner, P7)** |
| S16 | A module depends only on modules at least as stable | principles-structure | `depend-toward-stability` | DS depend-toward-stability | CA W1 (a type is the first yes of three questions); CG W5 (core, supporting, generic defined); the record of a kept edge **(owner, P7)** |
| S17 | A synchronous call when the answer is needed; otherwise an event | principles-structure | `sync-call-or-event` | DS sync-call-or-event ("after its commit" goes to R6, "naming no listener" to R9) | — |
| S18 | Two modules' writes in order: one use case, each module's transaction | principles-structure | `cross-module-flow-is-one-use-case` | DS ordered-flow-has-one-coordinator; DR cross-module-flow-has-one-orchestrator | CA W4 (writes that must never disagree are one aggregate in one module; a shared transaction means a misplaced boundary) |
| S19 | A comment says why, never what; a workaround carries its marker | principles-structure | `comment-says-why` | DS comment-says-why; DS workaround-is-labelled | RC §3.10 one-line docs on exports **(owner, P5)** |
| S20 | A change adds only behaviour its request names, each loss stated | principles-structure | `behaviour-only-as-asked` (new) | — | CC §3 (from `SKILL.md:25-30,68-69`, `implementer.md:27-29`, `shaper.md:21`) |
| S21 | A new pluggable abstraction lists and copies its precedent's mechanisms | principles-structure | `new-abstraction-copies-its-precedent` | EC new-abstraction-copies-its-precedent | — |
| S22 | Smallest whole values, two positional, the rest one options object | principles-structure | `parameters-readable-at-the-call` | EC parameters-readable-at-the-call | — |
| S23 | A function another module composes states its whole type | principles-structure | `boundary-function-states-its-type` | EC boundary-function-states-its-type | — |
| S24 | Steps read in the order they run, one named value a line | principles-structure | `flow-reads-in-run-order` | EC flow-reads-in-run-order | RC F9 (a value read by one call alone may be yielded in that call's argument; its subject never) |
| S25 | Plumbing sits on the step it serves, never around or inside | principles-structure | `plumbing-sits-on-the-step-it-serves` | EC plumbing-sits-on-the-step-it-serves | RC S19 (a group of steps one plumbing serves whole is one expression) |
| S26 | A step used once stays in its flow or beside it | principles-structure | `step-used-once-stays-in-its-flow` | EC step-used-once-stays-in-its-flow; DR operations-grouped-by-meaning's used-once clause | RC F2 (a step carrying its own region's plumbing is a declaration); RD R10 + RC S30 **(owner, P3)** |
| S27 | Shared plumbing is typed parts and presets, never a flag | principles-structure | `plumbing-is-parts-and-a-preset` (renamed) | EC policy-is-parts-and-a-preset | CG defect 4 (rename: "policy" keeps one sense) |
| S28 | Behaviour by a closed key is one total table of data | principles-structure | `variation-by-a-closed-key-is-a-total-table` | EC variation-by-a-closed-key-is-a-total-table | — |
| S29 | A unit is a service only for what the context gives | principles-structure | `service-only-for-what-the-context-gives` | EC service-only-for-what-the-context-gives | — |
| S30 | No interface in front of a service before its second implementation | principles-structure | `no-interface-before-a-second-implementation` | EC no-interface-before-a-second-implementation | CX W2 (a repository is what a service needs: called directly, no port over it); CG W10, port half (what a port is; a storage access and a one-client service are no ports) |
| S31 | A unit closes over its dependencies; the composition root adds host's | principles-structure | `unit-closes-over-its-own-dependencies` | EC unit-closes-over-its-own-dependencies | RC F5 (a per-stage setting stays open in every construction; the composition root provides it); RD A12 (a wrap every host takes is the only closed construction: its one home) |
| S32 | A setting is supplied by the first who knows it | principles-structure | `setting-read-by-who-knows-it` | EC setting-read-by-who-knows-it | RC F5 (the per-stage bullet: declared beside its reader, read by its own construction) |

**principles-roles-naming (20)**

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| R1 | A handler holds the transport alone: decode, one call, map outcome | principles-roles-naming | `transport-stays-in-the-handler` | DR transport-stays-in-the-handler (its "declared error passes through" goes to R19) | RC F8 (the one read before the call resolves what the caller names); CG W14 (what a contract is); CL W2 (break sites: units below the handler) |
| R2 | One unit serves an actor's reads and plain acts on an aggregate | principles-roles-naming | `one-unit-per-actor-and-aggregate` (renamed: "entry" keeps one sense) | DR one-entry-unit-per-actor-and-aggregate | CG W7 (the actor; a web framework's controller is the handler) |
| R3 | A fact is stored once, by the step that produces it | principles-roles-naming | `record-written-by-its-producer` | DR record-written-by-its-producer | — ("a read model rebuilt from its source" → "a stored projection"; made general: confirmation C5) |
| R4 | A refused flow writes nothing; an accepted one commits whole | principles-roles-naming | `flow-commits-whole-or-writes-nothing` | DR flow-commits-whole-or-writes-nothing; TD write-opens-no-transaction's "the service commits them in one transaction"; DS aggregate-has-one-writer's transaction sentence | RD A4 ("one transaction of this module", through the codebase's one way to open one) |
| R5 | A rule rivals could break is held by the write's own condition | principles-roles-naming | `concurrent-rule-is-a-guard-in-the-write` | DR concurrent-rule-is-a-guard-in-the-write; DS method-applies-its-own-rules' write condition | CX W5 (never a row lock a read takes, `SELECT … FOR UPDATE`); home of "a count across records: overshoot accepted" |
| R6 | A message reporting a commit is sent after it, carrying ids | principles-roles-naming | `fact-sent-after-its-commit` | DR fact-sent-after-its-commit; DS sync-call-or-event's "after its commit" | CG W16 (ids, never the data); CX W9 (the commit is the outermost one) |
| R7 | Started work is ended by its path's unit on every non-success | principles-roles-naming | `started-work-always-ends` | DR started-work-always-ends | CX W6 (it ends the record it started, never one found again by a wider key) |
| R8 | A handling run twice changes nothing the first did not | principles-roles-naming | `delivery-is-safe-to-repeat` | DR delivery-is-safe-to-repeat | — |
| R9 | A message is named for the fact, never for a listener | principles-roles-naming | `message-names-the-fact` | DR message-names-the-fact; DS sync-call-or-event's "naming no listener" | RD A8 latent (a listener's function named for its work; a handler takes the message's or the shared work's name) |
| R10 | Renaming a name a deployed party reads is a migration | principles-roles-naming | `deployed-name-renamed-by-migration` (renamed: "contract" keeps one sense) | DR deployed-contract-renamed-by-migration | CD W10 (an applied schema migration is never edited) |
| R11 | The top route acts on the thing; the nested one on the link | principles-roles-naming | `nested-route-is-the-link` | DR nested-route-is-the-link | — (made general: confirmation C5) |
| R12 | A service method's argument types derive from the model's fields | principles-roles-naming | `argument-shapes-derive-from-the-model` | DR argument-shapes-derive-from-the-model; TD service-where-is-model-values | CG W11 (domain service); RC S18 (a `Pick` of the update variant's fields); RC F11 caller half (a caller writes the where as a literal); RC F3 filter names **(owner, P4)** |
| R13 | A name carries its role from the closed list; services by table | principles-roles-naming | `name-carries-its-role` | DR name-carries-its-role; DR service-named-by-its-role (its table and verbs) | RC S28 (a resource a stack declares is named for its role); RD O6 (the `Messager` row "runs the command's own checks") |
| R14 | A function's first verb marks its kind of work | principles-roles-naming | `verb-marks-the-kind-of-work` | DR verb-marks-the-kind-of-work | RC F1 (`list` takes no where) |
| R15 | Name, parameters, result and errors read as one true sentence | principles-roles-naming | `name-and-body-say-one-thing` | DR name-and-body-say-one-thing | CG W1b ("the project's instructions" replaces "the project's glossary") |
| R16 | One concept, one word and one form, found among the neighbours | principles-roles-naming | `one-concept-one-form` | DR one-concept-one-form | CG W1 (always-loaded instructions, not a doc); CG W2 (a domain word colliding with a library's keeps one form per sense); CM W2 (the neighbours are found first; the search named when none exists) |
| R17 | The error channel holds exactly the failures some caller settles | principles-roles-naming | `error-channel-holds-what-callers-settle` | EC error-channel-holds-what-callers-settle; EC error-type-is-exactly-what-it-raises | — |
| R18 | A source returns absence as a value; its owner says not-found | principles-roles-naming | `not-found-is-a-value-below-its-reader` | EC not-found-is-a-value-below-its-reader | — |
| R19 | Each failure is settled once, in the tail that knows the outcome | principles-roles-naming | `failures-handled-once-in-a-tail` | EC failures-handled-once-in-a-tail; DR transport-stays-in-the-handler's declared-error clause | RC §4.13 (one home for "a declared transport error passes through") |
| R20 | A failed record keeps its cause's text, served to no client | principles-roles-naming | `failed-record-keeps-its-text` | EC failed-record-keeps-its-text | CX W8 (no code or tag beside the text until a reader branches on one) |

**effect (17)**: Effect 4 idioms; each adds only the library's form.

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| E1 | Code over a value calls the Effect module named for it | effect | `effect-module-for-the-shape` | EC effect-module-for-the-shape | RD A16 (only a `null` a library returns stays a ternary); RD A19 (a test's assertion uses the tests' comparators) |
| E2 | A value's own constraint is declared on its schema, decoded once | effect | `invariant-lives-in-the-schema` | EC invariant-lives-in-the-schema | — |
| E3 | Each kind of absence has its one spelling | effect | `absence-spelled-by-its-kind` | EC absence-spelled-by-its-kind; TD service-where's "a narrowing is an absent key" | RD A16 (`UndefinedOr.map`, never a ternary on `undefined`) |
| E4 | A generated document's annotation sits on the encoded side | effect | `json-schema-annotation-on-the-encoded-side` | EC json-schema-annotation-on-the-encoded-side | — |
| E5 | A reusable effect function is `Effect.fn` or `fnUntraced` by its kind | effect | `effect-function-form` | EC effect-function-form; DS wrap-provides-the-same-tag's span bullet; TD "spans per kind" (Not covered) | RD A13 + RC S17 (a wrap's own operation adds no span; its added step does); the tracing criterion **(owner, P1)**; RD R4 **(owner, P2)** |
| E6 | Effect code that reads values or services is a flat generator | effect | `effect-generator-form` | EC effect-generator-form | CG defect 4 (example `Effect.retry(schedule)`, not `policy`) |
| E7 | A combinator's callback is written at the call | effect | `callback-is-a-lambda` | EC callback-is-a-lambda | — |
| E8 | A pipe step takes options first, its subject last | effect | `pipeable-function-takes-its-subject-last` | EC pipeable-function-takes-its-subject-last | — |
| E9 | A computation that cannot fail returns a plain value | effect | `pure-code-returns-plain-values` | EC pure-code-returns-plain-values | ("a policy over values" → "a business rule over values") |
| E10 | A service's key is the package scope, folder path and name | effect | `service-key-is-unique-by-its-path` | EC service-key-is-unique-by-its-path | — |
| E11 | A service's layers are named statics of its class | effect | `layers-are-statics-of-their-service` | EC layers-are-statics-of-their-service; DR effect-layer-names | RC F4 (a framework builder's group layer named for its role there); RC F6 (a library client's layers are statics of our class, one per source of its settings); RC S22 (a part a test recomposes is a constant beside the class) |
| E12 | Layers are provided from the nearest dependency outward | effect | `provide-from-the-nearest-dependency` | EC provide-from-the-nearest-dependency | DS's outer-site provide **(owner, P10)** |
| E13 | A wire error is a `Schema.TaggedError`; any other a `Data.TaggedError` | effect | `wire-error-is-a-schema-tagged-error` | EC wire-error-is-a-schema-tagged-error | — |
| E14 | An error carries the fields read and a message naming its key | effect | `error-carries-what-its-readers-read` | EC error-carries-what-its-readers-read | RC §1, sweep #2 and #30 (the fitted Applicability dropped) **(owner, P6)** |
| E15 | Logging by a tap, recovery by a catch, annotation at the end | effect | `log-recover-annotate-apart` | EC log-recover-annotate-apart; DR effect-delivery-tail-ends-by-tag | RC S20 (an interrupt is logged where it is seen; probe P4 first) |
| E16 | A wrap of a service provides the same tag over its inner | effect | `wrap-provides-the-same-tag` | DS wrap-provides-the-same-tag (span bullet to E5) | RD A12 (example built on `layerNoDeps`, the wrap the only closed construction) |
| E17 | From a commit or start to its send or tail: uninterruptible | effect | `effect-commit-to-send-uninterruptible` | DR effect-commit-to-send-uninterruptible | CX W7 (a start and the tail that ends its work, too) |

**typescript (2)**

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| T1 | An exported non-service function is a static of its meaning's class | typescript | `operations-grouped-by-meaning` | DR operations-grouped-by-meaning (its used-once line goes to S26) | TD Not covered (an entity's shaping values are statics of a group named for their meaning) |
| T2 | A static calls another static by the class name, never `this` | typescript | `static-calls-static-by-class-name` | DR static-calls-static-by-class-name | — |

**tests (18)**

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| X1 | A test checks a requirement at its boundary, never others' guarantees | tests | `test-checks-a-requirement` | TD test-checks-a-requirement | CT W1 = CC W2 (which case shows each boundary kind; one journey through the public API is no wiring restated); RC S24 (what a write hands its boundary is no mapping restated) |
| X2 | A rule is tested once, at the lowest unit that owns it | tests | `rule-tested-once-at-its-lowest-unit` | TD rule-tested-once-at-its-lowest-unit | RC F7 (a handler that reads before its call: that read and what it passes on) |
| X3 | A fix lands with a test failing without it | tests | `bug-fix-lands-with-its-failing-test` | TD bug-fix-lands-with-its-failing-test | CC W1 (a new behaviour lands the same way) |
| X4 | A verdict rests only on what the code determines; no retries | tests | `test-verdict-is-determined` | TD test-verdict-is-determined | — |
| X5 | What a backend decides is proven on that backend | tests | `backend-behaviour-proven-on-the-backend` | TD backend-behaviour-proven-on-the-backend | CD W7 (each constraint the schema adds has its case); RC S26 (a repository's round trip of its rows is our code) |
| X6 | A unit test runs its module real, doubles only boundaries | tests | `unit-test-doubles-only-its-boundaries` | TD unit-test-doubles-only-its-boundaries | RC §4.3 (a handler's test doubles the services it calls) |
| X7 | Each boundary takes the plainest double for its job | tests | `double-is-the-plainest-for-its-job` | TD double-is-the-plainest-for-its-job | — |
| X8 | Each case gets its own environment, never the ambient one | tests | `case-owns-its-environment` | TD case-owns-its-environment | CG W15 (what a seam is) |
| X9 | A case's body shows set, call, check; cases of a rule rows | tests | `case-reads-whole` | TD case-reads-whole | — (the file layout is a fact, C8) |
| X10 | An assertion's expected value names its parts and is whole | tests | `assertion-sees-what-it-claims` | TD assertion-sees-what-it-claims | RC S27 (a failure's text the requirement names is asserted beside its class); RC S25 tuples **(owner, P8)** |
| X11 | A model has one default fixture; a variant spreads it | tests | `fixture-is-a-default-and-its-variants` | TD fixture-is-a-default-and-its-variants | RC S23 (a rule over a pick of fields takes plain values) |
| X12 | Test support one file uses stays there; shared at the second | tests | `test-support-lives-with-its-users` | TD test-support-lives-with-its-users | — (A38: confirmation C1) |
| X13 | Production never imports test support; unit tests no backend support | tests | `test-support-stays-in-tests` | DS test-support-stays-in-tests | — |
| X14 | A change to a check that refuses code is seen failing | tests | `check-change-seen-failing` | WF check-change-seen-failing | — |
| X15 | An Effect test returns its effect to `@effect/vitest` | tests | `effect-test-is-an-effect` | TD effect-test-is-an-effect | — |
| X16 | An Effect double is a layer given to `layerNoDeps` constructions | tests | `effect-double-is-a-layer` | TD effect-double-is-a-layer | — |
| X17 | An app's layer built in a test is `Layer.fresh` | tests | `effect-app-layer-fresh-in-a-test` | TD effect-app-layer-fresh-in-a-test | — |
| X18 | Errors compared through their schema or class and fields | tests | `effect-test-comparators` | TD effect-test-comparators | — |

**data-and-deploy (12)**

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| D1 | A rule a constraint can express is a table constraint | data-and-deploy | `invariant-held-by-the-database` | TD invariant-held-by-the-database (its count sentence goes to R4, R5) | CD W1 (a key over the pair for a sibling of the same parent); CD W2 (a child a running total sums takes no delete action); CX W4 (Subject: a writer past the code's checks, not only rivals) |
| D2 | A value other rows imply is a column, kept by its writes | data-and-deploy | `implied-value-is-stored` | TD implied-value-is-stored | CD W3 (a link to other rows is no implied value) |
| D3 | One field list states every shape of a stored record | data-and-deploy | `stored-record-declared-once` | TD stored-record-declared-once | CG W13 (what a read model is) |
| D4 | Each crossing to storage goes through one function per direction | data-and-deploy | `storage-crossed-in-one-place` | TD storage-crossed-in-one-place | CD W6 (a second stored form crosses through a function of its own); RC F11 (the clause binds the crossing function) |
| D5 | A repository takes its question as a where, answers one shape | data-and-deploy | `repository-question-is-a-where` | TD repository-question-is-a-where ("a new question is a new field, never a method" goes to S3) | CD W4 (an insert takes the table's whole row type); CD W5 (a single-row relation over many rows states its order); CG W12 (a repository is a data access object, not DDD's; the entity); RC S29 (one where type whose members each require one key) |
| D6 | A repository write reaches only named rows; a miss is a defect | data-and-deploy | `write-names-its-rows` | TD write-names-its-rows; DR concurrent-rule's "no row changed fails as a defect, never caught" | — |
| D7 | A repository write is one statement and opens no transaction | data-and-deploy | `write-opens-no-transaction` | TD write-opens-no-transaction (who commits goes to R4) | RD A4 |
| D8 | An update passes only the fields it changes | data-and-deploy | `update-writes-only-what-it-changes` | TD update-writes-only-what-it-changes; DR concurrent-rule's "sets only the fields its writer owns" | — |
| D9 | A stored record is a `Model.Class`; ids and times from variants | data-and-deploy | `effect-model-variants` | TD effect-model-variants | RC S21 (`Model.Sensitive` for any field the API may not serve) |
| D10 | A repository's where is Drizzle's relational filter object | data-and-deploy | `drizzle-where-is-its-filter` | TD drizzle-where-is-its-filter | — |
| D11 | A finalized resource lives in a scope sure to close | data-and-deploy | `disposable-resource-in-the-scope-that-closes-it` | TD disposable-resource-in-the-scope-that-closes-it | CD W8, a store's own expiry **(owner, P11)** |
| D12 | Code a deploy plan runs reads no stack-owned value by `Config` | data-and-deploy | `alchemy-stack-value-not-read-at-plan` | WF alchemy-stack-value-not-read-at-plan | — |

**rules-for-rules (5)**: written by L2; scoped to instruction files (CL's INSTR, RULES, MEMO).

| # | requirement | home | rule | absorbed from | clauses folded in |
|---|---|---|---|---|---|
| L1 | An instruction line binds now and changes what an agent does | rules-for-rules | `line-earns-its-place` | WF line-earns-its-place | CM W4a (a cut for load only past a fifth of the targeted load); CM W4b (no line steers a built-in tool) |
| L2 | A fact is written once, where its subject acts and is checked | rules-for-rules | `one-home-per-fact` | WF one-home-per-fact | CL W5 (the home loads where the thing is checked too); RD O12 (a binding project fact's home is its folder's `CLAUDE.md`) |
| L3 | A rule is one trait: Subject, Requirement, Applicability, Purpose | rules-for-rules | `rule-is-one-trait` | WF rule-is-one-trait | CL W1 (front matter holds only the scope); CL W2 (the Subject names where the rule can be broken); CL W4 (a narrower rule's scope lies inside its general rule's); RD O12 (a project fact is no rule) |
| L4 | A memo file at most 40 lines, a rule file 80 | rules-for-rules | `instruction-file-within-its-limit` | WF instruction-file-within-its-limit | CL W3 (rules sharing a file share one scope) |
| L5 | A lesson replaces a line of a scoped rule, never a guard | rules-for-rules | `lesson-replaces-a-line` | WF lesson-replaces-a-line | CM W3 (a new architecture constraint is a rule line, never a hook, lint rule or check script; none about size); CC D5 (a lesson that is a project fact goes to the `CLAUDE.md` where it binds) |

**process (10)**: not rules; for the agent files and the lab skill (`lab-team-harness`).

| # | requirement | rule today | clauses folded in |
|---|---|---|---|
| P1 | A commit is one whole change, tests and docs with it, green | `commit-is-one-whole-change` | CT W3 (a step a tool takes on a clean tree and commits itself is the next commit of the same change) |
| P2 | Each author's work is a commit of its own; seen commits stay | `commit-has-one-author` | RD A23 (an author is who made the change a reviewer judges; a process's own lines go where it says) |
| P3 | A commit message says what and why; a `Decision:` per choice | `record-says-what-and-why` | — |
| P4 | A change's description names the reading order | `change-names-its-reading-order` | — |
| P5 | A reviewed change reaches the trunk as one squash commit | `trunk-takes-one-commit-per-change` | — |
| P6 | A merge waits for the full check on the current trunk | `merge-on-the-current-trunk` | — |
| P7 | Every agent start sets model and effort by the risk | `effort-follows-the-risk` | CM D6 (its reason cites `toolkit.md › agent-model-fits-the-task`, not the removed memory) |
| P8 | A costly run starts only on the owner's word | `costly-run-on-the-owners-word` | — |
| P9 | The commit message template and its gitmoji pairs | `commit-message-shape` | CM W5 (`Closes #<n>`, or `Refs #<n>` for a follow-up) |
| P10 | Review-only notes in one comment block; squash by body file | `github-squash-without-review-notes` | CT W2 (a subtree pull's `git-subtree-*` pair in the description) |

**Owner-optional new rules (3)**, not counted above; §5 P12-P14.

| requirement | home if taken | rule | source |
|---|---|---|---|
| A module's structure follows its subdomain type | principles-structure | `modelling-follows-the-subdomain-type` | CX §4, Q1 |
| A screen ranks its elements; controls sit within reach | a `ui` folder of its own (no listed folder fits) | `screen-ranks-its-elements` | CM §2, Q2 |
| A descending index states its null order | data-and-deploy | `drizzle-descending-index-states-its-null-order` | CD §3, Q1 |

### 1.2 One requirement stated by two or more basis rules: who keeps it

| requirement | stated by | kept by | what the others lose |
|---|---|---|---|
| one use case over modules, each module its own transaction | DS ordered-flow-has-one-coordinator, DR cross-module-flow-has-one-orchestrator | S18 | merged whole |
| a library's facts at its pinned source | EC library-api-checked-at-its-source, TD library-facts-from-the-pinned-version | A2 | merged whole |
| `layer`, `layer<Variant>`, the port's constant | EC layers-are-statics-of-their-service, DR effect-layer-names | E11 | merged whole |
| a pure business rule, the record owner and the model hold none | DS business-rule-is-pure, TD model-rules-beside-the-model, DS domain-lives-in-modules | S9 | domain-lives loses "beside its model" (keeps "in its module") |
| a module's writes commit in one transaction of that module | DR flow-commits-whole-or-writes-nothing, TD write-opens-no-transaction, DS aggregate-has-one-writer, DS ordered-flow, DR cross-module | R4 | write-opens loses "the service that orders those writes commits them in one transaction"; the aggregate's writer loses "commits its writes in one transaction"; S18 keeps only "no transaction spans two modules" |
| a write states the status read as its condition | DS method-applies-its-own-rules, DR concurrent-rule, TD update-writes-only-what-it-changes (its Applicability) | R5 | method-applies loses its write-condition sentence and the `{ where: { status: 'pending' } }` example (moved to R5); D8 keeps only "a record written as read, every column, runs under the status guard" |
| a write that changed no row dies, never caught | DR concurrent-rule, TD write-names-its-rows | D6 | R5 loses the sentence |
| a write sets only some fields | DR concurrent-rule ("fields its writer owns"), TD update-writes-only-what-it-changes ("fields it changes") | D8 ("fields it changes") | R5 loses its field clause (RD §3.1 pull ends) |
| a count across records: read before, overshoot accepted | DR flow-commits (Applicability), DR concurrent-rule (Applicability), TD invariant-held-by-the-database (Applicability) | where it reads: R4; the overshoot: R5 | D1 loses its count sentence, keeps "a rule no constraint can express takes none" |
| a typed answer for a lost race only when asked | DR concurrent-rule | S20 (any behaviour only as asked) | R5 loses the sentence; D6 keeps "a lost race dies" |
| a declared transport error passes through | DR transport-stays-in-the-handler, EC failures-handled-once-in-a-tail | R19 | R1 loses that Applicability line |
| `Effect.ignore` barred in a delivery's tail | DR effect-delivery-tail-ends-by-tag, EC log-recover-annotate-apart | E15 | merged whole |
| a variant or an order is a value of one method | DS variation-is-a-value, TD repository-question-is-a-where | S3 | D5 loses "a new question is a new field, never a new method"; keeps "an order never changes the return type" |
| the event's module sends after its commit, naming no listener | DS sync-call-or-event, DR fact-sent-after-its-commit, DR message-names-the-fact | after the commit: R6; no listener in the name: R9 | S17 loses both, keeps "the fact's module sends; the other listens" |
| a service's where: owner required, narrowed in place | DR argument-shapes-derive-from-the-model, TD service-where-is-model-values | R12 | merged whole |
| a narrowing a caller may leave out is an absent key | TD service-where-is-model-values, EC absence-spelled-by-its-kind | E3 | R12 cites no spelling |
| a caller writes the where as a literal | TD service-where-is-model-values, TD storage-crossed-in-one-place (as RC F11 reads it) | R12 | D4 keeps only "the crossing function takes the where as it is" |
| the record owner and the aggregate's writer | DS one-owner-per-record, DS aggregate-has-one-writer, DR service-named-by-its-role's `Store` and `Aggregator` rows | S6 | the role rows keep only "Picked when", worded as a definition, no requirement |
| a wrap every host takes is the only closed construction | EC unit-closes (Applicability), EC layers-are-statics (Applicability), DS wrap-provides-the-same-tag (example) | S31 | E11 keeps only the naming ("named for its variant; no `layer` beside it"); E16's example must pass S31 (RD A12) |
| the span on a wrap's methods | DS wrap-provides-the-same-tag, EC effect-function-form | E5 | E16 loses its span bullet (RD A13) |
| a used-once helper's place | DR operations-grouped-by-meaning (Applicability), EC step-used-once-stays-in-its-flow | S26 | T1 loses "a helper that one flow uses (unexported, beside it)" |
| which test case shows which bug kind | CT W1 (to test-checks), CC W2 (to bug-fix) | X1 | X3 takes no table |
| what a module is | CG W4 (to domain-lives), CX W1 (to unit-keeps-one-purpose) | S11 | S1 takes no module clause |
| a repository is no port | CX W2 (to no-interface), CG W10 (to port-speaks) | S30 | S12 keeps the adapter half only |
| a comment never carries a ticket id; the marker's issue is none | DS comment-says-why, DS workaround-is-labelled | S19 | merged whole |
| an entry exports only what a reader takes, by kind of reader | DS module-publishes-a-small-surface, DS entry-per-kind-of-reader | S13 | merged whole; RC F12 closes inside |
| the error type is exactly the settled failures | EC error-channel-holds-what-callers-settle, EC error-type-is-exactly-what-it-raises | R17 | merged whole |
| a name carries its role; a service's by the table | DR name-carries-its-role, DR service-named-by-its-role | R13 | merged whole |
| nothing reaches the inner unit without the added check | DS wrap-or-compose-by-who-needs-it, DS guard-wrap-names-every-operation | S2 | merged whole |
| started work records its failure and cause | DR started-work-always-ends ("the failed state and its cause"), EC failed-record-keeps-its-text | the failed status: R7; the cause's text: R20 | R7 loses "and its cause" |
| a sameness comparator | EC effect-module-for-the-shape (`Equivalence`), TD effect-test-comparators (`deepStrictEqual` for models) | source code: E1; test assertions: X18 | E1's Applicability excludes test assertions (RD A19) |
| the forced copy between table and model | DS one-source-per-fact, TD stored-record-declared-once, the dropped entity statics | S5 | RC §4.5 closes by S5's RC F10 clause |
| "pieces of a rule are tested alone" | DS business-rule-is-pure (derived), TD rule-tested-once-at-its-lowest-unit | X2 | S9 states no test placement |

### 1.3 Every basis rule's home (130)

- **DS (26):** unit-keeps-one-purpose S1 · wrap-or-compose-by-who-needs-it S2 ·
  guard-wrap-names-every-operation S2 · variation-is-a-value S3 · minimal-inside-each-unit S4 ·
  one-source-per-fact S5 · one-owner-per-record S6 · aggregate-has-one-writer S6 (+R4) ·
  module-flow-in-its-own-service S7 · method-applies-its-own-rules S8 (+R5) · business-rule-is-pure S9 ·
  status-move-is-a-checked-transition S10 · domain-lives-in-modules S11 · port-speaks-the-domain S12 ·
  module-publishes-a-small-surface S13 · entry-per-kind-of-reader S13 ·
  files-sit-with-what-changes-with-them S14 · dependencies-point-one-way S15 ·
  depend-toward-stability S16 · test-support-stays-in-tests X13 · sync-call-or-event S17 (+R6, R9) ·
  ordered-flow-has-one-coordinator S18 · comment-says-why S19 · workaround-is-labelled S19 ·
  two-rules-pull-apart A1 · wrap-provides-the-same-tag E16 (+E5).
- **DR (23):** transport-stays-in-the-handler R1 (+R19) · one-entry-unit-per-actor-and-aggregate R2 ·
  cross-module-flow-has-one-orchestrator S18 · record-written-by-its-producer R3 ·
  flow-commits-whole-or-writes-nothing R4 · concurrent-rule-is-a-guard-in-the-write R5 (+D6, D8, R4) ·
  fact-sent-after-its-commit R6 · started-work-always-ends R7 · delivery-is-safe-to-repeat R8 ·
  message-names-the-fact R9 · deployed-contract-renamed-by-migration R10 · nested-route-is-the-link R11 ·
  argument-shapes-derive-from-the-model R12 · name-carries-its-role R13 · service-named-by-its-role R13 ·
  verb-marks-the-kind-of-work R14 · name-and-body-say-one-thing R15 · one-concept-one-form R16 ·
  operations-grouped-by-meaning T1 (+S26) · static-calls-static-by-class-name T2 ·
  effect-delivery-tail-ends-by-tag E15 · effect-commit-to-send-uninterruptible E17 · effect-layer-names E11.
- **EC (33):** library-api-checked-at-its-source A2 · new-abstraction-copies-its-precedent S21 ·
  parameters-readable-at-the-call S22 · boundary-function-states-its-type S23 ·
  flow-reads-in-run-order S24 · plumbing-sits-on-the-step-it-serves S25 ·
  step-used-once-stays-in-its-flow S26 · policy-is-parts-and-a-preset S27 ·
  variation-by-a-closed-key-is-a-total-table S28 · service-only-for-what-the-context-gives S29 ·
  no-interface-before-a-second-implementation S30 · unit-closes-over-its-own-dependencies S31 ·
  setting-read-by-who-knows-it S32 · error-channel-holds-what-callers-settle R17 ·
  not-found-is-a-value-below-its-reader R18 · error-type-is-exactly-what-it-raises R17 ·
  failures-handled-once-in-a-tail R19 · failed-record-keeps-its-text R20 · effect-module-for-the-shape E1 ·
  invariant-lives-in-the-schema E2 · absence-spelled-by-its-kind E3 ·
  json-schema-annotation-on-the-encoded-side E4 · effect-function-form E5 · effect-generator-form E6 ·
  callback-is-a-lambda E7 · pipeable-function-takes-its-subject-last E8 ·
  pure-code-returns-plain-values E9 · service-key-is-unique-by-its-path E10 ·
  layers-are-statics-of-their-service E11 · provide-from-the-nearest-dependency E12 ·
  wire-error-is-a-schema-tagged-error E13 · error-carries-what-its-readers-read E14 ·
  log-recover-annotate-apart E15.
- **TD (30):** test-checks-a-requirement X1 · rule-tested-once-at-its-lowest-unit X2 ·
  bug-fix-lands-with-its-failing-test X3 · test-verdict-is-determined X4 ·
  backend-behaviour-proven-on-the-backend X5 · unit-test-doubles-only-its-boundaries X6 ·
  double-is-the-plainest-for-its-job X7 · case-owns-its-environment X8 · case-reads-whole X9 ·
  assertion-sees-what-it-claims X10 · fixture-is-a-default-and-its-variants X11 ·
  test-support-lives-with-its-users X12 · effect-test-is-an-effect X15 · effect-double-is-a-layer X16 ·
  effect-app-layer-fresh-in-a-test X17 · effect-test-comparators X18 · invariant-held-by-the-database D1 ·
  implied-value-is-stored D2 · model-rules-beside-the-model S9 · stored-record-declared-once D3 ·
  storage-crossed-in-one-place D4 · service-where-is-model-values R12 (+E3) ·
  repository-question-is-a-where D5 (+S3) · write-names-its-rows D6 · write-opens-no-transaction D7 (+R4) ·
  update-writes-only-what-it-changes D8 · effect-model-variants D9 · drizzle-where-is-its-filter D10 ·
  library-facts-from-the-pinned-version A2 · disposable-resource-in-the-scope-that-closes-it D11.
- **WF (18):** line-earns-its-place L1 · one-home-per-fact L2 · rule-is-one-trait L3 ·
  instruction-file-within-its-limit L4 · lesson-replaces-a-line L5 · claim-only-what-was-seen A3 ·
  check-change-seen-failing X14 · commit-is-one-whole-change P1 · commit-has-one-author P2 ·
  record-says-what-and-why P3 · change-names-its-reading-order P4 · trunk-takes-one-commit-per-change P5 ·
  merge-on-the-current-trunk P6 · effort-follows-the-risk P7 · costly-run-on-the-owners-word P8 ·
  commit-message-shape P9 · github-squash-without-review-notes P10 · alchemy-stack-value-not-read-at-plan D12.

**Dangling names and hand-offs, each mapped** (readiness §2.6):

| name or hand-off | cited by | home now |
|---|---|---|
| `contract-states-exactly-what-crosses-it` (SQ6, "no field nobody reads") | DR §2, §3 | S4 (a field nothing reads is dead code); E14 (an error's fields) |
| `library-read-at-its-source` | DR SQ2 | A2 |
| `library-module-before-hand-rolled` | DR SQ2, SP4 | E1 |
| `each-failure-has-one-settler` | DR SQ8 | R19 |
| `context-holds-only-what-only-it-gives` | DR U2 | S29 |
| `test-a-requirement-once-where-it-lives` | DS §3 | X2 |
| the outer-site provide (DS → EC) | DS Not covered | E12, **(owner, P10)** |
| spans per kind of business rule (TD → EC) | TD Not covered | E5, **(owner, P1)** |
| "a set is one question" (DR → TD) | DR U5 | S3 |
| an entity's shaping statics (TD → naming) | TD Not covered | T1; the names are fact K3 |

---

## 2. Vocabulary

One sense per word across the whole set, defined in the rule whose Subject it is. "Removed" names
the other senses the bases used and the words that replace them.

### 2.1 The words that carried two or three senses

| word | its one sense | defined in | other senses removed (where → replaced by) |
|---|---|---|---|
| **entry** | a file of a module or shared part whose named exports are all that outside code may import | S13 | a handler (EC failures-handled "its entry's tail", DS module-flow "an entry point") → **handler**; a process's start (EC unit-closes "an entry point provides") → **composition root**; DR "one-entry-unit" → rule renamed R2 |
| **record owner** (never "store" in prose) | the one unit that owns a kind of record: its reads, writes and row coding | S6 | the storage backend (TD storage-crossed "the store's filter", case-owns "a store", EC not-found "the store answers") → **storage** ("the storage's filter", "a database, a bucket", "the source answers"); `Store` stays only as a role noun in R13's table |
| **policy** | none in prose; `<Model>Policy` is a group name in examples only | — | the plumbing preset (EC rule name, `Effect.retry(policy)`) → **preset**, rule renamed S27, example `Effect.retry(schedule)`; "a policy over values" (E9) → **a business rule over values** |
| **guard** | the condition a write states so the database refuses it when what was read has changed | R5 | a wrap that checks every operation (DS guard-wrap) → merged into S2, no word; an early exit (EC flow-reads, E1) → **early return**; a configuration that refuses code (the project's glossary) → **a check that refuses code** (X14), also in every `CLAUDE.md` line |
| **owner** | the person who decides for the codebase | A1 | the unit that owns records (DS one-owner) → **record owner** (always the two words); the user whose records they are (DR R2, TD service-where, DR R4 "the owner's other aggregates") → **the user the records belong to** |
| **contract** | the declared description of a transport's surface (routes, inputs, outputs, errors), from which clients may be generated | R1 | a port (DS domain-lives "client-free contracts") → **an interface a module implements**; a deployed name (DR rule name) → rule renamed R10 "deployed name"; "a repository is the contract a service needs" (CX W2) → "is what a service needs" |
| **module** | one business capability's folder, whose mission fits a sentence, reached only through its entries | S11 | an Effect namespace (EC E1) → **Effect module** (qualified, per R16's collision clause); a code file (EC "the codebase's own modules", TD "a module marked unstable") → **the codebase's own code**, **an API marked unstable** |
| **read model** | a shape a query builds from rows across records, for an answer only, never written | D3 | a stored copy rebuilt from its source (DR R3) → **projection** (defined in R3's Applicability) |
| **status / state** | status: a stored lifecycle field with a closed set of moves; state: what a record's values say of it, derived on read, never stored | status: S10; state: S9 | "the state the record must still be in" (DS method-applies), "re-asserts the state that was read" (DR R5), "records the failed state" (DR R7) → **status**; D2's example "a record's state taken from its newest child" → "an order's total of its lines" (§4, X-3) |
| **refusal** | a typed failure a user can reach, from a check before a write | S10 | the database's rejection (TD D1 Purpose "the table's refusal") → **the table rejects**; the verb "refuse" stays plain English for any check |
| **use case** | the unit above two or more modules that orders their writes in one request or delivery | S18 | "coordinator" (DS ordered-flow, dependencies-point-one-way, unit-keeps-one-purpose's Subject "a coordinator of a flow") and "orchestrator" (DR R3) → **use case**; a one-module flow → **the module's service**, never a use case (S7) |

Why "use case" and not "coordinator": it is the word the code's file suffix (`.use-case.ts`),
class suffix (`<Verb><Object>UseCase`), folder (`application/use-cases/`) and every `CLAUDE.md`
line already use, so the implementer and the reviewer read one word in the rule and the code. Its
cost: a pasted project may read "use case" as any application service (Clean Architecture's sense);
S18's Subject defines it and S7's Applicability says a one-module flow is none.

### 2.2 Terms that need a defining rule

| term | its one sense | defined in |
|---|---|---|
| unit | a function, a business rule, a service or a use case a change adds or edits | S1 |
| purpose; owns | what a unit is for; a unit owns what its callers go through (a kind of record, a published surface, a seam) | S1 |
| wrap; composed unit | a unit of the same interface installed around another so nothing reaches it without the behaviour; a new unit over another, named for what it adds | S2 |
| dead code; published on purpose | code, a field, an error or a type no production path, client or operator reads; a name an interface offers for callers to list | S4 |
| copy | a place that must change when its source changes | S5 |
| aggregate; root | records under one invariant written together; the record whose id every other carries | S6 |
| business rule | a check that refuses, a choice between outcomes, a cost, a move: a pure function | S9 |
| move | a pure transition from the status read to the next | S10 |
| port; adapter | an interface the domain declares for something outside, filled by two or more implementations; a unit implementing a port or a service over a client | port: S30; adapter: S12 |
| kind of reader | what a reader runs on: models, the services it calls or provides, message declarations | S13 |
| layer (a module's) | a folder by kind of code (domain, services, connections out), one step of the declared order; Effect's `Layer` keeps code font | S15 |
| the domain | a module's models and business rules | S15 |
| subdomain type: core, supporting, generic | where the business competes; needed but not why customers choose it; solved by the industry | S16 |
| event; listener | a message announcing a fact a commit made true; the work one module does on it | event: R9; listener: S17 |
| command | a request to change the system's state, as a handler receives it; a CLI's command (a transport) keeps its qualifier, per R16 | S7 |
| plumbing; step; flow | what serves a step without being logic; one call whose result later code reads; a function made of steps | plumbing: S25; step, flow: S24 |
| preset; part | the default list of plumbing parts in their valid order; one plumbing function | S27 |
| seam | a place where code takes a value or a service from outside, so a test supplies its own | X8 |
| composition root | the code that assembles a process's layers and starts it (a main, a function's entry file) | S31 |
| closed / open construction | a construction that provides what the unit is built over; one that leaves it for a test's doubles | S31 |
| host | what runs a process: a server, a serverless function | S31 |
| stage | one deployment of the whole system (a tree's, CI's, production) | S32 |
| setting; secret | a value code reads that is not its argument; a setting only the operator may know | S32 |
| per-call value with a default | a value the context provides to the calls beneath it, with a default when none is provided | S29 |
| client | a library's object that talks to an outside system; a reader of the API is **a caller of the API**, never a client (D3 "whether a client may see it" → "whether the API may serve it"; R20 "served to a client" → "the API serves") | S30 |
| handler; transport; the wire | the unit that holds one transport; an HTTP request, a delivered message, a CLI command, a scheduled job; the encoded form a transport carries | R1 ("inbound adapter" removed) |
| actor | the kind of caller whose records a unit serves (a customer, an administrator) | R2 |
| projection | a stored copy rebuilt from its source | R3 |
| outbox | a table the commit writes a message into, which a separate sender drains | R6 |
| delivery; handling; at-least-once | one arrival of a message at its handler; one run of a handler on it; a transport that may deliver twice | R8 |
| domain service | a module's service that owns its model's records, or one composed over their record owner | R12 |
| role; the closed list | the last noun of a unit's name, from the project's list | R13 |
| the project's instructions | the files an agent loads by itself: each `CLAUDE.md` and the rules | R16 (replaces "the project's glossary" and "the project's map") |
| typed failure; defect; settle; tail | a failure some caller settles; one none settles, which dies; turning a failure into an outcome; the end of a flow where that happens | typed failure, defect, settle: R17; tail: R19 |
| operator | the person who runs the deployed system and reads its logs and records | E14 |
| Effect module | a namespace of the `effect` library (`Array`, `Option`) | E1 |
| repository; entity; storage | the data access object of one table or object store; its stored shape typed from the table; the backend itself | D5 |
| boundary | what a unit reaches but does not own: storage, an outside service, another module's exported service | X6 |
| double; stub; recorder; scripted sequence | a test's stand-in at a boundary, and its three kinds | X7 |
| fixture; test support | a model's default test value and its variants; helpers, doubles and fixtures in test code | fixture: X11; test support: X12 |
| backend; emulator | what a database, object store or queue decides; the local stand-in the project runs for one | X5 |
| journey | one case through the public API over the whole assembled application | X1 |
| variant | another form of one thing, picked by a value or a name (a question's, a layer's, a fixture's); Effect `Model`'s variants keep the library's word | S3 |
| added behaviour | a timeout, a cap, a retry, a fallback, a default, a guard, an option, a handled edge case | S20 |
| concrete harm; the owner's explicit instruction | a behaviour a test or a user sees go wrong (a lost or double write, a skipped check, a wrong answer, money unbilled), never a reader's convenience; an instruction recorded in the change with the rule it bends | A1 |
| process | a running program the system deploys (an API server, a worker); the lab's moves are "the lab's process" only outside the rules | S31 |

Process words (trunk, ladder, notch, ticket folder) stay in the process list; principle, idiom and
project fact are defined by L3.

---

## 3. CLAUDE.md lines

### 3.1 Principles that do nothing without a fact, and the words of their Applicability

| rule | the fact it needs | Applicability says |
|---|---|---|
| S15 dependencies-point-one-way | the order of folders and parts | "the order the project's instructions declare; with none declared, only the no-cycle clause holds" |
| S16 depend-toward-stability | each module's subdomain type | "where the project's instructions assign each module a type" |
| S14 files-sit-with-what-changes-with-them | folder names | "the folder names the project's instructions give" |
| S13 module-publishes-a-small-surface | the entries and their specifiers | "the entries the project declares" |
| R13 name-carries-its-role | the suffix list; the role table's local extension | "the project's closed list in its instructions" |
| R15, R16 | the project's defined words | "a word the project's instructions define" |
| R4 flow-commits-whole-or-writes-nothing | the one way to open a transaction | "through the codebase's one way to open a transaction, which its instructions name" |
| D4 storage-crossed-in-one-place | the one function per direction | "the shared function per direction the project's instructions name" |
| R6, R9 | whether an outbox exists; the queue topology | "until the project adopts an outbox, as its instructions say" |
| X5 backend-behaviour-proven-on-the-backend | the emulator | "or the emulator the project runs for it" |
| X8 case-owns-its-environment | whether the runner is concurrent | "where the runner runs a file's cases concurrently" |
| X12 test-support-lives-with-its-users | where shared support sits | "the shared test support place the project's instructions name" |
| E10 service-key-is-unique-by-its-path | the package scope | "the project's package scope" |
| A2 library-facts-from-the-pinned-version | where pinned sources sit | "the pinned copy the project keeps" |

### 3.2 The lines, by file

Each line: its id, the rule it serves (in brackets), the text, its source. Lines that today's file
already holds are marked **(kept)**. The capacity question (root ~94 asked against 40) is
readiness §3.3's and the owner's. This list holds only what a rule needs; §3.3 names the rest.

**`.claude/CLAUDE.md` (root, 11)**
- **C1** [S15] "Folders, outer to inner: `apps/` and `runtime/` → `application/` (modules in
  `core|supporting|generic/`, use cases above them) → `kernel/` → `packages/`. A part imports only
  parts at or inward of its place; each folder's `CLAUDE.md` gives its own row." (CC root; CA R1;
  CG PF-r6)
- **C2** [S15] "Alchemy is imported only in `runtime/`, and in `kernel/` and `packages/` by a file's
  subpath (`@alchemy.run/<pkg>/<Service>/<File>`) inside a static of a client's or a queue list's
  class." (CC; one home for `kernel/CLAUDE.md:14-16` and `packages/CLAUDE.md:9-13`)
- **C3** [S13] "From outside, a module, the use cases, a kernel part or a package is reached as
  `@app-template/<folder>` and its `/domain`, `/queues`, `/testing`, `/testing/e2e`; from inside, by
  `#<part>/…`, the kernel's by `#kernel/<part>/…`, test support by `#testing/<part>/…`." (CG PF-r7)
- **C4** [R13] "File suffixes, a closed list: `.model` `.util` `.port` `.service` `.use-case`
  `.events` `.queues` `.llm` `.table` `.entity` `.repository` `.client` `.http` `.middleware`
  `.mapper` `.handler` `.stack` `.template` `.app` `.resource` `.layer` `.command` `.test` `.e2e`
  `.test-fixture` `.test-util` `.test-fake` `.test-layer` `.test-setup`; entries keep `index.ts`,
  `main.ts`, `<app>.layer.ts`, `<app>.main.ts`." (DR §4 N1)
- **C5** [R16, R15] three lines of domain words that collide with a library's (CG PF-r1 to PF-r5,
  condensed):
  - "A Run is the work of answering one user message (`runs`), never a job or task; Effect's
    `run*` and `Transaction`'s `run` never take a Run as object. Its status is `queued` or
    `generating` (active, one per chat), `done` or `failed`; a chat's state is derived, never stored."
  - "A message is what the user or the assistant says in a chat; a queue message, a provider's
    message and an error's `message` keep their qualifier. The user asks, the assistant replies
    (never a response); a failed Run is retried by a new Run, a repeated call is `Effect.retry`."
  - "Context is what a reply sends the language model; Effect's `Context` keeps its name. A user is
    an anonymous browser recognised by its user secret, never an account or a session. A usage is
    one billed request; a usage recorder is no test recorder; a model is a domain model, the
    language model is `LanguageModel` or `llm…`."
- **C6** [A2] "Pinned sources: Effect `repos/effect` (start at `LLMS.md`; a v3 name in
  `migration/v3-to-v4.md`), Drizzle `repos/drizzle` (its skill `drizzle-kit/skills/drizzle/SKILL.md`),
  Alchemy `repos/alchemy`; another package in `<workspace>/node_modules/<pkg>`." (CC; CL; EC §3; TD
  fact 16)
- **C7** [X12, S14, X8] "Unit tests sit in a part's `__tests__/` mirroring its source, e2e in
  `__e2e__/` (a module's at `__e2e__/data/`), flows through the api in `apps/e2e`; shared support in
  the part's `__tests__/testing/`, e2e support in `testing/e2e`. Vitest runs a file's cases
  concurrently." (CX PF-R2; CG PF-r9; TD fact 11)
- **C8** [X9; RC §3 item 7] "A test file: imports, its constants and fixture variants, one
  `<flow>` effect, then `describe('<Unit>')` with a `describe('<method>')` each; a static group's
  test is `describe('<Group>.<fn>')`." (TD fact 5: 66 of 70 files)
- **C9** [X14] "The checks that refuse code here: `package.json` `exports`, Bun's isolated linker,
  `tsc -b` references, Biome with its GritQL plugin in `.misc/lint/`." (CG PF-r8)
- **C10** [E10] "A service's key is `'@app-template/<folder from the repository root>/<Name>'`." (EC §3)
- **C11** [X5] "The AWS emulator is floci, one `alchemy-floci` per machine; e2e runs only through
  `make test-e2e`, one run per tree." (TD fact 1; CT PF2; `runtime/CLAUDE.md:21-24`)

**`application/CLAUDE.md` (15)**
- **A1** [S14, S15, S13] "A module `application/<type>/<module>/`: `domain/<model>/` (`.model` with
  its errors, `.util` with its id and value schemas, rule groups `<model>-<kind>.ts`, ports
  `.port.ts`; `domain/index.ts` its model entry), `services/facade/` (what `index.ts`, its entry,
  exports) and `services/<model>/`, `data/` (entities and repositories of the tables it writes),
  `queues/` (`<module>.events.ts`, `.queues.ts`; entry `/queues`), `adapters/` (all I/O);
  `__tests__/` mirrors it (`/testing`). Only an entry is an `index.ts`. Inside: `domain/` ←
  `services/` ← `queues/`, `adapters/`." (CA A1; CX PF-A3, PF-A4; CG PF-a1)
- **A2** [S16] "Subdomain types: core `chat`; supporting `usage`; generic `user`, `identity`. The
  specifier `@app-template/application/<module>` names no type; the manifest's `exports` and
  `imports` map it." (CX PF-A1; CA A2)
- **A3** [S15] "`domain/` imports `effect`, another module's model entry,
  `@app-template/packages/schema` and `type-fest` for types, nothing else; never the kernel: a
  value its table declares, the model declares again." (CA E1; `application/CLAUDE.md:14-17` kept)
- **A4** [R13, the role table's local extension] "Roles here, by exemplar: `UserChatController`,
  `ChatAggregator`, `ChatStore`, `ChatMessager`, `ChatReplier`, `ChatTitleGenerator`,
  `LlmPriceRefresher`, `UserLlmUsageLimiter`, `UserLlmUsageMeter`, `IdentityAuthenticator`,
  `UserLlmUsageCalculator`, `ChatContextBuilder`. No role: a setting in `services/`, a package's or
  kernel part's `.client`, a script's `<topic>.service.ts`." (DR §4 S1)
- **A5** [S9, S10] "Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`), `<Model>Move`,
  `<Model>State`, `<Model><Value>` (`build`). A refused move is `<Model>StatusInvalidError { id,
  from, to }`, a defect. A move is written `<Model>Store.update(<record>, yield*
  <Model>Move.<move>(<record>, …))`: the store conditions the write on the status of the record
  the caller read." (TD fact 14; DS §4; CX PF-A8)
- **A6** [S6] "Aggregates and their one writer: chat's `Chat` with `Message` and `Run` by
  `ChatAggregator` (the chat's own fields by `ChatStore`); user's `User` with its credential by
  `UserStore.create`; usage appends each row alone." (CA A4)
- **A7** [R4] "A transaction opens only through `Transaction.run` (`packages/db`), piped on the
  writes or as the `Effect.fn`'s last argument; a `run` inside a `run` is a savepoint of the outer
  one." (CX PF-A7; CD PF7)
- **A8** [D4] "A service codes rows only through `RowCodec` (`packages/schema`: `decodeOne`,
  `decodeMany`, `makeInsert`, `makeUpdate`, which renews `updatedAt`); `SchemaCodec` is never called
  at a service." (CX PF-A6; TD fact 17)
- **A9** [R9, R6, S17] "Every queue message is an event with a queue of its own, carrying ids only;
  another module's listener runs inside that event's one handler; no command message and no outbox
  until the owner says so, so a send lost to a crash after the commit is the accepted gap." (CX
  PF-A9; DR §4 H3; CG Q4)
- **A10** [S7] "Split at the queue: the api's `<Model>Messager` stores a command and sends its
  events; the worker does each event's work in a service of its own." (CX PF-A10)
- **A11** [X16, X12] "Test support: a double is its class's static `layerTest`; a model's real
  services over doubles `layer<Model>Test(…)`; a recorder `record<Thing>()` → `{ …, layer }`, a
  repository's `record<Entity>Writes(…)`; `Transaction.layerTest`; `packages/testing` holds
  `assertSchemaEquals`, `epoch`, `isUuidV7`." (CC; TD facts 3-8)
- **A12** [S1] "`ChatAssistant` (`adapters/`) holds every call the chat makes to the language
  model, a method per output, so its prompts and settings sit in one file; no port in front of it."
  (CX PF-A11: without it S1 read alone splits it)
- **A13** [S32, S31] "A per-stage setting is a service beside the unit that reads it, its layer
  `layerFromConfig`, left open by every service layer and provided by the process's composition
  root." (EC §3; RC F5)
- **A14** [S18] "The first use case creates `application/use-cases/<module>/<verb>-<object>.use-case.ts`,
  its manifest lines and its Biome override; none exists yet." (CA A7; CX PF-A12)
- **A15** [E1] "The assistant holds one `LanguageModel` per purpose and rebuilds each request from
  the database: `effect/ai`'s `Chat`, `Model`, `ResponseIdTracker` and `AnthropicConfig` are left
  out on purpose." (CD PF11: without it E1 flags the assistant, CD D6)

**`kernel/CLAUDE.md` (9)**
- **K1** [S15] "Parts in order: `/config` and `/data` at the bottom, `/data` importing no part;
  `/llm` above them through `/config`'s entry. `data/`'s tests and e2e take of the kernel only
  `/config`." (CA K1, K3)
- **K2** [S6, S11] "One data layer for every module: every table, with foreign keys across modules,
  in `kernel/data` and the `public` schema; never a schema or typed Drizzle per module. A table is
  `data/<topic>/<entity>.table.ts`, in `relations` when a relational query reads or nests it; its
  entity and repository sit in the module that writes it." (CX PF-K1; CA K2)
- **K3** [D5, S5 (RC F10), T1] "`<Name>Entity` with its `Where` and `Set`, `<Name>Repository`; an
  entity file's shaping values are statics of `<Name>Statement` (`setColumns`, the columns an update
  writes, the repository's own check; `buildEntity`) and, over a bucket, `<Name>Object`; orders share
  `EntityOrder`. drizzle-kit reads only `kernel/data/*/*.table.ts`." (CX PF-K2; CD PF6; TD fact 12)
- **K4** [D10, D4, D5] "A repository's where is Drizzle's filter, its key required by `Keyed` (one
  member per key); `Where.encode` builds it from a service's where (none → `{ isNull: true }`, a
  list → `{ in }`, a range → `{ gte, lte }`, a `DateTime` → a `Date`), `DbFilter.encode` renders it
  for a core-builder statement." (CX PF-K3; TD fact 18)
- **K5** [D1] "Constraint names `<table>_<columns>_<kind>`: `_check`, `_unique`, `_fk` for a key over
  a pair, `_index`, `_<predicate>_index` for a partial one; a one-column foreign key keeps Drizzle's
  default." (CD PF1)
- **K6** [R10] "The schema changes only through `make migration NAME=<name>` (`migration.sql` with
  `snapshot.json`); until a deployed database holds data the migrations stay one `init`,
  regenerated; no app migrates at startup." (CD PF2-PF4)
- **K7** [S4] "`FileRepository` and `FileEntity` are kept unwired on purpose until the attachments
  design declares a bucket." (CX PF-K4)
- **K8** [S32, S5] "A `Config` two places read is declared once in `config/`; a value the stack
  hands a process is a static of `AppEnv` over `AppEnvKey`, read from `.alchemy/app.env`; one the
  stack and the scripts read of `.env` a static of `AlchemyStage`." (CT PF13; CX PF-K5)
- **K9** [E11, S30] "`LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY`,
  `layerClientFromKey` takes it, for tests; `LlmUsageMeter.Class` is the generic meter a module
  extends under its own key." (CX PF-K6)

**`apps/CLAUDE.md` (7)**
- **P1** [S31] **(kept)** `apps/CLAUDE.md:8-13`: an app's layers are `<App>App` in `<app>.layer.ts`;
  `layer` leaves open what only the host knows; `<app>.main.ts` adds only what its composition root
  owns.
- **P2** [S15] "Only an app's `<app>.layer.ts` imports `@app-template/kernel/data`; `apps/queues`
  imports only modules' entries and `/queues`, model entries, `/config` and `packages/aws/queue`."
  (CA P1)
- **P3** [E11 (RC F4)] "A middleware's layer is a constant `<Name>Layer` in
  `<folder>-middleware.layer.ts` of the api's folder, as the contract's check refuses the module
  entry it reads." (CA P3; EC §3)
- **P4** [E13, R19] "An error's status sits on its class (`httpApiStatus`); a class without it, or
  with it misspelt, serves `500` and passes tsc, so each listed error has a handler test of its
  status." (`apps/CLAUDE.md:28-30` kept; CX PF-P1)
- **P5** [R1] "A group whose every endpoint needs a user joins `Api`'s first `.add(…)`; otherwise the
  second, with `.middleware(IdentityMiddleware)` per endpoint: a middleware reaches only groups added
  before it." (CA P2; CX PF-P2)
- **P6** [S32, D12] "A process's `<App>App.layerProcess` reads what the stack hands it through
  `AppEnv` of `kernel/config`; a Lambda reads its bindings." (CT PF9)
- **P7** [T1] "An app class's statics are bundled whole into every Lambda: a host-only import (Bun's
  server) stays off the class; `<App>App` statics and the `<App>AppLambda` constant." (CX PF-P3; DR
  §4 G1)

**`runtime/CLAUDE.md` (2)**
- **RT1** [D11, D12] "A Lambda's init builds on `<App>App.layer`, never `layerProcess`; the apps run
  as Lambdas under `MODE=stack` and on a deploy, as processes under `dev` and `local`." (CA E4; CC)
- **RT2** [R10] **(kept, extended)** `runtime/CLAUDE.md:30-33` (a changed logical id replaces the
  resource with its data), plus "an SQS queue and its dead-letter queue are declared only through
  the `SQSQueue(queue)` template." (CX PF-T3)

**`packages/CLAUDE.md` (1)**
- **G1** [S15] "A package imports only those below it: `schema` lowest, then `db`, `aws`, `ui`;
  `testing` is test support over `schema`." (CA G1; the order is inferred from imports, CA Q2, the
  owner confirms)

**`scripts/CLAUDE.md`**: no new line. Its review-only import row (`:14-20`) stays for S15, and
CC §1.3's trims apply.

### 3.3 Also asked by the covers, needed by no rule

These are facts of the project an agent acts on, but no rule's text waits on them. Their home is
the file named; their order of cut, if the owner keeps the 40-line limit, is readiness §3.3's.

- root: commands through `make`, one unit file by vitest, never `bun test` (CC, CT PF1); a
  dependency's `tsconfig` reference, Bun's two pins, `make vendor-<lib>` (CT PF4); a target runs in
  its own tree (CT PF3); `.env.example` (CT PF5); catalogs (CT PF6, optional); Effect-native
  first, DDD in Effect's forms, every resource from the stack (CM §3); stop and ask before a
  destructive command (CC); `make review-rules` (CL); kept: the lab trigger, `main` by squash,
  plugin paths, English.
- application: `billTo` over every billed call (CD PF10); which read takes the relational query
  (CD PF5); `services/` take tables by name (CA A5); a sending service's own Biome override (CA A6).
- apps: handlers' files and `AppQueues` (CA E2), the web's feature folder and imports (CA E5, E6;
  CT PF10), `apps/e2e`'s aliases (CT PF11).
- runtime: one stack, its modes (CX PF-T1); the master password (CX PF-T2); the static graph's
  imports (CA E3); a worker per queue (CG PF-rt1); a bucket's multipart rule if P11 picks a fact
  line (CC).
- packages: a new package's manifest lines (CT PF12).
- elsewhere: the CI-matrix coupling as a `Makefile` comment (CT PF14); dev reload near 0.35 s
  (CM U1, `apps/`).

---

## 4. Fixes owed

The home rule after allocation, and the change. "Later" marks a code mismatch that goes to the
ticket's Later list (No-go: no code change). Code places are RC's or RD's, not re-read.

### 4.1 RC: findings against accepted code made by a rule's wording (F, 15 instances)

| id | unit | home | change |
|---|---|---|---|
| F1 | #1, #23 `list(userId)` | R14 | reads bullet: "`list` takes no where: every record, those of the one user it is given, or a browsed page; a read over a where is `getMany`" |
| F2 | #2 `answer` | S26 | Applicability: "a step that carries plumbing of its own region (interruptibility, a transaction) is declared apart, however few its callers" |
| F3 | #2, #19 `ReplyChatWhere`, `AggregateChatWhere`, `AggregateChatComplete` | R12 | **(owner, P4)**: the code's naming written in |
| F4 | #4 `ChatHandler` | E11 | Applicability: "a layer a framework's builder returns for a group or a middleware declared elsewhere is a constant named for its role there (`OrdersHandler`)" |
| F5 | #8 root provides `layerFromConfig` | S31; S32 | S31 Applicability, the list of what stays open: "an implementation the process picks, a platform service, a client, a per-stage setting: open in every construction over them; the composition root provides them". S32's per-stage bullet: "a setting declared beside the unit that reads it, whose own construction reads it from configuration". The reason (a stage's values are the root's) comes back with fact A13 |
| F6 | #9 `LlmClient.layerClientFrom…` | E11 | Requirement: "a library client's layers are statics of a class of ours named for that client, one per source of its settings (`GatewayClient.layerFromConfig`, `.layerFromKey`)"; the "declared elsewhere" constant clause stays for ports and middleware only, in E11 alone |
| F7 | #16 the read-then-ask order asserted | X2 | handler bullet: "a handler: the status, the headers, the shape on the wire, and, where it reads the record before its call, that read and what it passes on" |
| F8 | #18 `resolve` then `reset` | R1 | "at most one read before that call: the read that resolves what the caller names, a record by the user it belongs to or a command's target" |
| F9 | #19 `runs.update(started, yield* RunMove.complete(...))` | S24 | "a value read by one call alone may be yielded inside that call's argument; the call's subject never is"; the reason sits in S10 and fact A5 |
| F10 | #21 `setColumns` | S5 | Applicability: "a narrower list a lower layer keeps as its own check (the columns a write may set) is no copy"; the names in fact K3 |
| F11 | #23 `{ id: where.id, userId: where.userId }` | D4; R12 | D4: "the crossing function takes the where as it is: nothing between the service's where and the storage's filter copies, picks or tests its fields"; R12 keeps "a caller writes the where as a literal of the fields it filters by" |
| F12 | #24 five `*Where` exported with no outside reader | S13 | Applicability: "the types a published method takes are published with it" |
| F13 | #25 `RunFailure`, `RunUsage`, `runStatuses` | S5 | "…a test compares the copy with its source, where no type check or decode between them compares them"; probe P3 decides whether `RunStatus`/`runStatuses` is a Later line |

### 4.2 RC: the rule is right, the code drifted (D, 2)

| id | unit | home | change |
|---|---|---|---|
| D14 | #20 comments carry "roadmap 39", `active-runs-hardening` | S19 | none; Later: the two comments lose their ids |
| D15 | #12 `SchemaCodec.encode` beside `encodeRow` | R16 | none; Later: one form in the file |

### 4.3 RC: rules read two ways (S, 16 items, 17 instances)

| id | unit | home | change |
|---|---|---|---|
| S16 | #3, #22 checks untraced, moves traced | E5 | **(owner, P1)**: the criterion written as the code has it |
| S17 | #20 wrap's `ask`, `retry` untraced | E5; E16 | E5 Applicability: "a wrap's own implementation of an operation adds no span; the step it adds does"; E16 loses its span bullet |
| S18 | #1 `Partial<Pick<Chat,…>>` | R12 | "new or changed fields: a `Pick` of the update variant's fields, or of the model's where the variant holds them alike" |
| S19 | #2 `.pipe(Effect.flatMap(complete), Effect.onError(...))`; #16 | S25 | Applicability: "a group of steps that one plumbing serves whole is one expression with that plumbing on it" |
| S20 | #5 `Effect.onErrorIf` for an interrupt | E15 | after probe P4: Applicability "an interrupt, which no catch or tap sees, is logged where it is seen"; if P4 refutes the code's comment, the clause goes and #5 is a Later line |
| S21 | #6 `Model.Sensitive` on `failure`, `usage` | D9 | "for a field the API may not serve, a secret included: `Model.Sensitive`" |
| S22 | #8 `Api*Layer` constants | E11 | "a part a test recomposes is a constant beside the class" |
| S23 | #11 plain picks | X11 | Applicability: "a business rule typed over a pick of fields takes plain values in its test, no fixture" |
| S24 | #12 the inserted row asserted field by field | X1 | "never … the code restated (a wiring, a constant, a log's wording)"; "what a write hands its boundary is no mapping restated" |
| S25 | #13, #16 tuples | X10 | **(owner, P8)** |
| S26 | #14 "each column as written" | X5 | Requirement: "a repository's round trip of its rows is our code, tested on the backend" |
| S27 | #15 the user message asserted | X10 | Applicability: "a failure's text that the requirement names (a message a user reads) is asserted beside its class" |
| S28 | #17 `Database` class | R13 | Applicability: "a resource a deployment stack declares is named for its role in the system (`Database`, `Uploads`); its file's suffix says it is a resource" |
| S29 | #21 one `Keyed` where over three keys | D5 | "reads by either of several keys take one where type whose members each require one key" |
| S30 | #22 `ensureRunMove`, `move` unexported | S26 | **(owner, P3)** |
| S31 | #24 `ChatAssistant` in the entry | S13 | "the services others call, or an implementation a process provides" among the kinds of reader |

### 4.4 RD: the replayed disputes that failed (9)

| case | home | change |
|---|---|---|
| A12 a wrap that is the only closed layer | E16; S31 | E16's example builds the wrap on `Layer.provide(this.layerNoDeps)` and closes it in `layerWith…`; its Requirement: "no closed construction of the unwrapped service stays". S31 holds the requirement, E16 the form |
| A13 the span on a wrap's methods | E5; E16 | as S17 |
| O6 a limit: a wrap or an edit of `make` | S2; R13 | S2 Applicability: "a check that refuses work for a reason outside the unit's own records (a quota, a budget, another module's answer) is never the unit's own purpose"; R13's `Messager` row: "runs the command's own checks" |
| R10 a used-once helper beside its flow | S26 | **(owner, P3)** |
| R4 a span named apart from its variable | E5 | **(owner, P2)** |
| A16 an absent key | E3; E1 | E3: "by `UndefinedOr.map`, never a ternary on `undefined`"; E1 Applicability: "a branch on a `null` a library returns stays a ternary" |
| O8 the owner's instruction against one rule | A1 | Subject: "a choice two rules settle differently, or an explicit instruction of the owner against a rule"; Requirement: "the instruction, recorded in the change with the rule it bends and its cost, stands; a reviewer does not flag it". In `always`, so the commit reviewer holds it |
| O12 a binding fact of one application | L2; L3 | the owner's word of 2026-12-16 settles it (`lab.md:202-211`): L3 Applicability "a fact of one project is no rule: it is a line of the project's instructions for the folder where it binds"; L2 names that `CLAUDE.md` as its home. RD's "marked project rule file" is not taken |
| A23 a process's lines in the implementer's commit | P2 (process) | Applicability: "an author is who made the change a reviewer judges; the lines a process writes about it go where the process says" |

Also from RD: **A4** → R4 holds "one transaction of this module"; D7 says only "opens none". **A19**
→ E1's Applicability excludes test assertions. **B1 risk** → A1 defines concrete harm (§2.2). **A8
latent** → R9: "each listener, the function a handler runs for one module's work, is named for that
work"; a handler is named by R13 (the message's or the shared work's name, both true).

### 4.5 Pulls and examples the replays and covers found beside the counted findings

| id | what | home | change |
|---|---|---|---|
| X-1 | RC §1: E14's Applicability exempts a verified inconsistency (sweep #2, #30) | E14 | the exemption goes **(owner, P6)**; the three errors without a `message` getter are Later lines |
| X-2 | RC §1: "0 `flatMap` on a `yield*`" rests on a single-line grep; `chat-replier.service.ts:78-79` has one | S24, S25 | no "the code agrees" claim stays in a Purpose; S19's clause (§4.3) covers the site. L1.4 re-checks every fit claim against `code-sweep.json` with multi-line searches (readiness §2.7) |
| X-3 | D2's own example ("a record's state taken from its newest child") is the one case its Applicability keeps derived, and "state" is S9's derived word | D2 | example → "an order's total of its lines"; the Applicability keeps "a value a model function derives from the one row its read already nests stays derived" |
| X-4 | CD D1: D2 asks a column for a record's child ids, which R3 forbids | D2 | CD W3 (folded, §1.1) |
| X-5 | readiness §2.8: absolute words where a narrower rule takes a case | E5, X1, S24, D4, R1, S13, R14, S19 | "a service's method always does" (E5) → the criterion; "never a field-by-field mapping" (X1) → S24 row; "never inside out" (S24) → F9; "no call site … rebuilds a where" (D4) → F11; "at most one read … by its owner" (R1) → F8; "gains a name only when an outside reader takes it" (S13) → F12; "`list` … with no filter" (R14) → F1; "none by default" (S19) → P5. L1.4 sweeps every other always/never/every against the narrower Subjects |
| X-6 | readiness §2.8, CL defect 7: Subjects name where the thing belongs, not where it breaks | S7, R1, S6, S9 | S7's Subject names handlers and use cases (which may not order a module's calls); R1's names every unit below a handler (which may not know its caller); S6's names any code reaching a kind of record; S9's names the record owner and the model (which may not hold a rule) |
| X-7 | the transport example `buildApiOrder` against the owner's rejection of `buildApi<Model>` (`lab.md`, checked by grep) | R1 | example `OrderMapper.build(order)` (A14, already in DR's text) |
| X-8 | R15's example `isValid(order): string[]` → `findOrderProblems` used a verb in no list | R15 | example `getProfile()` → `getProfile()` and `touchLastSeen()` (already in DR's text; DR P26) |
| X-9 | CD D6: E1 would flag the assistant's own history over `effect/ai`'s `Chat` | E1 | none in the rule; fact A15 |
| X-10 | CT D1: X1's "never … a wiring" refuses the journey `tooling.md:135-136` keeps | X1 | CT W1's journey clause (folded) |

### 4.6 RC §3: what the code follows and no rule explained (10)

| # | requirement | home now |
|---|---|---|
| 1 | checks untraced, moves traced, a wrap's added step traced | E5, **(owner, P1)** |
| 2 | a move as `Store.update(record, yield* Move.x(record))` under the status read | S10 (reason), S24 (F9), fact A5 |
| 3 | `Struct.pick(set, setColumns)` in the repository | S5 (F10), fact K3 |
| 4 | per-stage settings open, provided at the root | S31, S32 (F5), fact A13 |
| 5 | a library client's layers are statics of our class | E11 (F6), fact K9 |
| 6 | an exported schema has a type of the same name | the neighbour: R16 ("a new type takes the form its neighbours have"); no rule (chat 12/0, usage 8/0, kernel 14/0) |
| 7 | the test file's `describe` layout | fact C8 |
| 8 | a copy gets a test only where no type or decode compares it | S5 (F13) |
| 9 | the HTTP group untraced, each endpoint `Effect.fn('<Group>Handler.<endpoint>')` | E5, **(owner, P1)** |
| 10 | one-line docs on exports | S19, **(owner, P5)** |

---

## 5. Pending the owner

Each point: the rule as today's accepted code does it (what L1.4 writes), and the alternative the
owner may flip to, with what flips.

| # | point | the rule as the code does it | the alternative | what flips |
|---|---|---|---|---|
| P1 | tracing criterion (E5; EC open 1, RC S16, §3.1, §3.9; TD spans per kind) | "`Effect.fn('<Owner>.<name>')`, which opens a span, for a service's method, a handler group's endpoint (a constant endpoint takes none) and a status move; `Effect.fnUntraced` for a check, a helper and a wrap's own implementation of an operation, whose added step alone is traced" | (a) LLMS.md's words, "when tracing is useful": two agents differ; (b) "a function another module calls is traced": a new decision | under the code's form one of the two sites of sweep #84 (`queue-poll.ts:101` untraced, `app-env.ts:98` traced) is a Later line |
| P2 | a span named apart from its variable (E5; RD R4) | "the span's last segment is the function's name; where a function implements an interface's method under a local name for its own act, the span takes the method's name (`const record = Effect.fn('Meter.billTo')`)" | span = variable always, `record` renamed `billTo` | 1 site, `user-llm-usage-meter.service.ts:37` |
| P3 | a used-once helper beside its flow (S26; RD R10, RC S30) | "a step used once stays in its flow, or is an unexported function declared right beside it in the same file, named for what the step does; a piece of a business rule leaves the flow under a name: exported, a static of its kind's group; unexported, a function beside the group" | (a) inline only: statements, or a named function expression in the pipeline | under (a) `worktree-setup.ts:6,36`, `stage.service.ts:64,72` and `run-move.ts`'s `ensureRunMove`, `move` become findings, against two recorded rejections |
| P4 | filter names (R12; RC F3) | "the record owner's filter is `<Model>Where`; a narrower filter one of its methods takes is `<Model><Method>Where` (`OrderCountWhere`); a role service's own filter is named for the aspect its class adds, `<Aspect><Model>Where` (`ShipOrderWhere`)" | only `<Model>Where` and `<Model><Method>Where` | four types (`AggregateChatWhere`, `ContextChatWhere`, `ReplyChatWhere`, `TitleChatWhere`) become Later renames |
| P5 | one-line docs on exports (S19; RC §3.10) | "an exported declaration may carry a one-line doc in the domain's words that says what its name and types do not; a doc never restates the name; inside code a comment says why" | (a) "none by default" (today's text); (b) "every exported declaration carries one" | (a) flags the 65 of 97 in chat and 74 of 97 in runtime that have one; (b) flags the 32 and 23 that do not; the code's "may" flags none |
| P6 | the fitted error exemption (E14; RC §1) | no exemption: "an error class overrides `message` with a sentence naming its key, a wire error included; a `Data.TaggedError` that carries only text takes it as its `message`". The code's majority does so; sweep #2 and #30 mark the three without a getter as verified drift, so this point follows the majority, not the three | keep the basis's line "a wire error that a handler returns and no tail logs is read by its client alone" | with the exemption the three are correct and the next wire error may drop its getter; without it they are Later lines |
| P7 | the record of a kept edge (S15, S16; CA d3, CX Q2, CC Q3, CX D5) | "an edge against the order stays only where the project's instructions for the importing folder name it and why", as `scripts/CLAUDE.md:14-20` names the scripts' lazy imports today | a `Decision:` paragraph of the change that adds the edge (CX Q2) | under the alternative a reviewer of a later change cannot see the record; under the code's form each kept edge costs a `CLAUDE.md` line |
| P8 | tuples in an assertion (X10; RC S25) | "an expected value names its parts; a tuple a test helper returns in its documented order may stay a tuple (a log line as level, message, ids)" | forbid bare tuples outright | `reply-to-message.handler.test.ts` and `chat.handler.test.ts` become findings |
| P9 | whether the glossary binds (R15, R16; CC Q2, CG Q1) | not code: "a word the project's always-loaded instructions define means only what that line says; a word list in a document read on demand binds nothing"; the colliding domain words become fact C5 | the glossary binds | its 27 domain entries need an agent-loaded file, over any `CLAUDE.md` limit |
| P10 | the outer-site provide (E12; DS hand-off) | dropped: every closed construction provides its own (S31), and Effect 4 builds one layer once per memo map (TD basis, `repos/effect/migration/layer-memoization.md`); not checked against a site where two readers at two depths share one layer | E12 Applicability: "a layer two readers at different depths need is provided once, at the outer site" | the alternative flags closed `layer`s that each provide a shared dependency |
| P11 | a store's own expiry (D11; CD W8, CD Q2) | no code: no stack declares a bucket today; CD recommends the clause "a resource a store keeps open past a crashed process also gets the store's own expiry" | a line in `runtime/CLAUDE.md` | nothing in the code |
| P12 | `modelling-follows-the-subdomain-type` (CX §4, Q1) | not code: a new rule in `principles-structure` | a sentence beside the subdomain line A2 | nothing in the code |
| P13 | `screen-ranks-its-elements` (CM §2, Q2) | not code: a new rule in a `ui` folder, loaded on the web's files | the memory stays, reaching no implementer | `apps/web` is one page |
| P14 | `drizzle-descending-index-states-its-null-order` (CD §3, Q1) | the one index has `.desc().nullsFirst()` (`kernel/data/chat/chat.table.ts:38`): a Drizzle idiom in `data-and-deploy` | a line in `kernel/CLAUDE.md` | nothing in the code |

**Confirmations of choices the research settled** (readiness §2.12; each written as recorded):
- **C1** A38: a helper the cases of one file share stays in the file, and moves at the second (X12).
- **C2** A1: an owner-wide count is read before the transaction, its overshoot accepted (R4, R5).
- **C3** the forced copy is compared by a test, not asked about (S5).
- **C4** the role table stays inside R13; the project's line A4 holds only exemplars and carve-outs.
  The alternative splits it: the rule keeps the structural rows (`Controller`, `Aggregator`,
  `Store`, `Messager`, `Replier`) and A4 takes the rest.
- **C5** R3 `record-written-by-its-producer` and R11 `nested-route-is-the-link` are general, though
  each came from one situation.

Outside rule text and outside this allocation (readiness §6): the root's capacity, where the
process rules live, the Rules-pass split, who edits rule-file names in agents and lint messages.

---

## 6. Merges for a smaller set

The test for a merge: the two rules answer one yes/no question about one thing in a diff (one is a
case, a restatement or a definition of the other), so the merged Requirement is one sentence with
at most a list of cases, and every clause of both survives. A merge that would make one trait ask
two questions a diff can answer apart is refused, because the form asks one requirement per rule.

| # | pair (readiness §1.3) | verdict | why | rules |
|---|---|---|---|---|
| 1 | DS ordered-flow-has-one-coordinator + DR cross-module-flow-has-one-orchestrator | taken → S18 | one requirement, one scope | −1 |
| 2 | EC library-api-checked-at-its-source + TD library-facts-from-the-pinned-version | taken → A2 | one requirement, worded twice | −1 |
| 3 | EC layers-are-statics-of-their-service + DR effect-layer-names | taken → E11 | one requirement, and both carried F6 | −1 |
| 4 | DS business-rule-is-pure + TD model-rules-beside-the-model (+ status-move as its Applicability) | taken → S9; the status-move part **refused** | one question, the form a business rule takes; "a pure function" was in both. Status-move keeps requirements of its own (one table of moves; a refused move a defect; a user's refusal a typed check before), and an Applicability may not carry a requirement | −1 |
| 5 | DS one-owner-per-record + DS aggregate-has-one-writer | taken → S6 | one question, which unit writes this record; the aggregate is a row of the answer; its transaction sentence goes to R4 | −1 |
| 6 | DS wrap-or-compose-by-who-needs-it + DS guard-wrap-names-every-operation | taken → S2 | one guarantee, nothing reaches the inner unit without the behaviour, neither a holder nor an operation added later | −1 |
| 7 | DS comment-says-why + DS workaround-is-labelled | taken → S19 | one Subject, a comment; the marker is the form of one permitted kind of "why" | −1 |
| 8 | DR concurrent-rule-is-a-guard-in-the-write vs its restatements in DS method-applies, TD write-names, update-writes, invariant | taken as a dedupe; dropping DR's rule **refused** | R5 keeps "no lock, not even a row lock a read takes" and the overshoot, which have no other home; the four lose their restated clause (§1.2) | 0 |
| 9 | DR argument-shapes-derive-from-the-model + TD service-where-is-model-values | taken → R12 | one Subject, the types a service's method takes; the caller's literal homed here | −1 |
| 10 | DR effect-delivery-tail-ends-by-tag into EC log-recover-annotate-apart | taken → E15 | the `Effect.ignore` clause was in both; a delivery tail's catch by tag is E15's recovery bullet, scoped to a delivery | −1 |
| 11 | EC error-channel-holds-what-callers-settle + EC error-type-is-exactly-what-it-raises | taken → R17 | one question: does the error channel hold exactly the failures some caller settles | −1 |
| 12 | EC service-only-for-what-the-context-gives + EC no-interface-before-a-second-implementation | **refused** | two questions a diff answers apart: whether a unit is a service, and whether a second declaration stands in front of a service. A port over a single implementation breaks only the second; a constant made a service breaks only the first | 0 |
| 13 | DS module-publishes-a-small-surface + DS entry-per-kind-of-reader | taken → S13 | one question, what each entry publishes and to whom; RC F12's pull closes inside one rule | −1 |
| 14 | EC step-used-once-stays-in-its-flow + DR operations-grouped-by-meaning's used-once clause | taken as a clause move to S26; the whole-rule merge **refused** | the clause had two homes. The rules' Subjects differ: where a used-once step is written, and where an exported function lives. A merged trait would ask both | 0 |
| 15 | DR name-carries-its-role + DR service-named-by-its-role | taken → R13 | one question, does the name carry its role from the closed list; the role table is that list for services, its verbs column part of the lookup | −1 |

Taken: 12 of the 15 reduce the count (3 duplicates and 9 more); 1 refused (12); 2 are clause moves
(8, 14). Readiness's estimate was "each about −1, about −12 in all"; this gives −9 beyond its 118.
Each taken merge waits on L1.4's re-replay of its cases.

**The resulting count**

| folder | rules | from |
|---|---|---|
| always | 3 | A1-A3 |
| principles-structure | 32 | 20 from design-structure (+ behaviour-only-as-asked, + TD's model rules and DR's cross-module flow merged in), 12 effect-core principles |
| principles-roles-naming | 20 | 16 from design-roles-naming (+ TD's service where merged in), 4 effect-core failure principles |
| effect | 17 | 15 effect-core idioms (+ DR's layer names and delivery tail merged in), DS's wrap idiom, DR's commit-to-send |
| typescript | 2 | DR's two language idioms |
| tests | 18 | 16 from tests (12 principles, 4 Effect idioms), DS's test-support imports, WF's check change |
| data-and-deploy | 12 | 8 data principles, 2 idioms, the scope rule, WF's Alchemy idiom |
| **seven folders** | **104** | |
| rules-for-rules (L2) | 5 | WF |
| **in `.claude/rules/`** | **109** | (112 with the three optional) |
| process, out of the rule set | 10 | WF |

Check: 130 basis rules + 1 new − 12 merges = 119 homes; 119 − 10 process = 109.

---

## Evidence

- Every input file read whole this session (Read and `cat`), `cover-decisions.md` in two parts.
- `git rev-parse --short HEAD` → `1d75635821`.
- Rule counts: the five bases' section 1 counted by hand against each basis's own total (DS 26,
  DR 23, EC 33, TD 30, WF 18 = 130), and §1.3 maps each name once.
- The 95 clauses: readiness §1.2's five lists checked item by item against §1.1's last column.

## Unverified

- No re-replay ran on this allocation: whether the 9 extra merges and the §4 changes leave
  accepted code with no false finding is L1.4's next run.
- The folder criterion for effect-core's principles, the eighth home and "use case" as the one word
  are my calls; the owner or L1.4 may move them without changing a requirement.
- Probes P1-P4 of readiness §6 were not run; F13 (P3) and S20 (P4) rest on them.
- P10's code form rests on the TD basis's reading of Effect's memo map, not on a site found in the
  code.
- The `CLAUDE.md` lines are drafts from the covers, shortened; their line counts were not measured.
