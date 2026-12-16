# Basis, top-down: group effect-core

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Read-only over `/Users/v/lab/app-template`
(branch `docs/rules-cleanup`). Inputs: the 12 rule files of the group (754 lines, 59 `###`
blocks: `grep -c '^### '`), `matrix-effect-core.md`, `portability-effect-core.md`, `merged.md`
(A7, A12, A16, A17, A18, A19, A20, A21, L6; B1), `code-chat.md`, `code-kernel-data.md`,
`code-processes.md` (convention tables).

**In short.** 10 rules (6 principles, 4 Effect idioms) yield all 59 blocks: 31 absorbed by one
rule, 21 by a combination of two, 2 are project facts, 5 dropped. Every worth-A/B requirement
is kept except one binding clause of `layer-variant-is-a-static` (a project decision, see
"Not covered"). The 5-9 target is missed by one: the group spans four independent concerns
(using the library, the shape of a flow, wiring, failures), and each holds A-worth requirements.

---

## 1. The basis

Neutral examples only (`Order`, `Payment`); no path, no link, no rule names another.

### 1. library-read-at-its-source  (principle)
- **Subject:** a library construct a plan or code relies on: an API it calls or names, or a
  construct a new abstraction imitates (a registry of handlers, a builder, a family of errors, a
  client).
- **Requirement:** it is read in the source of the installed version, or that version's own
  docs, before it is written down, never recalled; a new abstraction others plug into names the
  library construct nearest to its problem and copies its mechanisms (what it brands, what it
  refuses at compile time, which context it captures at build and which per run, what its error
  says when a piece is missing, what it provides itself) or states why it departs.
- **Applicability:** every third-party package, whatever its version; most of all one whose
  major version is newer than common knowledge. The precedent search does not apply to a
  function over one value.
- **Purpose:** an API recalled from an older major version compiles into wrong behaviour or
  fails late, and a precedent copied by name only reopens the holes its mechanisms close.

### 2. library-module-before-hand-rolled  (idiom: Effect)
- **Subject:** code over a value, or for a purpose, that an Effect module already names.
- **Requirement:** it calls that module: the one named for the value's type (`Array`, `String`,
  `Struct`, `Option`, `DateTime`) or for the purpose (`Predicate`, `Filter`, `Match`, `Order`,
  `Equivalence`, `Reducer`, `Result`, `Formatter`, `Types`, `Effect.forEach`,
  `Effect.filterOrFail`, `Effect.fromOption`), never native code that rebuilds it: an
  accumulator loop or `reduce`, a spread that appends or rebuilds a nested object, filter then
  map, an `Option` unwrapped by hand, a `for` around an effect per element, `JSON.stringify` in
  a log, a hand-written utility type.
- **Applicability:** code written with Effect. A lone default stays `??`, one null branch a
  ternary; a generator may return early on `Option.isNone`; where no module holds the purpose,
  native code stays.
- **Purpose:** what the library holds, tested and named, is not written again, and the
  function's name tells the reader the purpose.

### 3. schema-defines-the-value  (idiom: Effect Schema)
- **Subject:** a value with rules (an invariant, a brand, a closed set and its subsets, a
  default, whether it may be absent) or one that crosses a boundary (a row, the wire, a queue
  message, a setting).
