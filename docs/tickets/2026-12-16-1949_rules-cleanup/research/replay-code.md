# Replay of the proposed basis against today's accepted code

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Read-only in the tree; this file is the only write.
The basis read whole: `basis-design-structure.md`, `basis-design-roles-naming.md`,
`basis-effect-core.md`, `basis-tests-drizzle-alchemy.md`, `basis-workflow.md`. Each unit below was
read whole (`cat -n`) and reviewed with the basis alone, as a reviewer would.

**Answer.** Of 25 units, 2 draw no finding. The basis yields 13 true findings, 17 findings against
accepted code (15 made by a rule's wording, 2 where the code drifted from a rule that both today's
set and the basis state), and 17 findings that hang on a rule read two ways. 10 requirements the
code follows everywhere have no rule in the basis that says why.

**How a finding is classed.**
- **T (true):** the spot is a verified inconsistency in `code-sweep.json` (`real: true`), or a
  defect recorded in `docs/knowledge/roadmap.md:1099-1104`.
- **F (false, rule-made):** accepted code, not marked in the sweep; the rule's text, read as
  written, asks for other code.
- **D (false, drift):** accepted code, not in the sweep, that breaks a requirement today's rules
  and the basis both state plainly. The rule is right; the code or the owner's word must change.
- **S (split):** the rule reads two ways; one reading flags accepted code, the other passes it.
  Under the goal this is a failure too: two agents can apply it differently.

Counts in the structured summary: `cases` = 25 units; `settledOneWay` = units with no F, D or S
(2); `stillSplit` = S findings (17); `noRule` = unexplained requirements (10); `againstOwner` =
F + D findings (17).

## 1. The cases

