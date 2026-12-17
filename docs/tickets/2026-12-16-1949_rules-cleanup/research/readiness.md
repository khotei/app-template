# Readiness: do we have everything before implementation starts?

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `109789ea2f`
(`docs/rules-cleanup`), read-only; this file is the only write. A proposal; the owner decides.

**Read whole:** `lab.md`; the five bases (`basis-design-structure.md` DS, `basis-design-roles-naming.md`
DR, `basis-effect-core.md` EC, `basis-tests-drizzle-alchemy.md` TD, `basis-workflow.md` WF); the
eight covers (`cover-docs-architecture` CA, `cover-docs-tooling` CT, `cover-docs-data` CD,
`cover-glossary` CG, `cover-memory` CM, `cover-decisions` CX, `cover-claude-md-and-toolkit` CC,
`cover-loading` CL); `research/verified.md`; `replay-disputes.md` RD and `replay-code.md` RC. **Both
replays exist: the replay had finished.** Checked by command this session: listed under Evidence.

**Answer.** Not yet. The research is complete enough to know what to write, but the basis as it
stands would raise 34 findings on 25 units of accepted code (15 false, 2 drift, 17 split;
`replay-code.md:8-11`) and states one requirement in 2 to 5 rules in about 14 places (RC §4, RD §3.2, deduplicated).
Before any rule is written: one cross-group merge and fix pass on the basis text, re-replayed (no
owner needed), and one owner round of about a dozen structural questions (§6, §7). Then L2, with
more in it than `lab.md:83` says (§7).

---

## 1. The basis after coverage

### 1.1 Counts

Today's counts by command (§Evidence): 213 `###` blocks, 2,942 lines in 51 files, plus `stops.md`
(92 lines), which the DR basis covers. Basis counts by `scratchpad/loading/rules.json` (the 130
rules extracted by CL), body lines plus a heading each. "After" deduplicates every widening and
new rule that the covers and replays ask for (two sources asking one clause count once); the
lines are my estimate: the basis's lines, minus rules that merge or move, plus about 2.5 lines a
clause and 12-14 lines a new rule.

