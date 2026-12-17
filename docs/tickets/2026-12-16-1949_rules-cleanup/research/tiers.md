# Tiers of the 104 consolidated rules

The hypothesis under test, not yet the owner's decision. **Strict**: a break costs a bug, lost or
wrong data, a security hole, an irreversible contract, or the structure (a boundary, a dependency
direction, where a kind of code lives); a reviewer flags it from the rule's text. **Form**: a break
costs reading and consistency only; a finding stands only where the changed unit departs from at
least two agreeing neighbours of its kind in its folder or module, each cited `path:line`. A
neighbour counts only where it faced the same choice the line makes: at the cited line it settled
the same question between the same options (a function passed by its name or written as a lambda;
identity or a deep comparison for a value the unit hands back unchanged; which record key an error
carries for a read by two keys). A unit of the same kind that never met the choice (its callback
computes inline, so no named function stood to be passed; its unit returns a new value) is no
neighbour for that line and agrees on nothing it decides. **Split**: the rule's strict clause and
its form clause are read apart, both written in the cost column.

Source: two independent tierings (A leaning to form, B leaning to strict) of
`docs/tickets/2026-12-16-1949_rules-cleanup/research/consolidated/*.md`. Where they agreed the
tier is taken; where they disagreed (30 rules, and the owner-optional one) the rule and the code it
governs were reopened and decided by one question: what goes wrong in a month if a break goes
unnoticed.

## Table