- **Requirement:** each rule and its encoded form are declared once on the value's schema, and
  everything else derives from it: the constructor, each decode at the boundary, a subset picked
  from the set (`Literals.pick`), the type, sameness (the schema's equivalence); never a check, a
  brand, a list, a default, a comparator or a nullable spelling written beside it.
- **Applicability:** a value that crosses no boundary and has no rule needs no schema: an error
  that never leaves the process is a plain tagged class. `null` exists only on the encoded side;
  decoded, an absent stored value is an `Option`.
- **Purpose:** the constructor and every decode enforce one definition, so a value that breaks
  a rule is refused at the boundary, never deep in a flow.

### 4. contract-states-exactly-what-crosses-it  (principle)
- **Subject:** the type of a contract other code depends on: a function's parameters and
  result, a service's methods and shape, the inputs a layer leaves open, the shape a client
  receives on the wire.
- **Requirement:** it states exactly what the consumer gives and gets and nothing wider: the
  smallest whole value the unit reads; each failure it can raise, as a named type; each
  requirement the consumer must provide; an input the consumer may leave out as an absent key, a
  value always present as required; no effect around a result that cannot fail, no field nobody
  reads, no `unknown` or `any` where the type is known, no internal detail the consumer must not
  see. A function another module composes states its result type.
- **Applicability:** a helper used in one place, or a function whose type another API checks
  where it is used, stays inferred. A unit that implements a shared shape (a wrapper over a
  service) declares the shape's failures, which may be wider than its own body raises.
- **Purpose:** a change in a body that changes what callers must handle fails at the unit, not
  at a caller in another module, and any caller holding the value it reads can call it.

### 5. flow-reads-in-run-order  (principle)
- **Subject:** the body of a function made of steps, and the plumbing around a step (encoding,
  error mapping, retries, logs, transactions, tracing).
- **Requirement:** the body reads top to bottom as it runs: one step per line, each result
  named where it is read, guard clauses instead of nesting, no call taking another call's result
  as its subject, a step used once written where it runs; plumbing sits on the step it serves,
  or once after the body when it serves the whole result, never a wrapper called around the
  step.
- **Applicability:** a function whose every step feeds only the next may be one pipeline; a
  one-step transformation is a combinator on that step. A check that is a piece of its model's
  rule lives with the model, however few its callers.
- **Purpose:** the logic reads as its steps, and what serves one step is found on that step.

### 6. combinator-step-is-a-lambda-or-data-last  (idiom: Effect)
- **Subject:** a function handed to a combinator, or written to be a step of a pipe.
- **Requirement:** a function handed to a combinator is a lambda written at the call
  (`Effect.flatMap((row) => decode(row))`), never a function passed by its name nor one composed
  by `flow`; a function of ours written to be a pipe step takes its subject last and alone, its
  options curried first, so its partial call is the step.
- **Applicability:** a library combinator named as a step (`effect.pipe(Effect.orDie)`) is the
  pipe's own call, no callback. A function that changes a record (`ship(order, carrier)`) stays
  plain, record first; `dual` only where both forms are called.
- **Purpose:** a function passed by its name can lose its generics where it has overloads or
  optional parameters, infers worse and leaves a poorer stack trace; a data-last partial call
  reads as the step it is.

### 7. variation-is-data-the-caller-writes  (principle)
- **Subject:** behaviour that varies: by a key (a stage, a status, a kind), by a step each
  caller supplies, or by the set of plumbing a call site needs.
- **Requirement:** the variation is data the caller writes, never a flag, a chain of conditions
  or a named copy per variant: a key from a closed set indexes a table total over that set; a
  step each caller writes is a parameter; plumbing that sites need in different sets is a list of
  single-purpose parts the site writes, the common list a named preset; a varying value is
  passed as a value, not a choice between two functions.
- **Applicability:** one site and one variant: the code in place, no table, no parts. A key
  that arrives from outside is decoded against the closed set once, at the entry.
- **Purpose:** a new variant is a new row or a new list, never a new branch in shared code, and
  a site changes its behaviour by what it writes, not by an option on a shared function.

### 8. context-holds-only-what-only-it-gives  (principle)
- **Subject:** what is declared as a service in the dependency context.
- **Requirement:** only what the context alone gives its holder: a second implementation a test
  or a host swaps in, one build every holder shares (a client over a connection), or a value a
  caller provides to the calls under it, with a default for calls none is provided to; anything
  else is a plain function or constant. An interface apart from its implementation (a port)
  comes with the second real implementation, never before.
- **Applicability:** a test swaps a service by a layer of the same class, which needs no port.
  A generic service class that each module instantiates under its own key is one definition, no
  port.
- **Purpose:** each service earns its place by something the context gives, and a port over one
  implementation repeats its methods.

### 9. input-supplied-by-who-knows-it  (principle)
- **Subject:** what a unit uses but does not compute: a collaborator it is composed over, or a
  setting (a limit, a timeout, an address, a key).
- **Requirement:** it comes from the party that knows it, the first that fits: the unit's own
  composition is resolved by the unit at its build and provided by its own layer, leaving open
  only what a host chooses; a value the code decides is an argument, or a context value with its
  default; a value an operator sets per stage is read from configuration by the service that owns
  it; a value the deployment knows (an address, a queue's URL) is handed in by the host at its
  root; a secret no caller knows is read from configuration by the layer that uses it. A root
  provides only what varies by host: platform clients and the implementations it picks.
- **Applicability:** a generic client takes its settings from its caller, a secret aside. Two
  units over one dependency build it once, in one graph. A service every host must take wrapped
  has that wrap as its only closed layer.
- **Purpose:** each value is supplied in one place by the party that holds it, so no root
  repeats a service's graph, a deployer's value is never bound into a deployed function, and a
  test replaces exactly what varies.

### 10. each-failure-has-one-settler  (principle)
- **Subject:** a failure: a refused operation, an absence that ends a flow, a client's error, a
  stored value that no longer decodes.
- **Requirement:** it is settled exactly once, in the tail of the smallest flow that knows what
  it means for the outcome (a status, a skip, a failed record), never mid-flow; up to that tail
  it travels typed, one tagged error per distinct settlement, raised flat after the call's own
  retries, never wrapped in another and never a `throw` or a bare absence; a failure no caller
  settles is a defect where it is read; below the unit that owns its meaning, an absence is a
  value that unit turns into its failure. The settling tail logs the outcome at its level, with
  the error as the line's cause and a text that names only the work and the outcome, and keeps
  the error's full text on the record it ends.
- **Applicability:** a unit no caller answers (a message handler, a process's main) leaves no
  error type: each failure is settled or died on in its tail. A service that owns a record fails
  it and passes the error on; what a request or a delivery makes of it is its entry's tail. An
  entry whose framework serves declared errors (an HTTP endpoint listing them) passes them
  through as they are.
- **Purpose:** a signature names what its caller must settle, a settled failure is never a
  defect delivered again, the main path reads as if nothing fails, and an operator reads why on
  the record and the log.

---

## 2. Mapping: every block of today

Fates: **absorbed** (one rule states it), **combination** (two rules together yield it),
**project fact** (a name or decision of this application, for the project's map), **dropped**.
Rule numbers as in section 1.

| block of today | fate | by which rule(s), and what it yields |
|---|---|---|
| core › api-checked-against-the-vendored-source | absorbed | 1. The source locations (`repos/effect/LLMS.md`, migration guides) are project facts |
| core › other-packages-checked-at-their-source | absorbed | 1. Vendored Drizzle path and Bun's isolated linker are project facts |
| core › module-named-for-the-value-or-the-purpose | absorbed | 2 |
| core › native-code-to-the-module-it-misses | absorbed | 2 (its Applicability moves with it) |
| core › utility-types-from-types | combination | 2 + 4: a built type comes from `Types` and is simplified so the contract shows its fields |
| core › shape-copies-its-precedents-mechanisms | absorbed | 1 |
| style › parameters-positional-up-to-two | combination | 7 + 4: a flag moves into an options object; same-typed positionals need distinct brands. The count "two" is dropped: the code shows it, 1 site past it |
| style › smallest-whole-value | absorbed | 4 |
| style › builder-for-a-rule-of-its-own | combination | 3 + 2: a default lives on the schema, a create copies fields by `Struct.pick`; a builder that only constructs adds nothing |
| style › generator-stays-flat | absorbed | 5 |
| style › option-read-by-its-combinators | absorbed | 2 |
| style › effect-per-element-is-for-each | absorbed | 2 |
| style › check-is-filter-or-fail | combination | 2 + 5: a check on a step's result sits on it as `filterOrFail`; a generator's guard returns early |
| style › rule-by-key-indexes-a-table | combination | 7 + 4: a key-chosen variation is a table total over the closed set, its rows typed, never `unknown`. The `make lint` sentence is a project fact |
| functions › effectful-function-follows-llms | dropped | see Dropped |
| functions › whole-result-is-an-effect-fn-argument | combination | 5 + 2: whole-result plumbing goes once after the body, as `Effect.fn`'s own extra arguments |
| functions › variable-named-after-the-span | dropped | see Dropped; its role-by-role Applicability is a project fact |
| functions › composed-function-states-its-return | absorbed | 4. "the queue list's `handle` checks `never`" is a project fact |
| functions › pure-builder-returns-the-model | absorbed | 4 (no effect around a result that cannot fail) |
| composing › logic-in-a-generator-plumbing-piped | absorbed | 5 (`Effect.gen` over `Effect.Do` follows with 2) |
| composing › step-used-once-stays-in-its-flow | absorbed | 5, with merged A7's exception (a piece of its model's rule leaves the flow) as 5's Applicability. The transaction and Aggregator clauses are project facts |
| composing › service-read-with-yield | combination | 5 + 2: a service is read by `yield*` on the line that names it, never `use` or a combinator. The lint sentence is a project fact |
| composing › subject-is-never-another-call | absorbed | 5. The lint sentence is a project fact |
| composing › policy-is-parts-and-a-preset | combination | 7 + 4: sites list single-purpose parts; each part's types fix the one valid order |
| callbacks › callback-is-a-lambda | absorbed | 6 |
| callbacks › composable-function-takes-its-subject-last | absorbed | 6 |
| callbacks › one-frame-takes-the-step | absorbed | 7 (merged L6: a step each caller writes is a parameter, a key-chosen one a table) |
| schemas › invariant-in-the-schema | absorbed | 3 |
| schemas › brand-with-schema-brand | absorbed | 3. "An id is a branded UUID built by `SchemaId.build`, generated by the insert variant" is a project fact |
| schemas › json-schema-annotation-on-the-encoded-side | dropped | see Dropped |
| schemas › closed-set-is-literals | absorbed | 3 |
| schemas › absence-has-one-spelling | combination | 3 + 4: a stored nullable decodes to an `Option`; an omittable input is an absent key; else required. Row 2's `where` object is a project fact |
| services › service-is-one-of-five-kinds | absorbed | 8 (bullets 3 and 5 were one kind). Its examples are project facts |
| services › setting-by-who-knows-it | absorbed | 9. `AppEnv` and Lambda bindings are project facts |
| services › no-port-before-one-implementation | absorbed | 8, with the generic-class Applicability (owner override 63b07afc3a) |
| services › service-method-requires-nothing | combination | 9 + 4: collaborators are resolved at build, so a method's requirement type is `never` |
| services › service-key-names-its-folder | project fact | the key format `'@app-template/<folder>/<Name>'` |
| services › service-built-beside-its-declaration | combination | 4 + 2: a service states its Shape explicitly in the library's service constructor |
| layers › layer-provides-its-dependencies | absorbed | 9. Module folders, import guard and Alchemy-built clients are project facts |
| layers › handler-group-provides-its-services | combination | 9 + 4: handler groups provide their services' closed layers, roots platform only, routes stay open. Merged A12's wrap case is 9's Applicability |
| layers › layer-variant-is-a-static | project fact | hosts, `layerClientFrom<Source>`, `<App>AppLambda`, middleware file. Its placement half is design's static-of-its-group rule. Its Lambda clause binds: see Not covered |
| layers › provide-from-the-nearest-dependency | combination | 5 + 4: layers chain from the nearest dependency outward; merging outputs publishes internals, so only where callers read them. The three merge sites (merged A20) are project facts |
| layers-clients › client-takes-settings-from-its-caller | absorbed | 9, as merged A18 resolved it (a secret is the client layer's own read; a stack value the caller's) |
| failures › refused-operation-is-a-typed-failure | absorbed | 10 (merged L9: an absence answered below its reader is no refusal) |
| failures › failure-raised-with-return | dropped | see Dropped |
| failures › not-found-is-a-value-below-its-reader | absorbed | 10 |
| failures › failure-and-option-cross-once | combination | 10 + 2: an absence becomes a failure once, by `fromOption`; a failure is never turned back into an `Option` |
| failures › client-failure-no-caller-settles-is-a-defect | absorbed | 10 |
| failures › cause-by-its-predicates | dropped | see Dropped |
| error-classes › wire-error-is-a-schema-tagged-error | combination | 3 + 10: an error that crosses the wire is a schema-tagged class; one that never does, a plain tagged class |
| error-classes › class-per-failure-a-caller-settles | absorbed | 10 |
| error-classes › errors-flat-and-declared | combination | 10 + 4: flat tagged errors; a signature lists exactly what its body raises; unanswered units leave none. Merged A21 (a wrap declares on the shared Shape) is 4's Applicability. `make typecheck` and the lab-process sentence are project facts |
| error-classes › error-an-operator-reads-has-a-message | combination | 10 + 3: the log passes the error whole, so its class's message names what failed and its key; not a wire field |
| error-classes › one-name-per-failure | combination | 10 + 4: no error that only wraps another, no second list of tags, no field nobody reads |
| error-classes › failed-record-keeps-its-text | combination | 10 + 4: the settling tail keeps the full text on the record; a wire shape omits it |
| errors-and-logs › one-purpose-per-combinator | combination | 10 + 5: log, recover and annotate are separate plumbing on the tail; the flow's ids once at its end |
| errors-and-logs › log-names-the-work-and-its-outcome | absorbed | 10 |
| errors-and-logs › failures-in-one-tail | absorbed | 10 |
| errors-and-logs › nothing-changed-compares-with-equal | combination | 3 + 2: models compare by the schema's equivalence, never `===` (merged A19) |

Totals: absorbed 31, combination 21, project fact 2, dropped 5 = 59.

Absorbed per rule: 1 → 3, 2 → 4, 3 → 3, 4 → 3, 5 → 4, 6 → 2, 7 → 1, 8 → 2, 9 → 3, 10 → 6.

## 3. Dropped, and why nothing is lost

- **functions › effectful-function-follows-llms** (C). Its Requirement points at a document, so
  pasted alone it says only the span format, which the code holds on 120 of 126 `Effect.fn('`
  calls (matrix). It does not settle the one real split (sweep #84, traced vs untraced static).
  If the owner wants that split settled, it takes one new Effect idiom ("a member another unit
  calls is `Effect.fn('<Owner>.<member>')`, a helper inside one body `Effect.fnUntraced`"); that
  is a decision, not a derivation.
- **functions › variable-named-after-the-span** (C). 48/0 in code; its Applicability is this
  application's service-role taxonomy (project fact), and its Purpose (a method named with its
  model does a neighbour's work) is a naming concern of the design group.
- **schemas › json-schema-annotation-on-the-encoded-side** (C, one live site, the named API has
  0 uses). A library behaviour that rule 1's reading finds, and that the test reading the
  annotation back catches.
- **failures › failure-raised-with-return** (C). tsgo's `missingReturnYieldStar`, default
  `error`, holds it (matrix; firing not probed); 16/0 in code.
- **failures › cause-by-its-predicates** (D, stale). The v4 `Cause` is a flat list
  (`repos/effect/migration/cause.md:13-20`, via matrix); rule 2 already sends Cause reads to the
  module's own functions.

## 4. Not covered (worth A or B, no derivation)

- **layers › layer-variant-is-a-static, the Lambda clause** (B): "a Lambda's layer is built on
  `layer`, never a host variant, since Alchemy runs its init at the plan, on Bun, so it opens
  nothing and reads no `Config` the stack owns". It binds behaviour (a wrong layer opens
  connections at plan time) and is specific to one tool and this deployment. Rule 9 gives "the
  deployment's values come from the host at its root", but not "init runs at plan". It is a
  project decision, not a name: under the model it goes to the project map, where it must still
  load when a stack file is edited.
- **error-classes › errors-flat-and-declared, last sentence** (block worth A): "a check given up,
  or one no type makes, is a question to the owner in the step's report". This is the lab's
  process, not code design; its home is the workflow group.

## 5. Where the cascade model does not fit this group

1. **Cross-group overlap.** Rule 7 restates part of design's `variation-is-a-value`; design's
   `one-definition-per-fact` and `deletion-test` would also yield builder-for-a-rule and
   one-name-per-failure. "Two rules never state one requirement" holds per set, not per group:
   one group must own each of them, and the other set then depends on it being loaded.
2. **The principle alone is not checkable.** "Plumbing on its step" or "settled once in a tail"
   becomes yes/no only through the idiom (`Effect.fn`'s extra arguments, `catchTags` in the
   tail). Pasted into a project without Effect, principles 5 and 10 are right but vague, so two
   agents can still differ. Each principle needs a library example in its Context.
3. **A project fact can bind.** The model makes a project fact "a name, not a rule". In this
   group several are decisions with a cost: the Lambda layer at plan time, where the platform is
   provided, which `provideMerge` sites are allowed. They need a home that loads where they bind
   (merged root cause 4), not only a map.
4. **Settled exceptions borrow another group's words.** Merged A7 (a piece of a model's rule
   leaves the flow), A12 (a wrap as the only closed layer) and A21 (a wrap declares on the
   shared Shape) become Applicabilities of rules 5, 9 and 4. Their text needs the design group's
   words ("a model's rule", "a wrap"), so each rule is self-sufficient only if those words are
   known.
5. **Long derivations put the goal at risk.** For a worth-A block derived by combination
   (absence, failed-record text, wire error), an implementer and a reviewer may derive
   differently. One step holds; two do not. Proposal: such a derived case appears as a neutral
   example in the Context of the rule that owns it, which is no second Requirement.
6. **Size.** 10 rules against the 5-9 target. Merging further puts two Requirements in one
   trait, which the format's decomposition check splits.
7. **Open for the owner.** None of this group's merged entries is open: A7, A16-A21 and L6 are
   settled and followed above. B1 (one tie-break) touches A7. Under this model the Applicability
   of rule 5 settles A7 by itself, so B1 does not decide it.

## Unverified

- The span count (120 of 126) and every code count are the matrix's, not re-run.
- That tsgo `missingReturnYieldStar` fires on a bare `yield* new XError()` (from the matrix).
- That reviewers derive the 21 combinations alike: no run of two agents on this basis.