| group | blocks today (lines) | basis rules (lines) | after coverage: rules · clauses added | est. lines |
|---|---|---|---|---|
| design-structure | 40 units: 39 blocks + 1 list (560) | 26 (376) | 26 · 17 (−1 tie-break to L2, +1 `behaviour-only-as-asked`; absorbs DR's cross-module flow) | ~420 |
| design-roles-naming | 50 units: 31 blocks, 6 naming questions, 13 of `stops.md` (561 + 92) | 23 (356) | 21 · 20 (−1 into DS, −1 into EC) | ~370 |
| effect-core | 59 (754) | 33 (395) | 33 · 17 (absorbs TD's library rule and DR's layer names) | ~440 |
| tests-drizzle-alchemy | 55 units: 54 blocks + 1 table (697) | 30 (389) | 29 · 26 (−1 into EC) | ~430 |
| workflow: code-facing | 31 units: 30 blocks + prose (370) | 18 (227) | 3 · 0 (claim-only to the always file, check-change to GUARD, the Alchemy idiom to `alchemy/`) | ~45 |
| L2, rules for rules (new home) | in workflow and `rule-conflicts.md` | (5 WF + 1 DS) | 6 · 11 | ~135 |
| process (out of `.claude/rules/`, owner Q3) | in workflow | (10 WF) | 10 · 4, to agent files and the lab skill | ~135 elsewhere |
| owner-optional new rules | — | — | +3: `modelling-follows-the-subdomain-type`, `screen-ranks-its-elements`, `drizzle-descending-index-states-its-null-order` | ~35 |
| **in `.claude/rules/`** | **213 blocks, 2,942 lines** | **130 rules, 1,743 body lines** | **118 rules (121 with the optional three) · 95 clauses** | **~1,840 (~1,875)** |

So: about 45% fewer units and 37% fewer lines than today. The new rules the eight covers asked for
deduplicate to four (`behaviour-only-as-asked` CC §3; `modelling-follows-the-subdomain-type` CX §4;
`screen-ranks-its-elements` CM §2; `drizzle-descending-index-states-its-null-order` CD §3); only the
first has no cheaper home. RD's O8 trait ("an owner's explicit instruction stands") folds into the
tie-break's Subject in L2 rather than a rule of its own.

### 1.2 The clauses, deduplicated, by target rule

Sources in brackets. "(owner)" marks a clause whose text waits for the owner's word.

**Design-structure (17)**
1. `domain-lives-in-modules`: a module is one business capability whose mission fits a sentence,
   never one per table or aggregate [CG W4 = CX W1; CX put it in `unit-keeps-one-purpose`: one home].
2. `domain-lives-in-modules`: the values a rule reads and the formula over them are the rule's
   [CC W3; closes DR's one Not covered, SQ3].
3. `wrap-or-compose-by-who-needs-it`: a check that refuses for a reason outside the unit's own
   records (a quota, a budget, another module's answer) is never the unit's own purpose [RD O6].
4. `minimal-inside-each-unit`: between variants of one design, fewest concepts, never fewest lines
   [CM W1; the C01 dispute, 207k tokens].
5. `one-source-per-fact`: a storage constraint that backs a model's rule is no copy; a copy is
   compared by a test only where no type or decode between them does; no leaf package both import
   [CD W9 + CX W3 + RC F13; **CD W9 and RC F13 disagree on the closed status set**: probe P3].
6. `one-source-per-fact`: a narrower list a lower layer keeps as its own guard is no copy [RC F10].
7. `dependencies-point-one-way`: an import of any entry of a module is an import of the module; a
   dynamic `import()`, an `import()` in a type and a loader's call are imports, with a literal
   specifier [CA W2].
8. `dependencies-point-one-way`: what a module's layers are [CG W6].
9. `dependencies-point-one-way` and `depend-toward-stability`: what "a recorded decision" is
   (owner: the change's `Decision:` paragraph, CX Q2, or a line in the importing folder's
   `CLAUDE.md`, CC Q3) [CA defect 3].
10. `depend-toward-stability`: what core, supporting and generic mean, and the first-yes pick
    [CA W1 + CG W5].
11. `module-publishes-a-small-surface`: what an entry is [CG W3].
12. `module-publishes-a-small-surface`: the types a published method takes are published with it [RC F12].
13. `entry-per-kind-of-reader`: a shared part that is no module follows it; an implementation a
    process provides is a kind of reader [CA W3 + RC S31; CG W17 rewords its Purpose].
14. `ordered-flow-has-one-coordinator`: writes that must never disagree are one aggregate in one
    module; a need for a shared transaction is a misplaced boundary [CA W4].
15. `aggregate-has-one-writer`: what its root is [CG W8].
16. `port-speaks-the-domain`: what a port and an adapter are; a storage access and a service over
    one client are no ports [CG W10].
17. `comment-says-why` (owner): exported declarations carry a one-line doc in 65 of 97 cases in
    chat, against "none by default" [RC §3.10].

Rewrite: `wrap-provides-the-same-tag`, its example built on `layerNoDeps` with the wrap the only
closed construction [RD A12], its span clause moved to `effect-function-form` [RD A13].

**Design-roles-naming (20)**
1. `transport-stays-in-the-handler`: the one read before the call resolves what the caller names,
   a record by its owner or a command's target [RC F8].
2. `transport-stays-in-the-handler`: what a contract is [CG W14]; its "declared error passes
   through" clause or `failures-handled-once-in-a-tail`'s, one home [RC §4.13].
3. `one-entry-unit-per-actor-and-aggregate`: what an actor is; a web framework's controller is the
   handler [CG W7].
4. `concurrent-rule-is-a-guard-in-the-write`: never a row lock a read takes (`SELECT … FOR UPDATE`) [CX W5].
5. `fact-sent-after-its-commit`: the message carries ids, never the data [CG W16].
6. `fact-sent-after-its-commit`: the commit is the outermost one; a savepoint has not committed [CX W9].
7. `started-work-always-ends`: the unit ends the record it started, never one found again by a
   wider key [CX W6; a recorded bug].
8. `deployed-contract-renamed-by-migration`: an applied migration is never edited [CD W10].
9. `argument-shapes-derive-from-the-model`: what a domain service is [CG W11].
10. `argument-shapes-derive-from-the-model`: a `Pick` of the update variant's fields [RC S18].
11. `argument-shapes-derive-from-the-model` (owner): `<Aspect><Model>Where` for a service's own
    act, or the six existing types are renamed [RC F3].
12. `name-carries-its-role`: an instance a stack declares is named for its role [RC S28].
13. `service-named-by-its-role`: the `Messager` row "runs the command's own checks" [RD O6].
14. `verb-marks-the-kind-of-work`: `list` takes no where (every record, one owner's, a page) [RC F1].
15. `name-and-body-say-one-thing`: "the project's glossary" becomes "the project's always-loaded
    instructions" [CG W1b].
16. `one-concept-one-form`: the same replacement [CG W1].
17. `one-concept-one-form`: a domain word that collides with a library's keeps one form per sense [CG W2].
18. `one-concept-one-form`: the neighbours are found before a new name or signature, and the
    search is named when none exists [CM W2; dispute C15].
19. `operations-grouped-by-meaning` (owner): one rule says where a used-once helper sits,
    beside its flow or inside it [RD R10 + RC S30, against EC `step-used-once-stays-in-its-flow`].
20. `effect-commit-to-send-uninterruptible`: a start and the tail that ends its work, too [CX W7].

**Effect-core (17)**
1. The library rule (merged with TD's): the project's own call of an API is no evidence of what it does [CM W6].
2. `flow-reads-in-run-order`: a value read by one call alone may be yielded in that call's
   argument; its subject never [RC F9; the owner's status-move form].
3. `flow-reads-in-run-order` / `plumbing-sits-on-the-step-it-serves`: a group of steps one plumbing
   wraps whole is one expression [RC S19].
4. `step-used-once-stays-in-its-flow`: a step that carries its own region's plumbing
   (interruptibility, a transaction) is a declaration [RC F2].
5. `no-interface-before-a-second-implementation`: a repository is the contract a service needs;
   no port over it [CX W2].
6. `unit-closes-over-its-own-dependencies` / `setting-read-by-who-knows-it`: a per-stage setting
   stays open in every construction; the process's root provides it [RC F5].
7. `failed-record-keeps-its-text`: no code or tag beside the text until a reader branches on one [CX W8].
8. `effect-module-for-the-shape`: only a `null` a library returns stays a ternary [RD A16].
9. `absence-spelled-by-its-kind`: by `UndefinedOr.map`, never a ternary on `undefined` [RD A16].
10. `effect-function-form`: a wrap's re-implemented operation adds no span; its added step does [RD A13 + RC S17].
11. `effect-function-form` (owner): the tracing criterion; the code matches "a service's method and
    a move are traced, a check is not" [EC open 1 + RC S16 + TD Not covered].
12. `effect-function-form` (owner): a span named apart from its variable, or a rename to `billTo` [RD R4].
13-15. The layer rule (merged with DR's `effect-layer-names`): a framework builder's group layer is
   named for its role there; a library client's layers are statics of our class, one per source of
   its settings; a part a test recomposes is a constant beside the class [RC F4, F6, S22].
16. `log-recover-annotate-apart`: an interrupt is logged where it is seen [RC S20; probe P4 first].
17. `error-carries-what-its-readers-read`: its Applicability fitted to the code is dropped; the
    three wire errors without a `message` getter become `Later` lines [RC §1; sweep #2, #30].

Also: rename `policy-is-parts-and-a-preset` (CG defect 4); DS's "a layer provided once, at the
outer site" was handed to EC and not received (RD §3.3): add it or drop it (owner).

**Tests-drizzle-alchemy (26)**
1. `test-checks-a-requirement`: which case shows each boundary: a limit's last accepted and first
   refused value; a property over generated inputs; an interrupt sent inside a shielded span; one
   journey through the public API, which is no wiring restated [CT W1 = CC W2; CC put it in
   `bug-fix-lands-with-its-failing-test`: one home].
2. `test-checks-a-requirement`: what a write hands its boundary is no mapping restated [RC S24].
3. `rule-tested-once-at-its-lowest-unit`: a handler that reads before its call is tested on that read too [RC F7].
4. `bug-fix-lands-with-its-failing-test`: a new behaviour lands the same way [CC W1].
5. `backend-behaviour-proven-on-the-backend`: each constraint the schema adds has its case [CD W7].
6. `backend-behaviour-proven-on-the-backend`: a repository's round trip of its rows is our code [RC S26].
7. `unit-test-doubles-only-its-boundaries`: a handler's test doubles the services it calls [RC §4.3].
8. `case-owns-its-environment`: what a seam is [CG W15].
9. `assertion-sees-what-it-claims` (owner): a tuple a helper documents may stay, or none may [RC S25].
10. `assertion-sees-what-it-claims`: a failure's text that the requirement names is asserted beside its class [RC S27].
11. `fixture-is-a-default-and-its-variants`: a rule over a pick of fields takes plain values in its test [RC S23].
12. `invariant-held-by-the-database`: a key over the pair for a sibling of the same parent too [CD W1].
13. `invariant-held-by-the-database`: a child a running total sums takes no delete action [CD W2].
14. `invariant-held-by-the-database`: its Subject names a writer past the code's checks, not only rivals [CX W4].
15. `implied-value-is-stored`: a link to other rows is no implied value [CD W3; else it contradicts DR `record-written-by-its-producer`].
16. `model-rules-beside-the-model`: a state is derived on read; a stored lifecycle field is a status [CG W9].
17. `stored-record-declared-once`: what a read model is [CG W13].
18. `storage-crossed-in-one-place`: a second stored form crosses through a function of its own [CD W6].
19. `storage-crossed-in-one-place`: the clause binds the crossing function; a caller above writes its literal [RC F11].
20. `repository-question-is-a-where`: an insert takes the table's whole row type [CD W4].
21. `repository-question-is-a-where`: a single-row relation over many rows states its order [CD W5].
22. `repository-question-is-a-where`: a repository is a data access object, not DDD's repository [CG W12].
23. `repository-question-is-a-where`: one where type whose members each require one key [RC S29].
24. `write-opens-no-transaction`: "of one module" [RD A4].
25. `effect-model-variants`: `Model.Sensitive` for any field no client may see [RC S21].
26. `disposable-resource-in-the-scope-that-closes-it` (owner, CD Q2): a store's own expiry for an
    incomplete upload [CD W8].

**L2 and process (15)**
- L2: `line-earns-its-place`: a cut for load only past a fifth of the targeted load; no line
  steers a built-in tool [CM W4a, W4b]. `one-home-per-fact`: the home loads where the thing is
  checked too; a binding project fact's home is its folder's `CLAUDE.md` [CL W5, RD O12].
  `rule-is-one-trait`: front matter holds only the scope; the Subject names where the rule can be
  broken; a narrower rule's scope lies inside its general rule's [CL W1, W2, W4].
  `instruction-file-within-its-limit`: rules sharing a file share one scope [CL W3].
  `lesson-replaces-a-line`: a constraint becomes a rule line, never a hook, lint or check, none
  about size; a lesson that is a project fact goes to the `CLAUDE.md` where it binds [CM W3, CC D5].
  The tie-break: "concrete harm" defined as a behaviour a test or a user sees go wrong; an owner's
  explicit instruction, recorded with the rule it bends, stands [RD §2 risk, RD O8].
- Process: `commit-is-one-whole-change` (a tool's forced next commit) [CT W3];
  `commit-has-one-author` (an author is who made the change judged) [RD A23];
  `commit-message-shape` (`Closes #n`) [CM W5]; `github-squash-without-review-notes` (subtree lines) [CT W2].

### 1.3 Against "a minimal set whose combinations cover the cases"

**Still a case rather than a pattern** (each holds one situation or one site):
- DR `nested-route-is-the-link` and DR `record-written-by-its-producer`: three stop pairs made
  general; the DR basis asks the owner to confirm (§7.7).
- TD `effect-app-layer-fresh-in-a-test`: one site (`stand.test-layer.ts`).
- EC `json-schema-annotation-on-the-encoded-side`: one library gotcha.
- EC `failed-record-keeps-its-text`: one record kind in the code (a Run).
- TD `implied-value-is-stored`: one value in the code (a chat's state), with two exceptions now.
- TD `effect-test-comparators`: a bundle of runtime gotchas (Bun, chai).
- DS `guard-wrap-names-every-operation`, DS `status-move-is-a-checked-transition`, DS
  `aggregate-has-one-writer`, DR `one-entry-unit-per-actor-and-aggregate`: narrower cases of one
  general rule each (wrap-or-compose, business-rule-is-pure, one-owner-per-record, the role table).
- DR `effect-commit-to-send-uninterruptible`, DR `effect-delivery-tail-ends-by-tag`: the Effect
  form of a principle's clause (DR's own misfit 3).
- The three owner-optional rules: one site, one decision, one page.

**Pairs that could be one rule with an Applicability.** The first three are duplicates and are
already counted as merged in §1.1; the rest are candidates for the merge pass, each about −1 rule,
about −12 in all, each to be re-replayed:
1. DS `ordered-flow-has-one-coordinator` + DR `cross-module-flow-has-one-orchestrator`.
2. EC `library-api-checked-at-its-source` + TD `library-facts-from-the-pinned-version`.
3. EC `layers-are-statics-of-their-service` + DR `effect-layer-names`.
4. DS `business-rule-is-pure` + TD `model-rules-beside-the-model` (+ `status-move` as its Applicability).
5. DS `one-owner-per-record` + DS `aggregate-has-one-writer`.
6. DS `wrap-or-compose-by-who-needs-it` + DS `guard-wrap-names-every-operation`.
7. DS `comment-says-why` + DS `workaround-is-labelled`.
8. DR `concurrent-rule-is-a-guard-in-the-write`, whose clauses DS `method-applies-its-own-rules`
   and TD `write-names-its-rows`, `update-writes-only-what-it-changes`, `invariant-held-by-the-database`
   each state again: keep it and strip them, or drop it.
9. DR `argument-shapes-derive-from-the-model` + TD `service-where-is-model-values`.
10. DR `effect-delivery-tail-ends-by-tag` into EC `failures-handled-once-in-a-tail` /
    `log-recover-annotate-apart` (the `Effect.ignore` clause is in both).
11. EC `error-channel-holds-what-callers-settle` + EC `error-type-is-exactly-what-it-raises`.
12. EC `service-only-for-what-the-context-gives` + EC `no-interface-before-a-second-implementation`.
13. DS `module-publishes-a-small-surface` + DS `entry-per-kind-of-reader` (RC F12 pulls between them).
14. EC `step-used-once-stays-in-its-flow` + DR `operations-grouped-by-meaning`'s used-once clause (R10).
15. DR `name-carries-its-role` + DR `service-named-by-its-role` (the service case with its table).

---

## 2. Defects of the basis to fix before any rule is written

1. **One requirement in 2-5 rules across groups, 14 places** (RC §4.6-14, RD §3.2, CL defects
   1-5, CX D1). Fix: one table of homes, one clause per home; merges 1-3 of §1.3.
2. **Pulls the per-group checks missed.** Cross-group: A12, A13, R10, O6, A4, A19, the writer's
   fields (RD §3.1); transport × unit-test-doubles, argument-shapes × storage-crossed,
   one-source × stored-record (RC §4.1-5). Within a group, passed as "agree": small-surface ×
   entry-per-kind, storage-crossed × service-where, test-checks × double-is-plainest, unit-closes
   × setting (RC §4). Fix: the drafted Applicabilities of §1.2.
3. **15 false findings on accepted code and 17 split readings** (RC), **9 dispute failures**
   (RD). In 6 of the 11 rules, the reason the code is so was moved out as a "project fact" (RC
   §5.1). Fix: §1.2's clauses, then re-replay the 25 units and 68 cases on the fixed text.
4. **The basis keeps `docs/knowledge/` binding.** Rules 17 and 18 bind "the project's glossary";
   two rules keep an edge only "with a recorded decision" that lives in `decisions.md`; the
   project-fact sections home facts in `architecture.md`, `tooling.md › …` (an anchor that does
   not exist, CT D2), `database.md#guards`, `aws.md` (CA defect 1, CC D1-2, CX D4-5, CG defect 1).
   Fix: CG W1/W1b; the owner picks the record of a kept edge; every fact names its `CLAUDE.md`.
5. **The basis breaks its own `one-concept-one-form`.** "entry" in 3 senses, "store" 2, "policy" 2,
   "guard" 3, "owner" 3, "contract" 3, "module" 3, "read model" 2, "state" for a status, "refusal"
   for a table's rejection, and one flow called coordinator, orchestrator and use case (CG §5);
   14 terms used and defined nowhere (CG §4). Fix: one word per concept across the basis; each
   definition in the rule whose Subject it is (CG Q2).
6. **Dangling names.** DR cites five effect-core names that do not exist
   (`contract-states-exactly-what-crosses-it`, `library-read-at-its-source`,
   `library-module-before-hand-rolled`, `each-failure-has-one-settler`,
   `context-holds-only-what-only-it-gives`: CC D4, CX D2); four hand-offs were not received (the
   outer-site provide, "no field nobody reads", spans per kind of model rule, "a set is one
   question": RD §3.3). Fix: map each to a merged rule or state it.
7. **A fitted Applicability and a refuted fit claim.** `error-carries-what-its-readers-read`
   exempts a verified inconsistency; "0 `flatMap` on a `yield*`" rests on a single-line grep that
   misses `chat-replier.service.ts:78-79` (RC §1). Fix: drop the exemption; re-check every "the
   code agrees" against `code-sweep.json` with multi-line searches (RC §5.3).
8. **Absolute words and examples that collide across rules.** "A service's method always does"
   (A13), "never a field-by-field mapping" (S24); DS's idiom example fails EC (A12). Fix: sweep every
   always/never/every against narrower Subjects, and every example against all five bases (RD §4.2).
9. **Subjects name where the thing belongs, not where it can be broken** (CL defect 7), so a scope
   read from them misses break sites. Fix: CL W2, then assign scopes.
10. **The tie-break.** Two bases write B1 as open, but the owner settled it (`lab.md:205-207`;
    CC D7); "concrete harm" is undefined (RD §2); its owner-instruction clause sits in design while
    the commit rules it must bend are workflow (O8). Fix: the L2 clauses of §1.2, loaded always.
11. **Covers that disagree.** The closed-set copy: CD W9 asks a comparing test for `RunStatus` /
    `runStatuses`, CX W3 and RC F13 say the row's decode compares them (probe P3). The bug-kind →
    test-kind table: CT W1 in `test-checks-a-requirement`, CC W2 in `bug-fix-lands` (one home). The
    module definition: CX W1 vs CG W4. The repository-is-no-port clause: CX W2 vs CG W10.
12. **Settled by research, not by the owner:** A38, A1, the forced copy (test against ask, DS §5
    item 18), the role table kept inside DR rule 15, rules 4 and 12 made general (TD §6.9, DR §7.7).
    Fix: confirm in the owner round.
13. **The workflow basis rests one choice on a removed memory** (`effort-follows-the-risk` on
    `explicit-model-for-typed-agents`, CM D6). Fix: cite `toolkit.md › agent-model-fits-the-task`.

---

## 3. The project layer

### 3.1 Line counts

"Asked" sums the covers' drafted lines, overlaps merged by me (the rings: CA, CG PF-r6, CC; the
module map: CA A1, CX PF-A3/A4, CG PF-a1, CC; commands: CT PF1, CC; dependencies: CT PF4, CC;
library paths: CC, CL). Estimates, in physical lines; "removed" is links, narration and lines the
basis covers (CC §1; CL's table, the rows on `.claude/CLAUDE.md` and the workspace links).

| `CLAUDE.md` | now (`wc -l`) | new fact lines asked | removed | would hold | limit |
|---|---|---|---|---|---|
| `.claude/` (root) | 40 | ~67 | ~13 | **~94** | 40 |
| `application/` | 28 | ~55 | ~8 | **~75** | 40 |
| `kernel/` | 32 | ~35 | ~6 | **~61** | 40 |
| `apps/` | 38 | ~22 | ~6 | **~54** | 40 |
| `runtime/` | 33 | ~9 | ~5 | ~37 | 40 |
| `packages/` | 18 | ~5 | ~3 | ~20 | 40 |
| `scripts/` | 40 | 0 | ~4 | ~36 | 40 |
| **total** | **229** | ~193 | ~45 | **~377** | |

What the root is asked to take (deduplicated): the rings and their import order (5); commands:
`make`, one unit file by vitest, never `bun test`, e2e one run per tree, a target runs in its tree
(8); a dependency with its tsconfig reference, Bun's two pins, the vendor step (4); the vendored
library paths (2); Alchemy only by a file's subpath (3); the test folders (2); a new architecture
constraint is a rule line, never a guard (3); the domain words that collide with a library's (Run,
message, Context, Retry, usage, user secret: ~15, CG PF-r1..r5); entries and specifiers (3); the
checks that refuse code (2); shared test support's place (3); `.env.example` (3); catalogs (2,
optional); Effect-native first, DDD in Effect's forms, every resource from the Alchemy stack (9,
CM §3); stop and ask before a destructive command (1); `make review-rules` (2).

### 3.2 What the root must and must not hold

It loads in every agent (2,724 loads, `verified.md:109`), researchers (139 spawns) and
general-purpose agents (130) included (CL §5).
- **Must hold:** what binds in every folder and in a plan before any file is touched: the rings
  and the import order (`dependencies-point-one-way` says "the order is the project's map"), the
  commands, how a dependency is added, where the libraries' sources are, the repository-wide
  policy lines, the lab trigger, `main` only by squash, English.
- **Must not hold:** a rule (the 48 rules that load on every source file would add 48 lines and
  lose their Applicability, whose absence is 52% of rejections: CL §5); a requirement resting on a
  link into `docs/knowledge/`; a link to a rule file (rules load by path); narration a tool prints;
  a fact of one folder; the lab's moves; history.

### 3.3 Capacity: options (the owner decides)

- **(a) Lift the 40-line limit for the root alone.** A split of an always-loaded file saves no load
  (CC D8). Cost: ~90 lines in every agent; the size line is parsed verbatim by
  `.misc/lint/markdownlint-cli2.mjs:21-28`, so the lint changes in the same commit.
- **(b) Domain words out of the root** into `application/` and `apps/` (where the colliding code
  is written). Cost: writers in `kernel/` miss them; root falls to about 80, still over.
- **(c) Nested `CLAUDE.md` where facts bind** (`application/core/`, `kernel/data/`, `apps/api/`;
  CX Q3, CD Q4, CA Q3a), each within 40, plus a root holding only the repository-wide lines.
  Cost: more files; a reviewer gets them only by the brief (CL Q5).
- The covers recommend (c) for the workspaces; none settles the root, which no option brings
  under 40 without cutting the domain words or the policy lines.

---

## 4. Loading: the same lines for the implementer and the reviewer

**Layout** (CL §1, built and counted in `scratchpad/loading/`):
- one folder per layer or library: `principles/`, `effect/`, `typescript/`, `drizzle/`,
  `alchemy/`, `always/`; several traits per file, every file one scope, split at the file limit;
  47 files; a library's folder drops in or out whole;
- scopes by own folders, never `**/*.ts`, which matches 26,035 vendored files; one folder per
  pattern, `*` and `**` only, no braces (git's glob expands none);
- `always/` (no `paths:`): the tie-break, claim-only, the merged library rule (57 lines);
- the 10 process rules out of the always-loaded set (owner Q3).

**Measured before → after** (`rule-filters.mjs --paths`, basis text before §1.2's clauses, which
add about 10% to the code groups):

| what is read or written | today: files / traits / lines | basis layout: files / traits / lines |
|---|---|---|
| `chat-messager.service.ts` | 40 / 160 / 2,108 | 30 / 94 / 1,397 (27 / 80 / 1,201 path-scoped) |
| a diff of 4 files | 45 / 186 / 2,387 | 38 / 114 / 1,697 (1,569 without process) |
| a read of `repos/effect/.../Layer.ts` | 24 / 95 / 1,270 | 3 / 14 / 196 |
| a read of `architecture.md` | 5 / 22 / 254 | 3 / 14 / 196 |

The floor is 48 rules, 718 lines on every own `.ts` file.

**Parity.** The implementer holds a superset of the reviewers' list, since loading is a union over
the files it touched (CL §3). What breaks "the same lines" is on the review side:
- the three Rules reviewers are split by rule folder: on the diff of 4, 18 of the 21 co-loaded
  cross-group pairs go to different reviewers; the tie-break reaches one of them;
- `make review-rules` lists no `CLAUDE.md`: `kernel/CLAUDE.md` reached 1 of 64 Rules reviewers
  against 19 of 69 implementers (`verified.md:121`).

Options: R1 one Rules reviewer (~1,700 lines), R2 three reviewers split by the diff's files, each
with its files' rules and `CLAUDE.md`. **The neighbour lab is about to settle the opposite:**
`chore/lab-team-harness` at `1d0ead108b`, `lab.md:405-408`, `[D:ai]`: "the Rules pass starts one
reviewer per rules folder". The finding belongs in that lab now.

**Two more facts the layout rests on:**
- Claude Code reads only `paths` from a rule's front matter and strips the rest (docs).
- A session started in the main tree does not match folder patterns under
  `.claude/worktrees/<x>/` (CL's table, the `SKILL.md:183-186` row); an implementer in a worktree must start there.

---

## 5. What is cut, by store

| store | today | after | what goes, and the row it rests on |
|---|---|---|---|
| rules | 213 blocks, 2,942 lines, 51 files | ~118 rules, ~1,840 lines, ~47 files | 39 units dropped whole or to another group (`lab.md:181-183`); 239 Markdown links and every app symbol (`lab.md:118-122`, the portability `[D]`); the 10 process rules to agent files and the skill (CL Q3); `stops.md` (92 lines) whole, every pair covered or widened (CC §1.9; its own head) |
| `decisions.md` | 2,380 lines, 51 sections | ~520 lines of why | 5 sections whole, 12 rows stale (CX §1: `:7-9`, `:13-15`, `:147-148`, `:169-171`, `:213/:217`, `:274-275`, `:663`, `:684-685`, `:753-755`, `:2225-2229`, `:2324-2348`, `:2356-2379`); restated requirements (`merged.md:739`); keep 15 headings verbatim: 102 lint citations (CX §6) |
| roadmap | 1,448 lines | ~1,080 | 15 delete rows, 58 merge, the research inside entries 7, 9, 35, 37 to `docs/research/` (`matrix-memory-roadmap.md:338-346`); strike `:485-486` before the bun-lint memory goes (CM U11). **Not covered against the basis this round** |
| memory | 38 files (37 topics + index) | ~13 files | cut 5: U9, U11, U21, U24, U50 (CM §1); 20 code-binding units go once their rule or `CLAUDE.md` line lands; 25 process units to the skill and agents; 3 machine facts stay (CM Q3). A copy of the folder first (`lab.md:75-76`) |
| `CLAUDE.md` | 229 lines | ~377 (§3) | 8 lines cut (CC §1: root `:15-16`, runtime `:10-14`, application `:13`, `:28`, apps `:26-28`, `:33-34`, plus one each in the skill and the implementer); 43 covered units leave; ~37 links: 29 into docs (CC §2) and 8 rule anchors (CL's table) |
| docs | 3,571 unscored lines + glossary | person's reading | stale rows: architecture 10 (CA §1, §5), tooling/sdd/testing 7 (CT), database/aws/ai 7 (CD), glossary 1 entry + 6 clauses (CG 1b); glossary's 62 rule-set entries once the widenings land (CG Q3); `domain-map.md` folds into `architecture.md` (`verified.md:259`) |
| skill and agents | `SKILL.md` 279, `stops.md` 92, agents 211 | — | for `lab-team-harness`: 119 process rows (CC 45, CL 21, CM 25, CT 15, CX 9, CA 4); contradicted lines `SKILL.md:208-210`, `shaper.md:29-30`, `reviewer.md:36-37`; history `SKILL.md:236-239`; restated gate `implementer.md:54-56` |

---

## 6. Gaps

### Blockers (the implementation would be wrong without them)

1. **The cross-group merge pass and the defect fixes of §2 are not done,** and the fixed text is
   not re-replayed. Without them L3 writes the 34 findings on accepted code and the 14
   duplicates into rules.
2. **Four probes, read nowhere yet.**
   - P1: Claude Code's path matcher: a slash-less pattern, braces, `!` (docs only; CL Unverified).
   - P2: whether a worktree-isolated subagent bases path rules on its worktree.
   - P3: whether the row's decode or type compares `RunStatus` with `runStatuses` (settles §2.11).
   - P4: whether an interrupt skips `Effect.tapCauseIf` (S20 rests on a code comment).
3. **The project layer's capacity** (§3.3): ~94 root lines against a limit of 40, with the lint
   parsing the limit line.
4. **Review parity**, coordinated with `lab-team-harness` (§4), whose `[D:ai]` splits the Rules
   pass by folder; and where the 10 process rules go (CL Q3).
5. **The owner's word on text that turns on his taste**: the tracing criterion, R4, R10, F3, docs
   on exports, the fitted error exemption, the tuple, the record of a kept edge, whether the
   glossary binds (CC Q2, CG Q1).
6. **Rule file names are referenced in 13 lines of the agents and the skill** (`grep` of
   `service-roles.md|name-and-body.md|rule-conflicts.md|composition.md|minimal.md|tests.md`), and in
   lint messages (`biome-imports.grit` cites `decisions.md ›` headings and a rule id at `:142`). L3's
   renames break them; the agents and the skill are `lab-team-harness`'s (No-go, `lab.md:73-74`).
   Who edits those paths in L3's commit is undecided.

### Not blocking (settled inside their step)

- The four new rules (recommend `behaviour-only-as-asked`; the other three, or a fact line, on the
  owner's word).
- Pair merges 4-15 of §1.3, each with a re-replay of its cases.
- The roadmap's cover against the basis, in L6; owner deferrals a reviewer needs (C08).
- The memory copy before any cut; the roadmap line struck before its memory.
- The 15 lint-cited headings kept in `decisions.md` (L4).
- The ten requirements the code follows that no rule explains (RC §3): exported schema with a
  same-name type, the test `describe` layout, the HTTP group's spans: rule, fact or neighbour, per
  group in L3.
- Code mismatches go to `Later` (No-go: no code change): three wire errors without a getter,
  comments carrying roadmap ids, the closed-set test after P3, six `Where` names if renamed.
- Minor probes: Bun's `Error` keys, the `Keyed` union, traits.sh's decomposability on list rules.
- Owner questions with a recommendation (CT Q2-Q4, CD Q1-Q4, CM Q1-Q3, CA Q1-Q2, CX Q1, Q4).
- **The goal itself is unmeasured.** Every file says so: no run shows an implementer and a
  reviewer reach the same answer. A replay of a past range under today's rules and under the
  new set is a costly run on the owner's word (`lab.md:74-75`); it judges L3, it does not gate
  writing.

---

## 7. The order of work

Each step one commit a person reads at once.

| # | step | changes | seen right by | owner first? |
|---|---|---|---|---|
| 0 | hand-over (now) | the process list and the review-split finding go to `lab-team-harness` | its `[D:ai]` at `lab.md:405-408` revisited | no |
| 1 | L1.4, learn | one consolidated basis (a file per future folder): the merge of §1.3 items 1-3, §1.2's 95 clauses, one vocabulary, no docs home; probes P1-P4; re-replay of the 68 cases and 25 units | duplicates 0; false findings 0; splits only where §6 lists an owner question | no |
| 2 | L1.5, owner round | about 12 questions, each with a recommendation (the list in the summary) | `[D]` lines in `lab.md` | yes |
| 3 | L2, build | rules for rules and the checking skill (below); the size line and its lint parse in one commit | the skill on today's rules names L1's blocks; on the consolidated basis it names only listed owner items | yes, the capacity and process answers |
| 4 | L3.0, build | the project layer: every fact line added, nested files as decided, no link removed yet | `make check` (doc lint: sizes, source paths); line counts against §3 | yes, capacity |
| 5 | L3.1-L3.n, build | one commit per folder (`always/`, `principles/` by scope, `effect/`, `typescript/`, `drizzle/`, `alchemy/`): today's files it absorbs removed, links cut, lint messages and rule-name references fixed | `make check`; `make review-rules PATHS=` on the six files of §4 against CL's table; the L2 skill passes | the taste items of §6.5 before their group |
| 6 | L4, build | docs to the person's reading: decisions ~520 lines with its 15 headings, `domain-map.md` folded, glossary split, stale rows cut | its diff; `make check`; no instruction links a doc | no (cut rows carry their evidence, `lab.md:213-219`) |
| 7 | L5, build | `CLAUDE.md` pointers and narration out; skill and agents through `lab-team-harness`; `stops.md` deleted | the L2 skill on the skills; `make check` | partly |
| 8 | L6, build | roadmap (cover first) and memory (copy first) | the folder's listing; the roadmap diff | no |
| 9 | the goal's replay | a past range reviewed under the old and the new set | findings, rejections, questions counted | yes, costly |

**Do the basis and the covers change what L2 must contain?** Yes. `lab.md:83` lists three layers,
Applicability, the paste test, no two rules on one requirement and one tie-break. The covers add:
1. **Slots for what fits no layer**, as every basis reports: a language's idiom (TypeScript), house
   policy values (40/80, 50, 72, the gitmoji pairs), a project's extension of a closed list (roles,
   suffixes), and definitions (a term defined in the rule whose Subject it is).
2. **"An idiom adds only the library's form"**: a principle and its idiom never state one clause
   (DR §7.3, EC §5.2).
3. **The conditions for "narrower wins by text"**: the general rule names the excluded case by kind;
   no absolute word where a narrower rule takes a case; every example passes every other rule
   (EC §5.1, RD §4.2).
4. **The loading rules**: the Subject names break sites; a scope is own folders, never `**/*.ts`;
   one scope per file; front matter holds only `paths`; a narrower rule's scope inside its general
   rule's (CL W1-W4).
5. **The tie-break completed** (concrete harm, an owner's explicit instruction), loaded always.
6. **A rule that binds an action, not a file, is process** and lives in the agent or skill that acts
   (WF misfit 1, CL Q3), with the trigger line for plans (CC Q4).
7. **The third layer's own rules**: a project fact lives in the `CLAUDE.md` where it binds, names
   no doc, and carries its reason where it decides where code goes (RC §5.1); the limit per file.
8. **The skill checks the whole set, not a group**: duplicates and pulls across groups, one word per
   concept, absolute words, examples against other rules. Its acceptance should include the
   consolidated basis, not only today's rules.

---

## 8. The verdict

Do not start writing rules yet. First run L1.4, which needs no owner: merge the five bases into one
text with one home per requirement, apply the 95 deduplicated clauses and one vocabulary, run the
four probes, and re-replay the 68 cases and 25 units until no false finding remains. In parallel,
hand the review-split finding and the process list to `lab-team-harness`, which is about to fix
the review split by rule folder. Then one owner round settles the root's capacity, where process
rules live, the review split, the glossary, the record of a kept edge, the new rules and the taste
items. With those answers L2 (widened by §7) and then L3, starting with the project layer, can
start.

---

## Evidence

- `git rev-parse --short HEAD` → `109789ea2f`.
- Today's rules: `cat .claude/rules/*/*.md | wc -l` → 2,942; `grep -c '^### '` → 213. Per group
  (bash, by the bases' file lists): DS 10 files 560 lines 39 blocks; DR 10, 561, 31; EC 12, 754, 59;
  TD 12, 697, 54; WF 7, 370, 30. `wc -l .claude/skills/lab/stops.md` → 92.
- Basis: `python3 -I` over `scratchpad/loading/rules.json` → structure 26 / 376, roles 23 / 356,
  effect 33 / 395, tests 30 / 389, workflow 18 / 227; 130 / 1,743.
- `CLAUDE.md` sizes (`wc -l`): root 40, application 28, apps 38, kernel 32, packages 18, runtime 33,
  scripts 40.
- `docs/knowledge/*.md` (`wc -l`): 7,399 in all; decisions 2,380, roadmap 1,448, glossary 686.
- Memory: `ls | wc -l` → 38; `MEMORY.md` 37 lines.
- The limit line: `.misc/lint/markdownlint-cli2.mjs:21-28` matches
  `.claude/rules/workflow/claude-md.md:68` verbatim and throws when reworded.
- The neighbour lab: `git show chore/lab-team-harness:docs/tickets/2026-12-16-1745_lab-team-harness/lab.md`,
  lines 186-192 (docs bind no agent; moving those lines is this lab's) and 405-408 (one Rules
  reviewer per rules folder); branch tip `1d0ead108b`, 2026-12-16 21:50.
- References to rule files: `grep -rn -E 'service-roles\.md|name-and-body\.md|rule-conflicts\.md|composition\.md|minimal\.md|tests\.md' .claude/agents/*.md .claude/skills/lab/SKILL.md | wc -l` → 13.
- Roadmap counts: `matrix-memory-roadmap.md:320-346`.

## Unverified

- Every "after" line count is an estimate from the drafts, not from written rules.
- The project-layer line counts sum the covers' drafts with overlaps merged by my reading.
- Which merges of §1.3 hold without a new split: only a re-replay shows it.
- No agent run on any version of the basis; the replays are one researcher's reading.
- I did not reread the code behind the covers' cut rows; they are the covers' own evidence.