| folder | rule | tier | what a break costs | both agreed? |
|---|---|---|---|---|
| always | two-rules-pull-apart | split | Strict: the side with a concrete harm wins, and where both sides harm the owner picks; else a silent bug. Form: with no harm, keep the code as it stands or the neighbours' side | yes |
| always | library-facts-from-the-pinned-version | strict | A name from another version compiles and behaves differently, or a wrong library claim decides a change | yes |
| always | claim-only-what-was-seen | strict | A false "tests pass" in a commit or finding is trusted, and the owner decides on it | yes |
| principles-structure | unit-keeps-one-purpose | form | A unit with two purposes still runs; fixes and tests touch more places. The harmful case, a check every caller must pass, is wrap-or-compose's | no (A form, B split) |
| principles-structure | wrap-or-compose-by-who-needs-it | strict | Composed where every holder needs it: a caller or a later operation skips the limit. Wrapped where some need it: callers get a check or retry nobody asked | no (A split, B strict) |
| principles-structure | variation-is-a-value | form | A method name per variant or a read per key: a wider interface and more round trips; results stay right | no (A form, B split) |
| principles-structure | minimal-inside-each-unit | split | Strict: a fold, merge or dropped unit is proposed to the owner, never made in passing (a purpose moves into another unit). Form: the plainest body, dead code removed | no (A form, B split) |
| principles-structure | one-source-per-fact | strict | A copied limit, route or status list drifts; two paths enforce different values | yes |
| principles-structure | behaviour-only-as-asked | split | Strict: no unasked default, fallback, retry or cap (hides failures, untested). Form: where the plan states what each addition saves | yes |
| principles-structure | module-publishes-a-small-surface | split | Strict: outside code imports only names an entry exports, never a file behind it. Form: how entries are cut (wildcard, one entry per name, per kind of reader) | no (A split, B strict) |
| principles-structure | dependencies-point-one-way | strict | An upward import or a cycle ties parts to change together; undoing it is a restructuring | yes |
| principles-structure | domain-lives-in-modules | strict | A rule or model in a shared part couples every module to it | yes |
| principles-structure | port-speaks-the-domain | strict | Client types leak into the domain; a changed upstream answer fails deep in a flow | yes |
| principles-structure | files-sit-with-what-changes-with-them | form | A misplaced file inside a module still works; a move is a rename | yes |
| principles-structure | depend-toward-stability | strict | A stable module imports a volatile one and changes with it | yes |
| principles-structure | no-interface-before-a-second-implementation | form | An interface over one implementation repeats methods; removable, no wrong result | yes |
| principles-structure | one-owner-per-record | strict | A write past the record owner or aggregate writer skips its checks; the invariant breaks | yes |
| principles-structure | module-flow-in-its-own-service | strict | A handler that orders calls or opens the transaction lets a caller skip or reorder the module's rules | yes |
| principles-structure | method-applies-its-own-rules | strict | A method relying on an earlier call accepts a bad change when another caller skips it | yes |
| principles-structure | sync-call-or-event | strict | An event where the flow needs the work: the flow finishes without it. A call where an event fits: the caller fails with the callee, and the dependency points the other way | no (A split, B strict) |
| principles-structure | cross-module-flow-is-one-use-case | strict | A cross-module transaction or event chain leaves partial writes and blocks extracting a module | yes |
| principles-structure | business-rule-is-pure | split | Strict: a pure rule in its module, never in the record owner, model or handler. Form: pick or whole type, piece size, group name | yes |
| principles-structure | status-move-is-a-checked-transition | split | Strict: moves checked against one table, the write conditioned on the status read, a user's refusal typed. Form: the refusal error's name | yes |
| principles-structure | comment-says-why | form | A what-comment goes stale; an unmarked workaround is harder to find. Code runs the same | yes |
| principles-structure | flow-reads-in-run-order | form | Calls nested inside out read worse; behaviour unchanged | yes |
| principles-structure | plumbing-sits-on-the-step-it-serves | form | A retry as a wrapper or a branch reads worse; same behaviour | yes |
| principles-structure | step-used-once-stays-in-its-flow | form | A distant helper used once means a jump to read it | yes |
| principles-structure | new-abstraction-copies-its-precedent | strict | A registry or builder without the precedent's brand or compile-time refusal reopens bugs the library closed; a new abstraction has no neighbours to compare with | no (A form, B strict) |
| principles-structure | parameters-readable-at-the-call | split | Strict, outside test code: no two positional parameters of one type that can swap unseen (wrong data). Form: the two-positional limit, the options object, the smallest whole value; and the whole rule in test code, which writes no data a system keeps (a swap there turns its case red, or is the test rules' matter) | no (A form, B split) |
| principles-structure | composed-function-states-its-type | form | A changed failure type errors at the caller, not the function; still a compile error | yes |
| principles-structure | plumbing-is-functions-and-a-preset | split | Strict: the order typed, and no preset member added again (a doubled retry, a mapping before the retry that hides its errors). Form: functions plus a preset, never a flag | no (A form, B split) |
| principles-structure | variation-by-a-closed-key-is-a-total-table | split | Strict: a new key fails the type check, never falls to a default or an `if` chain. Form: which total form (`satisfies Record`, indexed literal) and the row layout | no (A split, B strict) |
| principles-structure | service-only-for-what-the-context-gives | split | Strict: a shared client and a seam a test replaces are services (else a pool per call, or nothing to double). Form: everything else stays a plain function or constant | no (A form, B split) |
| principles-structure | unit-closes-over-its-own-dependencies | split | Strict: a unit every host takes wrapped has no closed unwrapped construction (a host bypasses the wrap). Form: which construction provides what | no (A split, B strict) |
| principles-structure | setting-read-by-who-knows-it | strict | A stack value read by variable name gets the wrong value where code runs; a secret misplaced | yes |
| principles-roles-naming | transport-stays-in-the-handler | split | Strict: no rule in the handler, one application call, no transport below it. Form: where a wire shape is mapped | yes |
| principles-roles-naming | one-unit-per-actor-and-aggregate | split | Strict: an actor's reads filter by the records' user (else records leak across users). Form: one unit, methods not a service per child | yes |
| principles-roles-naming | record-written-by-its-producer | strict | A placeholder written ahead stays after a failure; copied content drifts | yes |
| principles-roles-naming | flow-commits-whole-or-writes-nothing | strict | A refused flow leaves partial rows; a transaction holds rows through an outside call | yes |
| principles-roles-naming | concurrent-rule-is-a-guard-in-the-write | strict | A rival writer breaks the rule between read and write; a process lock fails across instances | yes |
| principles-roles-naming | fact-sent-after-its-commit | strict | A consumer finds no record, or a rolled-back write is announced | yes |
| principles-roles-naming | started-work-always-ends | strict | A failed or interrupted record stays pending forever | yes |
| principles-roles-naming | delivery-is-safe-to-repeat | strict | A redelivery charges, emails or writes twice | yes |
| principles-roles-naming | argument-shapes-derive-from-the-model | split | Strict: a required record key or bound and user, no whole record as a filter. Form: derivation, `Where` names, the declaring file | yes |
| principles-roles-naming | message-names-the-fact | split | Strict: a deployed tag or queue names the fact (a rename needs a migration). Form: listener names, spelling | yes |
| principles-roles-naming | deployed-name-renamed-by-migration | strict | A rename drops queued work, breaks deployed callers or replaces a resource with its data | yes |
| principles-roles-naming | nested-route-is-the-link | strict | An unlink route that deletes the shared thing loses data; a route is a published contract | yes |
| principles-roles-naming | name-carries-its-role | form | An off-list role noun or suffix makes the unit harder to place | yes |
| principles-roles-naming | verb-marks-the-kind-of-work | form | An off-list verb reads worse. Its harm, a read that writes, is name-and-body's strict clause; held twice it is two findings for one break | no (A form, B split) |
| principles-roles-naming | name-and-body-say-one-thing | split | Strict: a read- or pure-named body with a hidden write or send. Form: intent wording, no "and", vague words | yes |
| principles-roles-naming | one-concept-one-form | form | A synonym or off-neighbour signature reads inconsistently. Its harm, a re-made operation, is one-source-per-fact's | no (A form, B split) |
| principles-roles-naming | error-channel-holds-what-callers-settle | split | Strict: a failure some caller settles is typed, never a defect, a `throw` or `unknown`; no failure is an empty value. Form: a failure no caller settles raised as a defect rather than thrown (a throw there ends the work as the defect would); flat classes, no re-wrap, unions (a re-wrap fails to compile at each `catchTag`) | no (A split, B strict) |
| principles-roles-naming | not-found-is-a-value-below-its-reader | split | Strict: a not-found from a credential read never echoes the credential. Form: which layer turns the absence into a failure | yes |
| principles-roles-naming | failures-handled-once-in-a-tail | split | Strict: settled once, by the flow that knows its meaning; a lower unit passes it on, never swallows it (a send that failed reported as done). Form: written at the tail, not mid-flow | no (A form, B split) |
| principles-roles-naming | failed-record-keeps-its-text | split | Strict: the full cause kept on the record and never served by the API (lost, or leaked). Form: no code or tag until a reader branches | no (A split, B strict) |
| effect | effect-module-for-the-shape | split | Strict: no `===` on records, no `JSON.stringify` for log text (a wrong answer, a throw). Form: every other module-for-shape choice | yes |
| effect | invariant-lives-in-the-schema | split | Strict: constraint, brand, closed set and default on the schema (else another path builds invalid values). Form: `Schema.brand`, `Literals`, `.pick` spellings | no (A split, B strict) |
| effect | absence-spelled-by-its-kind | split | Strict: never `{ key: undefined }`, a cast or `!`; an always-present value is required. Form: `Option`, absent key, `UndefinedOr` spelling | yes |
| effect | json-schema-annotation-on-the-encoded-side | form | A dropped annotation changes the generated document, which the OpenAPI snapshot test and the web client's generated names show at once | no (A form, B strict) |
| effect | effect-function-form | form | Span names and traced-or-not differ; a span on a lifelong loop spoils traces, not data | no (A form, B split) |
| effect | effect-generator-form | form | `Effect.Do`, `use` or a pipe: same behaviour, reads differently | yes |
| effect | callback-is-a-lambda | split | Strict: a function with optional or overloaded parameters never passed by name (`map(parseInt)` gives NaN, compiles). Form: every other tacit callback | no (A form, B split) |
| effect | pipeable-function-takes-its-subject-last | form | A lambda around a partial call; reading only | yes |
| effect | pure-code-returns-plain-values | form | An Effect around a pure value; callers yield for nothing | yes |
| effect | service-key-is-unique-by-its-path | split | Strict: keys unique (else two services share one slot silently). Form: the exact path spelling | yes |
| effect | layers-are-statics-of-their-service | form | A layer named or placed off-pattern is harder to find. The wrap-only-closed-construction clause is unit-closes-over's strict clause | no (A form, B split) |
| effect | provide-from-the-nearest-dependency | form | `provideMerge` or a flat list reads out of build order; reaching an exposed inner service is a break of one-owner-per-record or the module surface, flagged there | no (A form, B split) |
| effect | wire-error-is-a-schema-tagged-error | strict | A wire error that cannot encode answers 500, or an internal error is encoded onto the wire | yes |
| effect | error-carries-what-its-readers-read | split | Strict: an error that re-types an outside client's failure keeps the client's report as text or `cause` (the only evidence of that failure). Form: the record key and the other fields, the text's wording and getter (a missing or other key costs an operator's reading; the flow's ids sit on every line by log-recover-annotate-apart) | yes |
| effect | log-recover-annotate-apart | split | Strict: a delivery tail never swallows a defect (`catchCause`, catch-all, `ignore`). Form: taps, levels, text, annotation place | yes |
| effect | wrap-provides-the-same-tag | split | Strict: a wrap provides the same tag (else holders get the unwrapped service). Form: `layerNoDeps`, `.of` spelling | no (A split, B strict) |
| effect | effect-write-to-its-follow-up-uninterruptible | strict | An interrupt between commit and send, or start and tail, leaves a record stuck | yes |
| typescript | operations-grouped-by-meaning | form | A top-level function is found by search, not its group | yes |
| typescript | static-calls-static-by-class-name | strict | A static method using `this`, held as a value in a table, throws at its call; the compiler accepts it | no (A form, B strict) |
| tests | test-checks-a-requirement | split | Strict: a limit tested at both edges, an invariant by property (an off-by-one ships green). Form: no case for a library, the types or restated code | yes |
| tests | rule-tested-once-at-its-lowest-unit | form | Repeated rule cases break together; nothing goes untested | yes |
| tests | behaviour-lands-with-its-failing-test | strict | A change no failing test proves can regress unseen | yes |
| tests | test-verdict-is-determined | strict | Assertions on open values or retries pass by chance and hide races | yes |
| tests | backend-behaviour-proven-on-the-backend | strict | A constraint, guard or rollback proven only on a double can be dropped unseen | yes |
| tests | unit-test-doubles-only-its-boundaries | split | Strict: no inner unit of a module, the test's own or another's, is doubled (a doubled inner unit drifts from the real one, so the test stays green over a broken module; another module's inner unit doubled crosses its boundary). Form: where a handler's or a command's test cuts (the services it calls doubled, or more run real over the platform's doubles) | no (A split, B strict) |
| tests | double-is-the-plainest-for-its-job | split | Strict: no double interprets queries or stores data, each holds only the flow's operations. Form: stub, recorder or script order | yes |
| tests | case-owns-its-environment | strict | Shared or ambient state makes cases pass or fail by timing or by an env file | yes |
| tests | case-reads-whole | form | Hooks or loops scatter a case; it checks the same thing | yes |
| tests | assertion-sees-what-it-claims | split | Strict: the comparator sees every field, a failure compared whole, a log line by level and message. Form: how expected parts are named | yes |
| tests | fixture-is-a-default-and-its-variants | form | Restated fixture fields make cases noisier; verdicts unchanged | yes |
| tests | test-support-lives-with-its-users | form | Near-copies of helpers; finding and reuse suffer | yes |
| tests | test-support-stays-in-tests | strict | Production ships doubles, or a unit test needs a backend | yes |
| tests | check-change-seen-failing | strict | A lint or boundary ban silently stops refusing code | yes |
| tests | effect-test-is-an-effect | form | `runPromise`, `Effect.scoped` or the wrong clock fail loudly or read worse; the ambient-config harm is case-owns-its-environment's | no (A form, B split) |
| tests | effect-double-is-a-layer | split | Strict: a double goes to an open construction (a closed layer ignores it and runs the real one). Form: `Layer.mock` or a `Ref` recorder | yes |
| tests | effect-app-layer-fresh-in-a-test | strict | The app reuses test-built instances through the shared memo map; the test checks another wiring | yes |
| tests | effect-test-comparators | split | Strict: never `deepStrictEqual` on an Error (passes errors whose fields differ). Form: which comparator per kind | yes |
| data-and-deploy | invariant-held-by-the-database | strict | A script or rival writer stores rows the rule forbids; a cascade drops counted rows | yes |
| data-and-deploy | implied-value-is-stored | split | Strict: every write updates a stored total; no id list copies a foreign key. Form: store versus derive | yes |
| data-and-deploy | stored-record-declared-once | strict | Hand-written shapes drift: an update overwrites an insert-only field, the API serves a hidden one | yes |
| data-and-deploy | storage-crossed-in-one-place | strict | A where copied field by field drops a condition; hand encoding corrupts stored values | yes |
| data-and-deploy | repository-question-is-a-where | split | Strict: record key or bound required, single-row order stated, whole row on insert. Form: one method per kind of statement | yes |
| data-and-deploy | write-names-its-rows | split | Strict: a write reaches only named rows, and a miss is a defect, never a success. Form: it returns nothing | no (A split, B strict) |
| data-and-deploy | write-opens-no-transaction | strict | A write that commits alone splits its flow's commit | yes |
| data-and-deploy | update-writes-only-what-it-changes | strict | Writing the record as read overwrites a rival's change | yes |
| data-and-deploy | effect-model-variants | strict | A wrong variant writes an insert-only field, serves a secret, or a hand-set time is skipped by the path that forgets it | no (A split, B strict) |
| data-and-deploy | drizzle-where-is-its-filter | strict | An empty filter rendered by a second renderer runs over every row; a table constant in a relational query names the wrong alias | no (A split, B strict) |
| data-and-deploy | disposable-resource-in-the-scope-that-closes-it | strict | Finalizers never run: sockets held in frozen Lambdas, leftover test state, open multipart uploads | yes |
| data-and-deploy | alchemy-stack-value-not-read-at-plan | strict | The deployer's shell value ships as the function's secret instead of the stack's | yes |
| data-and-deploy | drizzle-descending-index-states-its-null-order (owner-optional, not counted) | form | The index cannot serve the DESC sort; slower queries, no wrong row | no (A form, B strict) |

## Counts

| folder | rules | strict | form | split |
|---|---|---|---|---|
| always | 3 | 2 | 0 | 1 |
| principles-structure | 32 | 13 | 9 | 10 |
| principles-roles-naming | 20 | 8 | 3 | 9 |
| effect | 17 | 2 | 7 | 8 |
| typescript | 2 | 1 | 1 | 0 |
| tests | 18 | 7 | 5 | 6 |
| data-and-deploy | 12 | 9 | 0 | 3 |
| **total** | **104** | **42** | **25** | **37** |

Agreed: 74 of 104; disagreed: 30 (A's tier held in 17, B's in 13), plus the owner-optional rule.

Lines, counted by script over the rule blocks (heading to the last line before the next heading;
the files' tables, `Derived` and `Left out` sections excluded): all 104 blocks 1,960 lines; strict
rules 723; split rules 746, of which their Requirement sections 272; form rules 491. The strict
rules and the strict clauses together are at most 995 lines (723 + 272, a split rule's whole
Requirement counted as an upper bound of its strict clause); at least 723.

## Disagreements and what held

1. **unit-keeps-one-purpose** (A form, B split) → form. A second purpose in a unit changes where
   later fixes land, not what runs; the harmful case is wrap-or-compose's strict clause. Note: the
   root `CLAUDE.md` bolds this line, so the owner may want it strict.
2. **wrap-or-compose-by-who-needs-it** (A split, B strict) → strict. Both branches decide which
   callers get a behaviour: one way a caller skips the check, the other way callers get a check
   nobody asked for.
3. **variation-is-a-value** (A form, B split) → form. One read per key costs round trips, not a
   wrong answer; performance is not among the strict costs (see the open point below).
4. **minimal-inside-each-unit** (A form, B split) → split. A fold removes a unit and moves its
   purpose, which no neighbour comparison can judge; the plainest body is form.
5. **module-publishes-a-small-surface** (A split, B strict) → split. The import past an entry is
   the boundary; how an entry is cut varies in the code (wildcard in `kernel/llm/index.ts:1-2`,
   `kernel/config/index.ts`, named in every `application/*/*/index.ts`) and costs reading.
6. **sync-call-or-event** (A split, B strict) → strict. Both wrong picks change an outcome (the
   flow ends without the work, or fails with the callee) and flip which module depends on which.
7. **new-abstraction-copies-its-precedent** (A form, B strict) → strict. A new abstraction has no
   neighbours by definition, so the form tier's test could never fire; what it guards is a
   compile-time refusal whose absence lets bugs through.
8. **parameters-readable-at-the-call** (A form, B split) → split. Two positional parameters of one
   type swap with no compile error (wrong data); the rule's Applicability allows only distinct
   types or an order that is the call's meaning. A said such swaps are excepted; they are not.
9. **plumbing-is-functions-and-a-preset** (A form, B split) → split. A doubled retry or a
   misordered mapping changes what runs; the code has no preset yet (`grep -i preset` over the
   source: no match), so no neighbour shows it.
10. **variation-by-a-closed-key-is-a-total-table** (A split, B strict) → split. Totality is the
    strict part; the code writes it one way (`as const satisfies Record<…>`, 10 sites, e.g.
    `application/core/chat/domain/run/run-move.ts:18`), and the row's layout is form.
11. **service-only-for-what-the-context-gives** (A form, B split) → split. A client built per call
    opens a pool per call; a seam built as an import cannot be doubled. Otherwise service or
    function is form.
12. **unit-closes-over-its-own-dependencies** (A split, B strict) → split. Only the wrap clause
    fails silently; a requirement leaked to callers is a compile error, a repeated graph costs
    reading.
13. **verb-marks-the-kind-of-work** (A form, B split) → form. Its harm (a `get` that writes) is
    name-and-body-say-one-thing's agreed strict clause; one break, one finding.
14. **one-concept-one-form** (A form, B split) → form. Its harm (an operation made again) is
    one-source-per-fact's; the rest is the neighbour test itself.
15. **error-channel-holds-what-callers-settle** (A split, B strict) → split. In the pinned effect
    4.2.1 `catchTag`'s tag is bounded by `K extends Tags<E>`
    (`node_modules/.bun/effect@4.2.1/node_modules/effect/dist/Effect.d.ts:4526`), so a re-wrap
    fails to compile at each existing catch; the silent losses are a defect, a throw, an empty
    value or `unknown`.
16. **failures-handled-once-in-a-tail** (A form, B split) → split. A lower unit that settles a
    failure reports success for work that failed (wrong data); where it is written is form.
17. **failed-record-keeps-its-text** (A split, B strict) → split. A spare code or tag column costs
    a field kept in step, not a leak or a loss.
18. **invariant-lives-in-the-schema** (A split, B strict) → split. Off the schema the value goes
    unchecked on another path; which schema spelling holds it is form.
19. **json-schema-annotation-on-the-encoded-side** (A form, B strict) → form. The annotations in
    the code are identifiers (`apps/rest-api/chat/chat-api.model.ts:8,15,19`,
    `apps/rest-api/usage/usage-api.model.ts:22`); a dropped one changes the OpenAPI snapshot
    (`apps/rest-api/__tests__/openapi.test.ts`) and the web client's generated names
    (`Makefile:83-90`), both loud.
20. **effect-function-form** (A form, B split) → form. A span left open by a lifelong loop spoils
    a trace, not data or a contract.
21. **callback-is-a-lambda** (A form, B split) → split. `['1','2','3'].map(parseInt)` compiles and
    gives `[1, NaN, NaN]`: a silent wrong value.
22. **layers-are-statics-of-their-service** (A form, B split) → form. B's strict clause is the
    wrap clause of unit-closes-over-its-own-dependencies, stated there.
23. **provide-from-the-nearest-dependency** (A form, B split) → form. An exposed inner service
    harms only when reached, which one-owner-per-record or the module surface flags.
24. **wrap-provides-the-same-tag** (A split, B strict) → split. Another tag leaves holders
    unwrapped (strict); `layerNoDeps` and `.of` spelling are form.
25. **static-calls-static-by-class-name** (A form, B strict) → strict. `this` in a static method
    held as a value throws at the call and the compiler accepts it; a neighbour cannot show
    whether a static will later be held as a value.
26. **unit-test-doubles-only-its-boundaries** (A split, B strict) → strict. A double of an own
    inner unit drifts from it as a fake database does (the agreed strict clause of
    double-is-the-plainest); the code already runs own units real and doubles repositories and
    other modules' services (e.g. `application/core/chat/__tests__/services/chat/chat-store.service.test.ts:22`).
27. **effect-test-is-an-effect** (A form, B split) → form. Ambient config is
    case-owns-its-environment's strict clause; running the effect by hand fails loudly or costs
    speed.
28. **write-names-its-rows** (A split, B strict) → split. The reach and the miss are strict;
    returning nothing is form.
29. **effect-model-variants** (A split, B strict) → strict. Each variant decides what an insert or
    update encodes or the API serves; an id or time set by hand must be remembered on every path.
30. **drizzle-where-is-its-filter** (A split, B strict) → strict. "One shared renderer" is what
    keeps an empty filter from running over every row; a second renderer is exactly the break.
31. **drizzle-descending-index-states-its-null-order** (owner-optional, A form, B strict) → form.
    Rows stay correct; only the sort is slow.

## Open points

- Performance is in neither tier's list: a read per key (3) and an index that cannot serve its
  sort (31) are form here. Whether a slow query counts as a bug is the owner's call.
- The strict-clause line count of the split rules is bounded (0 to 272 lines), not measured
  clause by clause.
- Item 25: no search was made for a static that uses `this` in today's code.

## Round 4: changes after the three tiered replays

The tier changes below come from the false and two-way findings of `tier-replay-seen.md`,
`tier-replay-unseen.md` and `tier-replay-fresh.md`; the rule edits that go with them, and the
Applicability edits that kept a rule's tier, are in `fix-r4.md`. The line counts above are the
round-3 text's and were not recounted.

- **Neighbour test** (top of this file): a neighbour counts only where it faced the same choice.
  Fresh F2 stood on four lambdas that computed inline and never had a named function to pass;
  seen W2 compared a check that hands its input back with units that return new values.
- **unit-test-doubles-only-its-boundaries**, strict → split (item 26 reversed in part). Its
  strict harm, a doubled inner unit drifting, is not at stake where a handler's or a command's
  test runs more for real (fresh W7); where that test cuts is reading and test isolation.
- **parameters-readable-at-the-call**: the strict clause binds code outside tests. Wrong data
  needs code whose output a system keeps; a test helper's swap turns its case red (fresh F1).
- **error-carries-what-its-readers-read**: the record key moves to form. A missing or other key
  costs an operator's reading, and the flow's ids are on every line anyway; the client's report
  stays strict, the only evidence of an outside failure (unseen T-b and §8).
- **error-channel-holds-what-callers-settle**: the sentence "a failure is never a `throw`" now
  has a tier per clause (unseen T-e): a settled failure thrown is strict, an unsettled one
  thrown is form, an empty value is strict for both.
