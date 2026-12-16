# Replay: the recorded disputes against the proposed basis

Lab `rules-cleanup`, step L1. Researcher, 2026-12-16. Read-only in the tree; this file is the only
write. A test of a proposal: the owner decides.

**Answer.** 68 cases were replayed: the 41 groups of `merged.md` section 1, the 14 rule-against-rule
rows of `history.md` §3A and the 13 owner overrides of §3C. Five are the same situation as another case
(R5 = A21, R7 = A33, R11 = A32, O7 = A2, O11 = A3's earlier word), so 63 situations are distinct.

| Outcome | Cases | Share of the 54 that rule text decides |
|---|---|---|
| Settled one way, matching the recorded outcome | 45 | 83% |
| Settled one way, against the recorded outcome | 1 (R4) | 2% |
| Still split: two rules answer differently, or one rule reads two ways | 8 (A12, A13, A16, A23, R10, O6, O8, O12) | 15% |
| No rule speaks | 14 | — |

All 14 silences are right: each case belongs to the lab skill, the roadmap, a memory, the project's
memo, the owner's global file or the UI design system, which keep it. No code requirement is lost
in them.

**Where the 9 failures fall.** They sit on the owner's newest decisions:
- the Messager's limit wrap of spend-limits L5 (A12, A13, O6);
- used-once helpers (R10);
- a span named apart from its variable (R4, the owner's own form);
- where an owner's instruction and a project fact live (O8, O12).

**Inputs, read whole.** The five basis files: `basis-design-structure.md` (DS),
`basis-design-roles-naming.md` (DR, its rules cited by number), `basis-effect-core.md` (EC),
`basis-tests-drizzle-alchemy.md` (TD) and `basis-workflow.md` (WF). Also `merged.md` and
`history.md` §1 and §3.

**Method.**
- For each case, I read only the basis text to say what an implementer writes and what a reviewer
  flags.
- I opened the code and commits only to learn what the case was:
  - `git show -s` of 4f420c4cc8, 6b953c2d1f, 419e77462e, 2f8ce40565, 63b07afc3a, 80afa5ff77,
    33b1222d0f, b1021b196c, cffb6c59e8, 4ca130854b, 94fb056d19, 03cf6c8af6, e6cfa7c83b, 44b5cdf13c,
    07790d20df, 6683f79de6 and 8554820cf4;
  - the L1.6 note in the PR scratch repo at `db62ecf1ef`;
  - the rejection notes in `scratchpad/hist/`.
- "Matching" means matching the recorded outcome. Where the owner never decided, it means matching
  `merged.md`'s resolution, and the row says so.

---

## 1. The cases

The column "Reviewer flags" lists only what a reviewer would flag against code written as the
"Implementer writes" column says.

### 1.1 `merged.md` section 1: 41 groups

| # | Situation | Implementer writes | Reviewer flags | Verdict | Basis rules |
|---|---|---|---|---|---|
| A1 | A check guards a create: one aggregate's state, against a count over the owner's records | The aggregate's check in its writer, reading inside the transaction. The owner-wide count in the command's service before the transaction, with the overshoot accepted | nothing on place or timing (the wrap-or-edit form is O6) | settled, matches | DR5 + its Applicability, DR6, TD invariant-held-by-the-database, DS aggregate-has-one-writer |
| A2 | A handler with an owner-filtered Controller read and a command's Messager | `getOne`, then the command's own service. The Controller forwards plain acts only | nothing | settled, matches | DR1, DR2, DS module-flow-in-its-own-service |
| A3 | Who sends the event after one module's write | The module's own service, after its commit | a use case that sends it | settled, matches the owner's later word (L1.71) | DS module-flow-in-its-own-service, DR3 Applicability, DS sync-call-or-event, DR7 |
| A4 | A transaction over two modules in a use case | No transaction in the coordinator. Each module commits its own; compensation for an undone step | a shared transaction | settled, matches. One loose line: TD write-opens-no-transaction gives "the service that orders those writes" one transaction, with no module scope | DS ordered-flow-has-one-coordinator, DR3, TD write-opens-no-transaction |
| A5 | `this` in a static | The class name in a static function. `Layer.effect(this, this.make)` keeps `this` | nothing | settled, matches | DR20, EC layers-are-statics-of-their-service |
| A6 | Exported functions that stay functions | A per-element factory and the test recorders stay functions | nothing | settled, matches | DR19 Applicability |
| A7 | A used-once piece of a model's rule | It is cut out into the model's group | nothing | settled, matches (4 of 4 sites in the code) | EC step-used-once-stays-in-its-flow Applicability, TD model-rules-beside-the-model, DR19 |
| A8 | One handler for two messages that ask the same work | `<Work>Handler.handle` | nothing | settled, matches. Latent: DR10 "each listener is named for its own work" is against DR14's own example `OrderShippedHandler`, if a handler counts as a listener | DR14, DR17, DR10 |
| A9 | A generic module's Store in its entry | Export the Store because another module calls it | nothing | settled, matches | DS module-publishes-a-small-surface, DS entry-per-kind-of-reader, DS one-owner-per-record |
| A10 | What "minimal" counts | The plainest body inside a unit. A fold or merge of units is proposed, never done in passing | a count as a reason | settled, matches the owner's word of 2026-11-23 | DS minimal-inside-each-unit |
| A11 | A Store's `count` | `count` on the Store and on the repository | nothing | settled, matches | DR15 Store row, DR16, TD repository-question-is-a-where |
| A12 | A service whose only closed layer is a wrap | Depends on the text copied. DS's idiom example keeps a public `layer` and builds the wrap on it (`Layer.provide(this.layer)`). EC makes the wrap the only closed construction | either the extra `layer` (by EC) or the wrap built on `layerNoDeps` (against the DS example) | **SPLIT** | DS wrap-provides-the-same-tag × EC unit-closes-over-its-own-dependencies, EC layers-are-statics-of-their-service |
| A13 | The wrap's span and its spread | Each operation named, no spread (settled). Methods `Effect.fnUntraced`, as the DS idiom asks | EC effect-function-form, "a service's method always does" (carry a span), flags each untraced method | **SPLIT** on the span | DS guard-wrap-names-every-operation, DS wrap-provides-the-same-tag × EC effect-function-form |
| A14 | The mapper in the handler example | `OrderMapper.build(order)` | a free `buildApiOrder` | settled, matches | DR19, DR1 |
| A15 | Where a published Messager sits; whether a Calculator is exported | Published units sit apart from inner ones, exported when another module reads them | nothing. The folder names are project facts | settled at the principle, matches | DS files-sit-with-what-changes-with-them, DS module-publishes-a-small-surface |
| A16 | An absent key spelled `=== undefined` | Either `UndefinedOr.map` (the rule's example) or a ternary on `undefined`. The rule's text allows the ternary, and EC effect-module-for-the-shape says "a null branch stays a ternary" | "its type's module: `UndefinedOr`", or nothing | **SPLIT** (weak: this project's lint catches the ternary) | EC absence-spelled-by-its-kind × EC effect-module-for-the-shape Applicability |
| A17 | The decode in the codec example | The decode as an `Effect.fn` further argument | a `flatMap` piped on a `yield*` | settled, matches | EC effect-function-form, EC plumbing-sits-on-the-step-it-serves |
| A18 | Who reads a client's secret | The client's construction reads its secret and offers a variant that takes it. A stack value comes from the root | nothing | settled, matches (where the rule loads is outside the text) | EC setting-read-by-who-knows-it, WF alchemy-stack-value-not-read-at-plan |
| A19 | The "nothing changed" comparator | Source: `Schema.toEquivalence`. Tests: `deepStrictEqual` for models, the encoded form for schema errors | weak: EC effect-module-for-the-shape ("sameness `Equivalence`") states no test exception | settled, matches (by TD's narrower Subject) | EC effect-module-for-the-shape, TD effect-test-comparators |
| A20 | `provideMerge` at a program's root | Allowed | nothing | settled, matches | EC provide-from-the-nearest-dependency |
| A21 | A wrap's errors on its service's shared shape | The shape declares the wrap's errors | nothing | settled, matches the owner's "2. A" | EC error-type-is-exactly-what-it-raises Applicability |
| A22 | The step-size limit | — | — | no rule; right (the lab skill's rail) | — |
| A23 | A step's `lab.md` lines inside the implementer's commit | WF commit-has-one-author reads two ways: the main session's planning lines are another author's work, or part of the change | either | **SPLIT** (weak) | WF commit-has-one-author, WF commit-is-one-whole-change |
| A24 | A red learn-step draft at close | — | — | no rule; right (the skill's close move) | — |
| A25 | A lesson about one layer | A rule scoped by `paths:`, never a folder memo | nothing | settled, matches | WF lesson-replaces-a-line, WF one-home-per-fact |
| A26 | A lab's close: its row, section and folder | — | — | no rule; right (skill, roadmap) | — |
| A27 | "Run everything through make" against one test file | — | — | no rule; right (the project's memo) | — |
| A28 | Safety lines in a reviewer's brief | The limit in the agent's definition; a repeat in the brief is allowed | nothing | settled, matches | WF one-home-per-fact Applicability |
| A29 | The pairing order | — | — | no rule; right (sdd, skill) | — |
| A30 | Branches deleted on merge | — | — | no rule; right (sdd, the owner's memory) | — |
| A31 | A hard finding whose fix changes a signature | — | — | no rule; right (the skill's review move) | — |
| A32 | A seen commit's unrun fact | The seen commit is not rewritten; the correction goes in the change description | a finding that asks to amend | settled, matches | WF claim-only-what-was-seen Applicability, WF commit-has-one-author |
| A33 | A micro's commit scope | The area, as it has no ticket folder | nothing | settled, matches | WF commit-message-shape |
| A34 | oxlint as an interim | — | — | no rule; right (roadmap, memory) | — |
| A35 | Roadmap 39: its Goal against its Cut | — | — | no rule; right | — |
| A36 | Roadmap 18: paused or planned | — | — | no rule; right | — |
| A37 | A spike's draft PR | — | — | no rule; right (the owner's memory) | — |
| A38 | A helper the cases of one file share | It stays in the file and moves at the second file | nothing | settled, matches (research's settlement, flagged for the owner) | TD test-support-lives-with-its-users |
| B1 | One tie-break for two lines that pull apart | A stated narrower scope holds. Otherwise apply the rule whose loss does concrete harm; with neither, leave the code; with both, ask | nothing | settled one way, as `merged.md` recommends; **the owner has not answered B1** | DS two-rules-pull-apart |
| B2 | The review loop | — | — | no rule; right (lab skill) | — |
| B3 | One floci per machine | — | — | no rule; right (the owner's global file, the project's docs) | — |

### 1.2 `history.md` §3A: 14 rule-against-rule cases (R1–R14)

| # | Situation | Implementer writes | Reviewer flags | Verdict | Basis rules |
|---|---|---|---|---|---|
| R1 | A util the module shares, against one folder per model | The file in the folder of the model its name starts with | nothing | settled, matches the owner's "A" | DS files-sit-with-what-changes-with-them Applicability |
| R2 | A check after the flow's earlier writes, against "checks before writes" | The check after that write, inside the one transaction | nothing | settled, matches `b5b7b33ebf` | DR5 Applicability |
| R3 | Inline a layer read once, against lint and tsc | A named constant | nothing (the inline clause is gone) | settled, matches | DR23, EC flow-reads-in-run-order |
| R4 | The span `…billTo` on a variable named `record` | — | EC effect-function-form, "the span's last segment is the name of the variable", flags `const record = Effect.fn('UserLlmUsageMeter.billTo')` (`application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:37`) | **AGAINST** the recorded outcome (kept `record`; `63b07afc3a` quotes this form in the owner's words) | EC effect-function-form |
| R5 | = A21 | | | settled, matches | |
| R6 | Where to provide a per-call caller value: the assistant, or the three services | The services that know the purpose provide it, with a default | nothing | settled, matches the owner's reversal (L1.37) | EC setting-read-by-who-knows-it, EC unit-closes-over-its-own-dependencies |
| R7 | = A33 | | | settled, matches | |
| R8 | A merged app layer (`ApiLeavesLayer`): a constant, or a static of the app's class | A constant: no single class owns it, and another file reads it | nothing | settled (the record left it open; this matches the code) | DR23, DR19 Applicability |
| R9 | A file named by its folder, against `<what>.ts` | `<owner>-<what>` | nothing | settled, matches | DR14 Applicability |
| R10 | A used-once predicate or step named beside its flow (`isSecret`, `readTreeStage`) | DR19 lets "a helper that one flow uses (unexported, beside it)" stay. EC asks "a step used once stays in the flow". EC's basis says its text ends this row by inlining, against the two recorded rejections | either | **SPLIT** | DR19 × EC step-used-once-stays-in-its-flow |
| R11 | = A32 | | | settled, matches | |
| R12 | "Facade" with two meanings | One word, one meaning | nothing | settled, matches | DR18, DR15 |
| R13 | file-without-a-role against `domain/index.ts` | Entry files keep the tool's name | nothing | settled, matches | DR14 Applicability |
| R14 | The 80-line limit against a review asking to revert a rewrap | Keep the file within the limit | the revert | settled, matches | WF instruction-file-within-its-limit |

### 1.3 `history.md` §3C: 13 owner overrides (O1–O13)

| # | Situation | Implementer writes | Reviewer flags | Verdict | Basis rules |
|---|---|---|---|---|---|
| O1 | `selectOne(where, { orderBy })` against variation-is-a-value | An ordering option | nothing | settled, matches | DS variation-is-a-value, TD repository-question-is-a-where |
| O2 | Forwarding facade services kept | Kept: a published surface owns something | nothing | settled, matches | DS unit-keeps-one-purpose Applicability, DS minimal-inside-each-unit |
| O3 | The owner's "C": one writer for the aggregate, with short methods | Kept: one write path, a seam | nothing | settled, matches | DS aggregate-has-one-writer, DS minimal-inside-each-unit |
| O4 | Three public names with no caller | Kept: the published parts of a preset are not dead code | nothing | settled, matches | DS minimal-inside-each-unit Applicability, EC policy-is-parts-and-a-preset |
| O5 | A tag with one implementation (a generic meter base) | Kept | nothing | settled, matches | EC no-interface-before-a-second-implementation Applicability |
| O6 | The limit check in the Messager's wrap | A wrap or an edit of `make`: is a limit the Messager's "own purpose"? DR15's Messager "runs its checks" says edit. DS wrap-or-compose ("a check every write passes … is a wrap") and the idiom's `layerWithLimit` example say wrap | either form | **SPLIT** | DS wrap-or-compose-by-who-needs-it × DR15 Messager row, DS unit-keeps-one-purpose |
| O7 | = A2 | | | settled, matches | |
| O8 | Docs deferred on the owner's word | The default is docs in the same commit | WF commit-is-one-whole-change flags it. DS two-rules-pull-apart lets an owner's instruction stand. WF's basis (its misfit 9) says a reviewer still flags it | **SPLIT** | WF commit-is-one-whole-change × DS two-rules-pull-apart |
| O9 | One options object, `WebSite({ apiUrl })` | Allowed | nothing | settled, matches | EC parameters-readable-at-the-call Applicability |
| O10 | A tail's recovery pulled out of its flow (`register`) | Allowed | nothing | settled, matches | EC step-used-once-stays-in-its-flow Applicability |
| O11 | A use case inside one module (`6683f79de6`) | The module's own service | — | settled: against that word, but matching the owner's later reversal (L1.71, A3) | DS module-flow-in-its-own-service, DR3 |
| O12 | A fact of this app (a Lambda's init builds on the app's layer) moved from a folder memo into a rule | Either home. WF rule-is-one-trait bars a name of one application in a rule, and no marker tells a project rule from a portable one. WF one-home-per-fact and WF lesson-replaces-a-line want the rule loaded for those files | either home | **SPLIT** | WF rule-is-one-trait × WF one-home-per-fact, WF lesson-replaces-a-line |
| O13 | UI design rules against the look the owner approved | — | — | no rule; right (the design system's docs, outside the basis) | — |

---

## 2. The failures, and the fix for each

Each entry gives the case, the two readings, and the rule to fix. Where the evidence allows two
fixes, both are listed with their cost.

1. **A12: a wrap that is a service's only closed layer.**
   - Reading 1: DS wrap-provides-the-same-tag's example builds the wrap on
     `.pipe(Layer.provide(this.layer))`, so the service keeps a public closed `layer` beside the
     wrap.
   - Reading 2: EC unit-closes-over-its-own-dependencies and EC layers-are-statics-of-their-service
     make "the wrap the only closed construction".
   - The example also breaks DS's own wrap-or-compose-by-who-needs-it: "no holder reaches the old
     one without it".
   - The code builds the wrap on `layerNoDeps` and has no `layer`
     (`chat-messager.service.ts:171,173`).
   - **Fix (DS wrap-provides-the-same-tag):** the example builds the wrap on
     `Layer.provide(this.layerNoDeps)` and closes it in a `layerWith…`, its only closed
     construction. The Requirement says that no closed construction of the unwrapped service stays.
2. **A13: the span on a wrap's methods.**
   - Reading 1: EC effect-function-form says "a service's method always does" create a span, so
     it asks `Effect.fn`.
   - Reading 2: DS wrap-provides-the-same-tag asks `Effect.fnUntraced` for the wrap's methods, as
     the code has them (`chat-messager.service.ts:158,163`).
   - **Fix:** give the wrap case to EC effect-function-form's Applicability, by its kind: "a wrap's
     method is untraced; only the step it adds carries a span". Drop the span clause from DS
     wrap-provides-the-same-tag, so that one rule states it.
3. **O6: is a limit on a command the command service's own purpose?**
   - Reading 1, an edit of `make`: DR15's `Messager` row says it "runs its checks", and DS
     wrap-or-compose's Applicability sends the unit's own purpose to an edit.
   - Reading 2, a wrap: DS wrap-or-compose's Requirement ("a check every write passes") and the DS
     idiom's `layerWithLimit` example. The owner chose the wrap.
   - **Fix:**
     - DS wrap-or-compose's Applicability: "a check that refuses work for a reason outside the
       unit's own records (a quota, a budget, another module's answer) is never the unit's own
       purpose";
     - DR15's row: "runs the command's own checks".
4. **R10: a used-once helper declared beside its flow.**
   - Reading 1: DR19's Applicability lets "a helper that one flow uses (unexported, beside it)"
     stay.
   - Reading 2: EC step-used-once-stays-in-its-flow keeps it in the flow (statements, or a named
     function expression in the pipeline). EC's basis says its text ends this row by inlining
     `isSecret`.
   - The code keeps both named: `scripts/worktree/worktree-setup.ts:6,36` and
     `scripts/stage/stage.service.ts:64,72`.
   - Options, for the owner:
     - (a) Drop DR19's clause. Cost: two sites become findings, against two recorded rejections.
     - (b) EC's Applicability admits an unexported helper declared beside its one flow. Cost: the
       rule weakens to "in the flow or beside it".

     Either way, one rule only may speak of it.
5. **R4: a span named apart from its variable.**
   - EC effect-function-form allows no exception but a reserved word. It flags
     `const record = Effect.fn('UserLlmUsageMeter.billTo')`, the form the review kept at L1.53 and
     the L1.59 commit quotes in the owner's words.
   - EC's basis read row 4 as the "never a model suffix" clause and dropped that clause. The record
     says the conflict was "span = variable" (`git show -s e6cfa7c83b`).
   - Options:
     - (a) An Applicability: "a function that implements an interface's method in the same object
       takes that method's span and keeps a name for its own act".
     - (b) The owner rules a rename to `billTo`.
6. **A16: an absent key.**
   - Reading 1: EC absence-spelled-by-its-kind's text bans only `{ note: undefined }`, a cast or
     `!`, so a ternary on `undefined` passes.
   - Reading 2: its example uses `UndefinedOr.map`, and EC effect-module-for-the-shape names
     `UndefinedOr`. Its Applicability, "a null branch stays a ternary", reads both ways.
   - **Fix:**
     - absence-spelled-by-its-kind's Requirement: "by `UndefinedOr.map`, never a ternary on
       `undefined`";
     - effect-module-for-the-shape: "a branch on a `null` a library returns stays a ternary".
7. **O8: an owner's explicit instruction against one rule.**
   - The only clause that lets it stand sits in DS two-rules-pull-apart, whose Subject is two rules
     pulling apart, not the owner against one rule.
   - It is in the design group, while commits are reviewed against WF. WF's own basis says "a
     reviewer still flags it".
   - **Fix:** a trait of its own in the set that loads with the process rules: "an explicit
     instruction of the code's owner, recorded in the change with the rule it bends and its cost,
     stands; a reviewer does not flag it".
8. **O12: a binding fact of one application.**
   - Reading 1: WF rule-is-one-trait bars it from a rule. Its scope, "a rule meant to be copied",
     has no marker a reviewer can check.
   - Reading 2: WF one-home-per-fact names "the rule loaded for the files it governs" as the home,
     and WF lesson-replaces-a-line says never a folder memo. That is the owner's 2f8ce40565 choice.
   - **Fix:**
     - name a project-detail file kind, scoped by `paths:` and marked as the project's;
     - rule-is-one-trait's Applicability excludes that kind;
     - one-home-per-fact names it as the home of a binding project fact.
9. **A23: a process's own lines in the implementer's commit (weak).**
   - Reading 1: WF commit-has-one-author makes the main session's planning lines another author's
     work.
   - Reading 2: they are part of the step.
   - **Fix:** commit-has-one-author's Applicability: "an author is who made the change a reviewer
     judges; the lines a process writes about it go where the process says".

**A risk, not counted as a split: B1's own judgement.** DS two-rules-pull-apart turns on "the rule
whose loss does concrete harm", and that phrase has no definition. L1.6 applied the same weighing
("a dropped provide fails a Run at run time"), and the owner reversed it (R6). Proposed: define
concrete harm as a behaviour a test or a user sees go wrong (a lost or double write, a skipped
check, a wrong answer, money unbilled), and say that a reader's convenience is none.

---

## 3. Cross-group pairs

### 3.1 Pairs that pull apart in a replayed case or a nearby situation

| Pair | Situation | Case |
|---|---|---|
| DS wrap-provides-the-same-tag × EC effect-function-form | the span on a wrap's methods | A13 |
| DS wrap-provides-the-same-tag (its example) × EC unit-closes-over-its-own-dependencies / EC layers-are-statics-of-their-service | a public `layer` beside a wrap every host must take | A12 |
| DR19 operations-grouped-by-meaning × EC step-used-once-stays-in-its-flow | a used-once helper beside its flow | R10 |
| DR15 service-named-by-its-role (Messager) × DS wrap-or-compose-by-who-needs-it | a limit as a wrap or an edit | O6 |
| WF commit-is-one-whole-change × DS two-rules-pull-apart (the owner clause) | docs deferred on the owner's word | O8 |
| TD write-opens-no-transaction × DS ordered-flow-has-one-coordinator / DR3 | "the service that orders those writes commits them in one transaction", with no "within one module" | A4 |
| EC effect-module-for-the-shape × TD effect-test-comparators | `Equivalence` for sameness against `deepStrictEqual` for models in tests | A19 |
| DR6 × TD update-writes-only-what-it-changes | "the fields its writer owns" against "the fields it changes" | — |

### 3.2 One requirement stated by two or three rules

Each pair below holds in the bases' own words. Each breaks "two rules never state one requirement".
- DS ordered-flow-has-one-coordinator × DR3 cross-module-flow-has-one-orchestrator: one
  coordinator, each module's own transaction.
- DS method-applies-its-own-rules × DR6 concurrent-rule-is-a-guard-in-the-write × TD
  update-writes-only-what-it-changes: the write conditioned on the status read.
- DR5 + DR6 × TD invariant-held-by-the-database: the owner-wide count, checked before, overshoot
  accepted.
- EC library-api-checked-at-its-source × TD library-facts-from-the-pinned-version.
- DR23 effect-layer-names × EC layers-are-statics-of-their-service: `layer`, `layer<Variant>`, and
  a constant for a port's layer.
- DR13 argument-shapes-derive-from-the-model × TD service-where-is-model-values: a service's where.
- DR1 transport-stays-in-the-handler × EC failures-handled-once-in-a-tail: a handler's outcome
  mapping, with declared errors passed through.
- DR21 effect-delivery-tail-ends-by-tag × EC log-recover-annotate-apart: `Effect.ignore` barred in
  a delivery's tail.
- DS variation-is-a-value × TD repository-question-is-a-where: a variant or an order is a value of
  the read.
- DS business-rule-is-pure × TD model-rules-beside-the-model: a pure rule and where it sits.
- DS sync-call-or-event × DR7 / DR10: the fact's module sends after its commit and names no
  listener.

### 3.3 Requirements handed to another group and not received

Each was checked by grep over the merged basis files.
- **DS → EC (B):** "a layer is provided once per graph, at the outer site when readers sit at two
  depths". DS sends it to EC "trait 9", a top-down name. The merged EC holds no such clause; EC's
  §5.6 lists it as a design rule's pull.
- **DR → EC (C):** SQ6, "no field nobody reads". DR rests it on
  `contract-states-exactly-what-crosses-it`, a draft name. The merged EC keeps it for error classes
  only.
- **TD → EC (B, part):** the span per kind of model rule (checks untraced, moves traced). EC
  effect-function-form leaves it to "when it should create a tracing span".
- **DR → TD (C):** U5, "a set is one question, never one call per id". TD does not state it.

---

## 4. Where the cascade model fails, as the replay shows

1. **"A project fact is not a rule; it lives in the project's map."** For O12 and A25 the owner
   chose a rule loaded for the governed files over a memo, because the rule loads where the files
   are edited (`2f8ce40565`, `toolkit.md:21`). A map outside the rule set reverses that choice and
   keeps root cause 4. The DS, DR, EC and TD bases each ask for a home scoped by `paths:` too. The
   third layer has to be a paths-scoped, marked project file, not "outside".
2. **"Narrower wins by text" holds only if:**
   - the general rule carries no absolute word for a case a narrower rule takes ("a service's
     method always does", A13);
   - a narrower rule's example passes every other group's rule (A12).

   Neither condition is checked by the per-group pairwise passes. A check of every example against
   all five bases, and of every "always / never / every" against the narrower Subjects, is needed.
3. **"Two rules never state one requirement" is broken 11 times across groups** (3.2). Each group's
   judge checked it only inside its group.
4. **A rule over rules has no layer.**
   - two-rules-pull-apart, with its owner-instruction clause, is filed under design. The commit
     rules it must bend are in workflow (O8).
   - It holds a judgement, "concrete harm", that two agents can weigh apart (B1 risk).
5. **A language has no layer.** DR19 and DR20 are TypeScript rules, and DR19 collides with an EC
   rule (R10). The model names three layers, and these fit none.

---

## Unverified

- No run of two agents on this basis. The verdicts are my reading of the text, as the task asked.
  Only such a run shows the goal is met.
- I did not re-read the 36 refuted entries of `merged.md`.
- R6 rests on reading a per-call caller value as a value "supplied by the first who knows it" (EC
  setting-read-by-who-knows-it), whose Subject lists settings. A reader who says a caller's
  identity is no setting finds no rule. The neighbours (the three services) would then decide, the
  same way.
- R4: whether the words "`const record = Effect.fn('ChatUsageMeter.billTo')`" in `63b07afc3a` are
  the owner's or the agent's paraphrase of them. The commit puts them under "On the owner's words".
- Counts of the code (`isSecret`, `readTreeStage`, `register`, the wrap) are single `git grep` and
  `sed` reads at `946afc7a05`.