| # | Unit (kind) | Findings the basis yields | Class |
|---|---|---|---|
| 1 | `application/core/chat/services/chat/chat-store.service.ts` (store) | `list(userId)` is "a read with a filter", so `getMany` (verb rule: "`list` reads every record or a browsed page, with no filter"); `update(fields: Partial<Pick<Chat,…>>)` is no update variant (argument-shapes rule) | F; S |
| 2 | `.../services/facade/chat-replier.service.ts` (role service) | `LlmError` crosses the facade (port-speaks-the-domain); `answer` used once but declared apart (step-used-once); `ReplyChatWhere` is not `<Model>Where` (argument-shapes); `answer(...).pipe(Effect.flatMap(complete), Effect.onError(...))` hides a step in a `flatMap` (flow-reads-in-run-order + plumbing) | T (roadmap.md:1102-1104); F; F; S |
| 3 | `.../domain/run/run-policy.ts` (+ `chat-policy.ts`) (policy) | `Effect.fnUntraced` while `RunMove` is traced: "`Effect.fn` when it should create a tracing span" decides nothing | S |
| 4 | `apps/api/chat/chat.handler.ts` (HTTP handler) | `ChatHandler` is a layer constant not named `<Owner><What>Layer` (effect-layer-names) | F |
| 5 | `apps/queues/chat/reply-to-message.handler.ts` (queue handler) | the interrupt is logged by `Effect.onErrorIf`, not by "a tap (`Effect.tapError`, `Effect.tapCauseIf`)" (log-recover-annotate-apart) | S |
| 6 | `.../domain/run/run.model.ts` (model with errors) | `RunNotRetryableError {}` carries no key (error-carries-what-its-readers-read); `Model.Sensitive` on `failure` and `usage`, which are no secrets (effect-model-variants: "for a secret") | T (sweep #2); S |
| 7 | `.../data/chat.repository.ts` (repository) | none | clean |
| 8 | `apps/api/api.layer.ts` (process layer) | the root provides the three settings' `layerFromConfig`, which "an entry point provides only … clients, the host's resources, the implementation the process picks" forbids (unit-closes-over-its-own-dependencies); `Api*Layer` constants where `ApiApp` could own them as statics (effect-layer-names) | F; S |
| 9 | `kernel/llm/llm.client.ts` (client) | `private static` helpers, not unexported module consts (operations-grouped-by-meaning); `layerClientFromKey`/`FromConfig` as statics of our class, where both layer rules say "a layer for a service declared elsewhere is a constant" | T (sweep #44); F |
| 10 | `apps/rest-api/chat/chat-api.model.ts` (wire schema) | none | clean |
| 11 | `.../__tests__/domain/run/run-policy.test.ts` (pure test) | `Struct.pick` + `deepStrictEqual` instead of `strictEqual` per field (effect-test-comparators); plain picks `{ id, status }`, not a model fixture's variant (fixture-is-a-default-and-its-variants) | T (sweep #98); S |
| 12 | `.../__tests__/services/chat/chat-store.service.test.ts` (service test over mocks) | `assertEquals` on models; `const service`; `chatServiceOver` names no class; the inserted row asserted field by field (test-checks-a-requirement: "never a field-by-field mapping" against double-is-the-plainest: "a case asserts what a write was handed"); `SchemaCodec.encode` beside `encodeRow` in one file | T (#12, #99); T (#108); T (#19); S; D |
| 13 | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts` (queue handler test) | mutable `Array` recorder, not a `Ref`; `Arr.take(5)` compared as a bare tuple | T (#55, #96); S |
| 14 | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts` (repository e2e) | `RepositoryTest` is not `<Model>Test`; "inserts the prices, each column as written" tests what Drizzle guarantees (test-checks-a-requirement) | T (#35, #101); S |
| 15 | `scripts/__tests__/stage/reset.command.test.ts` (script command test) | `instanceOf` + `include(getUserMessage(...))`: "never by its message … alone" (assertion-sees-what-it-claims), where the user message is the requirement | S |
| 16 | `apps/api/__tests__/chat/chat.handler.test.ts` (HTTP handler test) | mutable `Array` recorder; `{ _tag }` raw body; the test asserts the read-then-ask order, while "a handler: the status, the headers, the shape on the wire" (rule-tested-once-at-its-lowest-unit); `yield* response.json.pipe(Effect.flatMap(decode))` | T (#55); T (#56); F; S |
| 17 | `runtime/resources/database.resource.ts` (stack resource) | class `Database` in a `.resource.ts` has no role noun (name-carries-its-role) | S |
| 18 | `scripts/stage/reset.command.ts` (script command) | two calls, `resolve` then `reset`, where "it makes one call … at most one read … filtered by the caller as its owner" (transport-stays-in-the-handler) | F |
| 19 | `.../services/chat/chat-aggregator.service.ts` (aggregator) | the busy check reads before the transaction (flow-commits-whole-or-writes-nothing); `AggregateChatComplete` a `type = {}` among interfaces (one-concept-one-form); `runs.update(run, yield* RunMove.fail(...))` "inside out" (flow-reads-in-run-order); `AggregateChatWhere`, `AggregateChatComplete` not `<Model>Where`/`<Model><Method>` | T (roadmap.md:1099-1101); T (#80); F; F |
| 20 | `.../services/facade/chat-messager/chat-messager.service.ts` (messager and its wrap) | comments carry "roadmap 39" and "`active-runs-hardening`" (comment-says-why: "never carries a ticket id"); the wrap's `ask`/`retry` untraced, while "a service's method always does" span (effect-function-form against wrap-provides-the-same-tag) | D; S |
| 21 | `.../data/run.entity.ts` (entity) | `setColumns` restates the fields the model lets an update set (one-source-per-fact's test: "must the other change too?" yes); one `Keyed` where over three keys, where "a read by either of two keys takes one where per key" | F; S |
| 22 | `.../domain/run/run-move.ts` (move) | `ensureRunMove` and `move` are unexported module consts, while step-used-once says "a piece of a model's rule … leaves the flow under a name in its model's group" | S |
| 23 | `.../services/facade/user-chat-controller.service.ts` (controller) | `{ id: where.id, userId: where.userId }` "rebuilds a where (copies … its fields) before handing it on" (storage-crossed-in-one-place, and the tests basis's own pair 19); `list(userId)` as in #1 | F; F |
| 24 | `application/core/chat/index.ts` (module entry) | 5 exported `*Where` types with no outside reader (module-publishes-a-small-surface: "gains a name only when an outside reader takes it"); `ChatAssistant`, an adapter a process provides, fits no "kind of reader" (entry-per-kind-of-reader) | F; S |
| 25 | `kernel/data/chat/run.table.ts` (table) | `RunFailure`, `RunUsage`, `runStatuses` are copied in the model with no test comparing them (one-source-per-fact: "the reader keeps its own copy, and a test compares the copy with the source") | F |

Units: 2 clean (#7, #10); 9 with only S beside any T (#3, #5, #6, #11, #13, #14, #15, #17, #22);
14 with at least one F or D.

**Missed verified inconsistency.** Sweep #2 marks `RunActiveError` and `RunNotRetryableError`
(`run.model.ts:65,71`) and sweep #30 `IdentityUnknownError` as real: wire errors with no `message`
getter beside ones that have it. The basis's `error-carries-what-its-readers-read` gained an
Applicability, "a wire error that a handler returns and no tail logs is read by its client alone",
which its author wrote to fit the code (effect-core basis §4 open item 2). It exempts exactly the
verified inconsistency, so the basis now calls the drift correct.

**A claim in the effect-core basis that the code refutes.** It says `git grep -E 'yield\*
.*\.pipe\(Effect\.flatMap'` finds 0 sites, so "the code agrees". The grep is single-line.
`git grep -n -A1 -E "yield\* [^;]*\.pipe\($"` finds `chat-replier.service.ts:78-79`,
`yield* answer(started).pipe(` / `Effect.flatMap((answered) => aggregates.complete(...))`, in
accepted code (case #2), and `chat.handler.test.ts:93-95` in a test (case #16).

## 2. Failures and the fix for each

Grouped by the rule that produces them; the fix is the Applicability or wording that settles the
case one way, written without naming another rule. Where the code drifted (D), no Applicability
should stop the finding.

### F: false findings made by a rule's wording (15)

1. **verb-marks-the-kind-of-work (design-roles 16), `list`** — #1 `ChatStore.list(userId)`, #23
   `UserChatController.list(userId)`. "`list` reads every record or a browsed page, with no filter"
   reads `userId` as a filter; sweep #6 (`real: false`) says the code's line is "`list` takes no
   `where`". Fix: "`list` takes no `where`: every record, those of one owner it is given, or a
   browsed page; a read over a `where` is `getMany`."
2. **step-used-once-stays-in-its-flow (effect-core)** — #2 `answer` in `ChatReplier`. Its
   Applicability frees only a model's rule and a tail's recovery; `answer` is the one region
   marked `Effect.interruptible` inside an uninterruptible method. Fix: "a step that carries
   plumbing of its own region (interruptibility, a transaction) is a declaration, however few its
   callers."
3. **argument-shapes-derive-from-the-model (design-roles 13), names** — #2 `ReplyChatWhere`, #19
   `AggregateChatWhere`, `AggregateChatComplete`. The rule's examples fix `<Model>Where` and
   `<Model><Method>`; its own basis lists six such types as "break the rule today", while sweep #8
   (`real: false`) calls the per-service `Pick` one consistent style. Fix: either the Applicability
   "a service names the filter it takes for its own act (`<Aspect><Model>Where`); `<Model>Where` is
   the record owner's", or the owner decides the six types are to be renamed (then they are T).
4. **effect-layer-names (design-roles 23)** — #4 `ChatHandler`, a constant layer from
   `HttpApiBuilder.group` for a group the contract declares. Sweep #51 (`real: false`) says the
   handler and middleware constants rightly differ. Fix: "a layer a framework's builder returns for
   a group or middleware declared elsewhere is named for its role there (`<Group>Handler`)."
5. **unit-closes-over-its-own-dependencies + setting-read-by-who-knows-it (effect-core)** — #8.
   `git grep layerFromConfig` outside tests: provided only at `apps/api/api.layer.ts:63-65,85` and
   `apps/workers/workers.main.ts:26`; every service leaves its setting open
   (`ChatMessager.layerWithLimits`, `ChatReplier.layer`). The Applicability lists only "an
   implementation the process picks, a platform service and a client" as open, and "the unit's own
   construction reads [the setting]" reads as the consumer's layer. Fix: "a per-stage setting stays
   open in every construction over it; the process's root provides it, read from its
   configuration."
6. **effect-layer-names (design-roles 23) and layers-are-statics-of-their-service (effect-core),
   both Applicabilities** — #9 `LlmClient.layerClientFromKey`/`layerClientFromConfig`. Both say a
   layer for a service declared elsewhere is a constant; the owner's form (today's
   `naming-groups.md`: "a library client's layer is a static on our class built over it") went to
   the project facts. Fix in one rule only: "a library client's layers are statics of a class of
   ours named for that client, one per source of its settings."
7. **rule-tested-once-at-its-lowest-unit (tests)** — #16, the ask case asserts
   `['getOne', …], ['ask', …]`. "A handler: the status, the headers, the shape on the wire" reads as
   a closed list. Fix: "a handler that reads the record before its call: also that read and what it
   passes on."
8. **transport-stays-in-the-handler (design-roles 1)** — #18 `reset`: `stages.resolve` then
   `stages.reset`. The one read allowed is "the read that finds the record the caller acts on,
   filtered by the caller as its owner", which a CLI target is not. Fix: "the one read before the
   call resolves what the caller names: a record by its owner, or a command's target."
9. **flow-reads-in-run-order (effect-core)** — #19 `runs.update(started, yield*
   RunMove.complete(...))`, the owner's status-move form (today's `domain-rules.md` writes it as the
   requirement; the basis moved it to project facts). "Never inside out" catches a `yield*` inside an
   argument. Fix: "a value read by one call alone may be yielded in that call's argument; its
   subject never."
10. **one-source-per-fact (design-structure), setColumns** — #21. The test "must the other change
    too?" answers yes for `RunStatement.setColumns` and the model's `FieldExcept(['update', …])`.
    The code keeps both on purpose: the repository writes `Struct.pick(set, setColumns)`, its own
    guard (kernel-data convention 15-16, 3/0). Fix: "a narrower list a lower layer keeps as its own
    guard (the columns a statement may write) is no copy."
11. **storage-crossed-in-one-place (tests-drizzle)** — #23. "No call site … rebuilds a where
    (copies, picks or tests its fields) before handing it on", and the basis's pair 19 adds "does not
    rebuild the where", while the controller copies `{ id, userId }` and its comment (`:58-61`) says
    why: a whole record passed as `where` filters by every field, which service-where-is-model-values
    forbids. Fix: scope the clause to the crossing: "the function that crosses to the store takes
    the `where` as it is; a caller above writes the literal it filters by."
12. **module-publishes-a-small-surface (design-structure)** — #24. `git grep` finds no reader
    outside the module of `ReplyChatWhere`, `TitleChatWhere`, `UserChatWhere`, `UserMessageWhere`,
    `UserRunWhere`. entry-per-kind-of-reader says the services' entry carries "the types their methods
    take"; small-surface says a name is exported only when taken. Fix: small-surface's
    Applicability: "the types a published method takes are published with it."
13. **one-source-per-fact (design-structure), the copy's test** — #25. Only `activeRunStatuses`
    has a comparing test (`run-store.service.test.ts:72-78`); its comment gives the code's boundary:
    "no call hands one to the other, so no type compares them". `RunFailure`, `RunUsage` and the
    status list are compared by the decode of the row into the model. Fix: "…a test compares the copy
    with the source, where no type or decode between them does."

(F counts per unit: #1, #2 ×2, #4, #8, #9, #16, #18, #19 ×2, #21, #23 ×2, #24, #25 = 15.)

### D: findings against accepted code where the rule is right (2)

14. **comment-says-why** — #20 `chat-messager.service.ts:145,150-151` carry "roadmap 39" and
    "(`active-runs-hardening`)". Today's `comments.md` › what-a-comment-never-holds forbids the same.
    No Applicability should stop it; the owner keeps the comments or they lose the ids.
15. **one-concept-one-form (design-roles 18)** — #12 `chat-store.service.test.ts:167`,
    `SchemaCodec.encode(Chat)(chat)` where the file's other cases call `encodeRow(Chat)(chat)`. A sweep
    miss, not a rule fault.

### S: rules read two ways (17)

16. **effect-function-form, tracing** — #3, #22 (and sweep #0, #1, #84). "`Effect.fn` when it
    should create a tracing span" is the open item 1 of the effect-core basis; the code's split
    (checks untraced, moves traced; a wrap's added step traced) is stated nowhere. Fix: write the
    criterion; the effect-core basis's option (c) "only a service's method and a move are traced"
    matches the code.
17. **effect-function-form × wrap-provides-the-same-tag** — #20. "A service's method always" spans
    against "a method it adds is `Effect.fnUntraced`" (the wrap re-implements `ask`, `retry`; the
    idiom's example settles it, its Requirement does not). Fix: the general rule's Applicability "a
    wrap's own implementation of an operation adds no span; its added step does".
18. **argument-shapes-derive-from-the-model, update fields** — #1. "Derived from the model's own
    field declarations" passes `Partial<Pick<Chat,…>>`; "new or changed fields use the model's …
    update variants" does not. Fix: "a `Pick` of the update variant's fields, or of the model's where
    the variant holds them alike".
19. **flow-reads-in-run-order + plumbing-sits-on-the-step-it-serves** — #2
    (`chat-replier.service.ts:78-81`), #16 (`chat.handler.test.ts:93-95`). Is a write in a
    `flatMap` under one shared `onError` a hidden step? Fix: "a group of steps that one plumbing
    wraps whole is one expression".
20. **log-recover-annotate-apart** — #5. The tap list is closed; the handler's comment says an
    interrupt skips every catch and tap (unverified here). Fix: "an interrupt is logged where it is
    seen (`onErrorIf` on `Cause.hasInterrupts`)."
21. **effect-model-variants, `Model.Sensitive`** — #6. "For a secret" against
    stored-record-declared-once's "whether a client may see it". Fix: "a field no client may see,
    a secret included: `Model.Sensitive`."
22. **effect-layer-names, the constants** — #8. "A layer that no single class owns" — does `ApiApp`
    own `ApiServicesLayer`? Sweep #51: they are parts a test layer recomposes. Fix: "a part a test
    recomposes is a constant beside the class."
23. **fixture-is-a-default-and-its-variants** — #11. Test data "for a domain model" built through
    its constructor, against a rule typed over a `Pick` taking plain values. Fix: "a rule over a pick
    of fields takes plain values in its test."
24. **test-checks-a-requirement × double-is-the-plainest-for-its-job** — #12. "Never a
    field-by-field mapping" against "a case asserts what a write was handed" (the row). Fix in the
    first: "what a write hands its boundary is no mapping restated."
25. **assertion-sees-what-it-claims, tuples** — #13, #16. "Never a bare tuple that a comment
    explains": is a log line `[level, message, ids…]` with no comment such a tuple? Fix: "a tuple a
    helper returns in its documented order may stay a tuple", or forbid it outright.
26. **test-checks-a-requirement, library** — #14. "Each column as written" on a repository's e2e:
    our insert, or Drizzle's? Fix in backend-behaviour-proven-on-the-backend: "a repository's
    round trip of its rows is our code".
27. **assertion-sees-what-it-claims, message** — #15. The user message is the requirement under
    test. Fix: "a failure's text that the requirement names is asserted beside its class."
28. **name-carries-its-role** — #17. Its Subject lists service, error, handler, use case, client,
    mapper; a stack's resource is in neither the Subject nor the "no role noun" list. Fix: "an
    instance a stack declares is named for its role in the system."
29. **repository-question-is-a-where** — #21. "One where per key": a union per key inside one type
    (`Keyed<…, 'id' | 'userMessageId' | 'userId'>`), or a type per key? Today's text tied it to
    `Keyed`; the basis lost that. Fix: "…one where type whose members each require one key".
30. **step-used-once-stays-in-its-flow × operations-grouped-by-meaning** — #22. "A piece of a
    model's rule leaves the flow under a name in its model's group" against "a helper that one flow
    uses stays unexported beside it". Fix: "…under a name, a static of its group when exported, else
    beside the group."
31. **entry-per-kind-of-reader** — #24. `ChatAssistant`, an adapter the workers provide, is neither
    a model, a service others call, nor a message. Fix: add "an implementation a process provides".

## 3. Requirements the code follows that no rule explains (10)

The basis lets an agent copy these from a neighbour but not say why, and several moved to "project
facts" with their reason dropped.

1. Checks untraced, moves traced, a wrap's added step traced (policies 6/6 untraced, the one Move
   traced; sweep #0). The tests basis lists "spans per kind" as Not covered.
2. A status move as `Store.update(record, yield* Move.x(record))`, under the status read — a
   project fact now, and flow-reads-in-run-order argues against it (F9).
3. A repository update writes `Struct.pick(set, setColumns)` (3/0): the lower layer's own guard (F10).
4. Per-stage settings stay open in every service layer and are provided at the root (F5).
5. A library client's layers are statics of our class, `layerClientFrom<Source>` (F6).
6. An exported schema has a same-name type, `export type X = typeof X.Type` (chat 12/0, usage 8/0,
   kernel 14/0).
7. Test layout: `describe('<Service>')` with a `describe('<method>')` each; `describe('<Group>.<fn>')`
   for static groups. Sweep #21, #85, #104 are verified breaks the basis cannot judge.
8. A copied definition gets a test only where no type or decode compares it (F13).
9. The HTTP group builder untraced, each endpoint `Effect.fn('<Group>Handler.<endpoint>')`, a
   constant endpoint without a span (handler-span was dropped; sweep #50).
10. Exported declarations carry a one-line doc in domain words (chat 65/97 exported declarations,
    runtime 74/97), while comment-says-why says "none by default"; an implementer copying the
    neighbours and a reviewer applying the rule will disagree on every new export.

## 4. Across groups: one requirement twice, or two rules pulling apart

**Pulling apart**
1. effect-core `effect-function-form` ("a service's method always" spans) × design-structure
   `wrap-provides-the-same-tag` ("a method it adds is `Effect.fnUntraced`"). Seen at #20
   (`chat-messager.service.ts:158-166`); also `llm.client.ts:81`.
2. effect-core `step-used-once-stays-in-its-flow` Applicability (a rule's piece "in its model's
   group") × design-roles `operations-grouped-by-meaning` Applicability (a one-flow helper stays
   unexported beside it). Seen at #22.
3. design-roles `transport-stays-in-the-handler` (one owner read, then one call: two services) ×
   tests `unit-test-doubles-only-its-boundaries` ("a transport handler's test doubles the one
   service the handler calls"). Seen at #16, which doubles two.
4. design-roles `argument-shapes-derive-from-the-model` (`<Model>Where`; a controller's filter
   "picked from the model, never from a store's filter") × tests-drizzle `storage-crossed-in-one-place`
   ("no call site rebuilds a where") — the controller must write a literal from its own filter. Seen
   at #23.
5. design-structure `one-source-per-fact` × tests-drizzle `stored-record-declared-once` × the
   dropped entity-file-statics: one says the update's columns are one fact, the code keeps the
   repository's own list. Seen at #21.

**One requirement in two or more rules** (each is a place where two agents may cite different
words for one thing)
6. effect-core `library-api-checked-at-its-source` and tests-drizzle
   `library-facts-from-the-pinned-version`: the same requirement, worded differently.
7. effect-core `layers-are-statics-of-their-service` and design-roles `effect-layer-names`: both
   name `layer`, `layer<Variant>`, `layerTest` and the constant for a service declared elsewhere —
   and both carry the clause behind F6.
8. "One module's writes commit in one transaction": design-roles `flow-commits-whole-or-writes-nothing`,
   tests-drizzle `write-opens-no-transaction`, design-structure `aggregate-has-one-writer` and
   `ordered-flow-has-one-coordinator` ("no transaction spans two modules"), design-roles
   `cross-module-flow-has-one-orchestrator` (the same, again).
9. Rival writers: design-roles `concurrent-rule-is-a-guard-in-the-write` states "a count across
   records … overshoot accepted", "fails as a defect when it changes no row" and "sets only the
   fields its writer owns"; tests-drizzle `invariant-held-by-the-database` (the count), `write-names-its-rows`
   (the defect) and `update-writes-only-what-it-changes` (the fields) state each again.
10. A rule is a pure function and the record owner holds none: design-structure
    `business-rule-is-pure` and `domain-lives-in-modules`, tests-drizzle `model-rules-beside-the-model`.
11. The cross-module flow: design-structure `ordered-flow-has-one-coordinator` and design-roles
    `cross-module-flow-has-one-orchestrator` (both bases list it as unmerged).
12. The record owner and the aggregate writer: design-structure `one-owner-per-record`,
    `aggregate-has-one-writer` and the `Store`/`Aggregator` rows of design-roles
    `service-named-by-its-role`.
13. A failure's mapping at the entry: design-roles `transport-stays-in-the-handler` ("a domain error
    whose transport answer is declared once passes through") and effect-core
    `failures-handled-once-in-a-tail` (its Applicability says the same).
14. A service's `where`: design-roles `argument-shapes-derive-from-the-model` and tests-drizzle
    `service-where-is-model-values` (owner required, narrowing in place).

**Within one group, found by the replay** (each basis's own pairwise check said "agree")
- design-structure: `module-publishes-a-small-surface` × `entry-per-kind-of-reader` (F12).
- tests-drizzle: `storage-crossed-in-one-place` × `service-where-is-model-values` (F11);
  `test-checks-a-requirement` × `double-is-the-plainest-for-its-job` (S24).
- effect-core: `unit-closes-over-its-own-dependencies` × `setting-read-by-who-knows-it` (F5).

## 5. What must change first

1. **Settle the 15 F findings before writing any rule.** They come from 11 rules, and in 6 of them
   the reason the code is so was moved to "project facts" (F5, F6, F9, F10, F3's names, the
   handler's span). A project fact that decides where code goes is a rule; dropping it turns an
   accepted pattern into a finding.
2. **Run the merge across groups (section 4) before the owner reads rules one by one.** Five pairs
   pull apart and nine requirements are stated in two to five rules; every basis checked pairs only
   inside its own group, and three within-group pulls passed those checks too.
3. **Check every Applicability against `code-sweep.json`, not against the code.** One
   Applicability (error-carries-what-its-readers-read) exempts a verified inconsistency, and one
   claim of fit (0 `flatMap` on a `yield*`) rests on a single-line grep.

## Evidence

- Units read whole with `cat -n` (or `sed -n` in two parts for the two longest tests; the second
  half of `chat.handler.test.ts`, lines 136-477, was not read).
- Sweep classes: `python3` over `code-sweep.json` (`inconsistencies[i]` zipped with `verified[i]`,
  111 each), dumped to the scratchpad `sweep-list.txt`; full reasons printed for #2, #12, #23, #30,
  #44, #46, #56, #57, #98, #99, #108.
- Recorded defects: `docs/knowledge/roadmap.md:1099-1104` (the busy check before the transaction at
  `chat-aggregator.service.ts:80,102-109`; `LlmError` across `chat-replier.service.ts:21,36`).
- Outside readers of the chat entry's names: `git grep -l "\b<Name>\b" -- ':!application/core/chat'
  ':!repos' ':!docs' ':!.claude'` → no file for the five `*Where` types; `ChatAssistant` in
  `apps/workers/workers.layer.ts`, `UserRunLimit` in `apps/api/api.layer.ts`.
- Settings' layers: `git grep -n layerFromConfig` over source, statics excluded → only
  `apps/api/api.layer.ts:63-65,85` and `apps/workers/workers.main.ts:26`.
- Copies with a test: `git grep -n "activeRunStatuses\|runStatuses\|RunUsage\b"` over tests → only
  `run-store.service.test.ts:78` compares a copy.
- Multi-line `flatMap` on a `yield*`: `git grep -n -A1 -E "yield\* [^;]*\.pipe\($"` over source,
  tests excluded → `chat-replier.service.ts:78-79`.

## Unverified

- Whether a reviewer given only the basis raises each F and S as judged here: no agent was run;
  each class is my reading of the rule's text against the code.
- That an interrupt skips `Effect.tapCauseIf` (the claim in `reply-to-message.handler.ts:26-30`);
  not probed, so S20's fix rests on the code's comment.
- That `Keyed<…, 'id' | 'userMessageId' | 'userId'>` is a union with one member per key (S29); its
  definition in `packages/db` was not read.
- Lines 136-477 of `chat.handler.test.ts` and the bodies of `StageService.resolve`/`reset` were not
  read.
