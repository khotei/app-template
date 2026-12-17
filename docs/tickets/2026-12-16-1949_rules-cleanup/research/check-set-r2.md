# Check of the consolidated rule set, round 2

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`
(`docs/rules-cleanup`), read-only; this file is the only write. A draft for the main session; the
owner decides.

**Read whole:** `lab.md` (Intent, L1 Notes); `research/readiness.md`; the seven files of
`scratchpad/audit/consolidated/` (`always`, `typescript`, `principles-structure`,
`principles-roles-naming`, `effect`, `tests`, `data-and-deploy`), with `claude-md-lines.md`,
`pending-owner.md` and `allocation.md` §2 (vocabulary); `check-set-r1.md` (to see which of its 50
fixes landed). Today's rules under `.claude/rules/` were read where a requirement's home is
checked. Accepted code re-read where a finding rests on it (paths below).

## Answer

The set is not ready to replay. Of **105 rules** read (104 counted plus the owner-optional
`drizzle-descending-index-states-its-null-order`), **63 are clean** and **42 fail** on
**41 findings** (ids G1-G41): 8 false findings on accepted code, 10 two-way readings, 6 pulls
between rules (2 of them an example that breaks another rule), 3 duplicates, 12 terms used in two
senses or defined where their users do not load, 1 rule not portable, 1 lost requirement
(G31, with two more lost requirements inside G5 and G37).
Round 1's 50 fixes landed except four: F14 (definitions loading narrower than their users) for
`repository`, `operator` and `record key` (G27, G35, G41); F34 written "at its boundary" (G25);
F38 for four lowercase "layer"s (G19, G33, G39); F24 written so that "its role's verb" reads two
ways (G20). None of the 41 goes against a recorded word of the owner. All 95 deduplicated clauses
of readiness §1.2 still have a home.

| file | rules | clean | failing |
|---|---|---|---|
| always | 3 | 1 | 2 |
| typescript | 2 | 2 | 0 |
| principles-structure | 32 | 16 | 16 |
| principles-roles-naming | 20 | 10 | 10 |
| effect | 17 | 8 | 9 |
| tests | 18 | 16 | 2 |
| data-and-deploy | 13 | 10 | 3 |
| **all** | **105** | **63** | **42** |

The five that would cost most in a replay, each a finding on code the owner accepted:
- `one-source-per-fact` has no case for a test's expected value: the tests that state
  `2_000` by value (`message.util.test.ts:9-15`, `chat-title-generator.service.test.ts:73,81`)
  copy `MessageText.openingLength` (`message.util.ts:14`) and fail it (G5).
- `files-sit-with-what-changes-with-them` asks "a folder named for that model" holding the
  model's schema and its inner services; the code keeps one per kind of code (`domain/run/`,
  `services/run/`) (G11).
- `name-carries-its-role` exempts only a class "that only groups pure functions", so the groups of
  effectful statics `DbMigration`, `QueuePoll`, `CurrentStage` need a role noun (G22).
- `log-recover-annotate-apart` asks "no second line" for a failure already logged and, in the next
  bullet, an `Effect.ignore` with `{ log, message }`; `ChatMessager.ask` ignores the send that
  `MessageQueue.send` already logged, with a line (G34).
- `unit-test-doubles-only-its-boundaries` runs "the units of the unit's own module for real", yet
  every chat service test doubles the module's own adapter `ChatAssistant` (G37).

---

## 1. Failures

Each: the case, the two readings or the two rules, the evidence, the fix (old text → new text).

### always

**G1 · two-rules-pull-apart · two-readings.** The order ends "else the code as it stands"
(`always.md:11`). For code the change writes new, nothing stands: one implementer picks either
side, a reviewer reads the branch as "leave it" and asks why anything was written. The implementer
and the reviewer then differ on the one case the order exists for.
Fix: "else the code as it stands." → "else the code as it stands, and in code the change writes
new, the form its nearest neighbour of the same kind has."

**G2 · claim-only-what-was-seen · two-readings.** Its Subject lists "(in a commit message, a
change's description, a report, a review finding or an instruction)" (`always.md:46-47`): read as
examples, a why-comment in code that states a fact ("Parallel asks may overshoot this count",
`chat-messager.service.ts:150`) must name what showed it; read as the full list, it need not. And
"an instruction" covers the rules themselves, whose Purpose states facts (`effect-test-comparators`:
"chai's deep equality compares an `Error` by its name, message and code alone") but may carry no
link or path by the set's own form, so a fact there can name nothing that showed it.
Fix: Subject → "a statement of fact a later reader trusts without rerunning it: in a commit
message, a change's description, a report, a review finding or an instruction about this
codebase, these alone; or an example in one."; Applicability add "A comment in code is outside
this rule. A fact a rule written to hold in any codebase states is shown in the message of the
change that writes it, not in the rule."

### principles-structure

**G3 · wrap-or-compose-by-who-needs-it · two-readings.** "Implements by name each operation the
behaviour covers and forwards none of them implicitly" (`principles-structure.md:58-59`) with "a
wrap that adds behaviour to one operation … may forward the others implicitly" (`:68-69`). For a
wrap that covers two of five operations, reading A ("none of *them*", the covered ones) lets it
spread the other three; reading B (only a one-operation wrap may spread) does not. The Purpose
("an operation added … later fails to compile in the wrap") holds only under B, and the code takes
B (`chat-messager.service.ts:168`, "No spread of `inner`").
Fix: Requirement "which implements by name each operation the behaviour covers and forwards none
of them implicitly" → "which implements every operation of the interface by name and forwards none
implicitly"; Applicability "A wrap that adds behaviour to one operation (an audit of a delete) may
forward the others implicitly." → "A wrap that adds behaviour to exactly one operation (an audit
of a delete) may forward the others implicitly; a wrap over two or more names every operation."

**G4 · minimal-inside-each-unit · pull.** "The fewest concepts and library functions"
(`principles-structure.md:106-107`) against `effect-module-for-the-shape`: "a predicate built of
two predicates `Predicate.and`, never `&&`", "`Arr.filterMap`", "`Combiner` … never … `reduce`"
(`effect.md:16-21`). Simplifying `Predicate.and(isOpen, isPaid)`, minimal asks the lambda with `&&`
(no library function), the idiom forbids it. Neither names the other's case.
Fix: "the fewest concepts and library functions" → "the fewest concepts (a library's function that
names the shape it handles counts as one concept, as the hand-written form it replaces does)".

**G5 · one-source-per-fact · false-finding (and a requirement lost).** "Wherever a literal … is
written … every other place reads … before a literal … is written, an existing definition is
searched for" (`principles-structure.md:127-131`), and no case for a test. Accepted tests state the
opening's length by value: `'a'.repeat(2_000)` in `message.util.test.ts:9-15` and
`chat-title-generator.service.test.ts:73,81`, the value of `MessageText.openingLength`
(`message.util.ts:14`). Each is a finding. Today's `class-fixed-value-is-a-static` held the case
("a test is no reader: it may keep its own copy of the expected value"); `typescript.md`'s Left out
hands it to "the copy rule and the test rules", and neither took it.
Fix: Applicability add "A test's expected value is no copy: a test states by value the outputs it
expects, so a changed source fails it."

**G6 · behaviour-only-as-asked · two-readings.** "States for each addition what the system loses
without it" (`principles-structure.md:149-150`): in a code comment, or in the change's message? A
reviewer of a diff with no comment flags it under one reading and not the other.
Fix: "and states for each addition" → "and its message (or its plan) states for each addition".

**G7 · module-publishes-a-small-surface · two-readings.** "The types a published method takes are
published with it" (`:179`) beside "a name is exported by one entry" (`:171`). Read as "by the
method's entry", `ChatId` (a model's id that `UserChatController`'s methods take) must be exported
by the services' entry too, which the second clause forbids. The code exports the services' own
filter types with them (`application/core/chat/index.ts:4-14`) and model types from the models'
entry alone (`domain/index.ts`).
Fix: "The types a published method takes are published with it." → "A type a published method
takes is published too: by the method's entry when the method's file declares it, by the models'
entry when it is a model's."

**G8 · dependencies-point-one-way · pull.** A cycle between modules breaks "the shared id or error
moves …, or the flow moves to a use case above both" (`:211-212`); `cross-module-flow-is-one-use-case`
admits a use case only for writes of two modules in order ("No such flow: a read alone", `:382`).
A cycle of reads gets a use case under one rule and none under the other.
Fix: "or the flow moves to a use case above both." → "or, where one flow orders both modules'
writes, that flow moves to a use case above both; a cycle of reads breaks the first way."

**G9 · dependencies-point-one-way, depend-toward-stability · undefined-term.** "An edge against
the order" (`:209`, `:279`) means an import; `port-speaks-the-domain` defines "an edge to a system
outside the process" (`:239-248`) in the same folder. One word, two senses.
Fix: "An edge against the order stays only …" → "An import against the order stays only …"; "An
edge against this order stays only …" → "An import against this order stays only …".

**G10 · domain-lives-in-modules · two-readings.** "A shared part keeps … settings, codecs and ids"
(`:228`), after "it lives in the module whose domain it is, even when every module needs it". For
`UserId`, which every module reads, one reader moves it to a shared package ("ids"), the other
keeps it in its module (the Requirement). The code keeps it in its module
(`application/generic/user/domain/user/user.util.ts:3`) and the shared part holds only the builder
(`SchemaId.build`).
Fix: "codecs and ids" → "codecs and the builders of ids (a module's own id, even one every module
reads, stays in its module)".

**G11 · files-sit-with-what-changes-with-them · false-finding.** "The files of one model (its
schema, its rules, its id, and the services over its records that the module keeps inside) sit in a
folder named for that model" (`:252-253`) reads as one folder per model. The code keeps a folder
per model inside each folder of a kind of code: `domain/run/run.model.ts`,
`services/run/run-store.service.ts`, and tests under `__tests__/domain/run/` (`git ls-files
application/core/chat`). Under the first reading every inner service and every test is misplaced.
`dependencies-point-one-way` itself defines a module's layers as "its folders by kind of code".
Fix: Requirement → "inside each folder of a kind of code, the files of one model sit in a folder
named for that model (its schema, its rules and its id in the domain's; the services over its
records the module keeps inside, in the services'); the services the module publishes sit apart
from them, together in one folder of their own; a service and its setting sit together; a test's
path mirrors the path of the file it tests, under the test folder the project's instructions
name."

**G12 · method-applies-its-own-rules · pull.** Its Subject is "a method that changes or decides on
a record", which the record owner's `update` is; it "applies those rules itself"
(`:343-346`). `business-rule-is-pure`: "the record owner and the model hold no rule" (`:406-407`).
`RunStore.update` applies none (`run-store.service.ts:67-72`; the move is computed by its caller,
`chat-aggregator.service.ts:73`), so one rule flags it and the other requires it.
Fix: Applicability add "A record owner's plain write is no such method: it holds no rule, and the
method composed over it applies the rules and hands it their result."

**G13 · cross-module-flow-is-one-use-case · duplicate.** "A flow inside one module is that
module's service, never a use case" (`:389`) states `module-flow-in-its-own-service`'s "no handler
and no use case orders those calls" (`:329-332`) again; its own Subject already limits it to two or
more modules.
Fix: delete "- A flow inside one module is that module's service, never a use case."

**G14 · step-used-once-stays-in-its-flow · false-finding.** "The recovery at a flow's tail is
declared apart" (`:505-506`). Read as "a named declaration", every accepted tail written in place
fails: the queue handlers' `Effect.catchTags` as `Effect.fn`'s further argument
(`apps/queues/chat/chat-initialized.handler.ts:20-25`, `reply-to-message.handler.ts:20-35`) and
`Effect.onError((cause) => aggregates.fail(started, cause))` inside `ChatReplier.reply`
(`chat-replier.service.ts:80`).
Fix: "The recovery at a flow's tail is declared apart." → "A flow's tail is no step of it: it sits
at the flow's end, in place or declared apart."

**G15 · boundary-function-states-its-type · undefined-term.** "Boundary" carries four senses in
the set: this rule's name (a function another module composes), `unit-test-doubles`' "what the
unit reaches but does not own", `transport-stays`' "the boundary between a transport and the
application", `error-channel`'s "re-typed once at its boundary" (G25).
Fix: rename `boundary-function-states-its-type` → `composed-function-states-its-type` (today's
`composed-function-states-its-return`).

**G16 · plumbing-is-functions-and-a-preset · two-readings.** "Never adds a plumbing function after
the preset" (`:555`): any plumbing (a span, a log annotation, `Effect.uninterruptible` after the
preset in `Effect.fn`'s arguments) or only one of the preset's own? Today's text bound it by type
("whose result is past what a part takes").
Fix: "and never adds a plumbing function after the preset" → "and never adds one of the preset's
plumbing functions after the preset; plumbing of another kind (a span, a log annotation) is not
covered here".

**G17 · setting-read-by-who-knows-it · pull.** A stack's value is "passed in by the composition
root that receives it, itself or through a setting it provides from configuration" (`:629-630`);
`alchemy-stack-value-not-read-at-plan`: "never reads such a value through Effect's `Config`: a
deployed function takes it from the resource's binding" (`data-and-deploy.md:230-232`). In a
function's init the first allows the configuration read the second forbids, and neither names the
other's case by kind.
Fix: "itself or through a setting it provides from configuration" → "itself or through a setting it
provides"; Applicability add "How the composition root receives a stack's value on a host whose
deploy tool runs the root before the stack exists is not decided here."

**G18 · variation-is-a-value · two-readings.** "Never one call per key" (`:84`) has its example on a
read; read for writes too, it flags `LlmPriceStore.update`, which writes each model's own prices in
a call per model (`llm-price-store.service.ts:57-69`), where one statement cannot set different
values.
Fix: Applicability add "Reads. A write that sets other values on each record is one call per
record."

### principles-roles-naming

**G19 · transport-stays-in-the-handler · undefined-term.** "The code that assembles its layers …
the layers its one call needs" (`principles-roles-naming.md:57-58`): "layer" is a module's folder by
kind of code in `dependencies-point-one-way`, and `unit-closes-over-its-own-dependencies` defines a
composition root as assembling "its units".
Fix: "(the code that assembles its layers and starts it): it may assemble the layers its one call
needs." → "(the code that assembles its units and starts it): it may assemble the units its one
call needs."

**G20 · argument-shapes-derive-from-the-model · two-readings (and examples).** "Else its role's
verb" (`:217`): `name-carries-its-role`'s table has a "Verbs" column, so for an `Aggregator` one
reader takes `create<Child>` or a move's verb, the other the verb the noun is made from
(`AggregateChatWhere`, `chat-aggregator.service.ts:24`). The examples `OrderShipper` (no such
role anywhere) and `OrderLabelGenerator` (a role only this project's `application/CLAUDE.md` would
add) fail `name-carries-its-role` as written with three roles. Pending the owner's P4; the text
still has to read one way.
Fix: "else its role's verb (`CustomerOrderWhere` for `CustomerOrderController`, `LabelOrderWhere`
for `OrderLabelGenerator`, `ShipOrderWhere` for `OrderShipper`)" → "else the verb its role's noun
is made from (`CustomerOrderWhere` for `CustomerOrderController`, `AggregateOrderWhere` for
`OrderAggregator`)"; "another service's `<Aspect><Model><Method>` (`ShipOrderComplete`)" →
"(`AggregateOrderComplete`)".

**G21 · deployed-name-renamed-by-migration · undefined-term.** "It lands only with the owner's
explicit approval" (`:260`): the set defines "the owner's explicit instruction" (written in the
change's message, `always.md:16-17`), not an approval, and a reviewer cannot see from a diff
whether one was given.
Fix: "It lands only with the owner's explicit approval." → "It lands only with the owner's
explicit approval, which its message records (who approved, for which environments)."

**G22 · name-carries-its-role · false-finding.** "A class that only groups pure functions … [is]
outside this rule" (`:322`), while `operations-grouped-by-meaning` makes every exported function a
static of a group, effectful ones included. The groups `DbMigration` (`packages/db/db-migrate.ts:10`),
`QueuePoll` (`packages/aws/queue/queue-poll.ts:66`) and `CurrentStage`
(`runtime/common/current-stage.ts:7`) hold effectful statics and no role noun, so each fails
"`<Name><Role>`". Also "`<owner>-<what>`, named for the part that owns it" (`:319`) uses "owner"
for a part, against the vocabulary (owner: the person).
Fix: "A class that only groups pure functions, and a library's dependency-injection construction,
are outside this rule." → "A group (a class that holds only statics and is never instantiated),
whatever its functions do, and a library's dependency-injection construction are outside this
rule."; "`<owner>-<what>`, named for the part that owns it" → "`<part>-<what>`, named for the
package, folder or process it belongs to".

**G23 · verb-marks-the-kind-of-work · not-portable.** "(`asOwner(mocks)`, `newestAt(status)`)"
(`:361`) are this application's test helpers: `git grep -nw asOwner -- '*.ts'` → 12 hits
(`apps/api/__tests__/chat/chat.handler.test.ts:30`); `newestAt` → 3
(`run-policy.test.ts:12`). "Owner" there is also the user, not the person.
Fix: "(`asOwner(mocks)`, `newestAt(status)`)" → "(`asCustomer(doubles)`, `placedAt(time)`)".

**G24 · name-and-body-say-one-thing · undefined-term.** "The one method a framework or a role's
contract calls a unit by" (`:380`): "contract" is defined once, as a transport's declared surface
(`:30-32`).
Fix: "a role's contract" → "a role's interface".

**G25 · error-channel-holds-what-callers-settle · undefined-term.** "A client's failure re-typed
once at its boundary is no wrap" (`:425`): boundary is the tests' word for what a unit reaches but
does not own (G15). Round 1's F34 asked "at its edge"; `port-speaks-the-domain` now uses "edge"
for this sense.
Fix: "re-typed once at its boundary" → "re-typed once at the edge where the code takes the
client's answer".

**G26 · delivery-is-safe-to-repeat, one-concept-one-form · two-readings.** "The change says that
it is paid again per delivery" (`:194-195`) and "the change names the search that found none"
(`:397-398`): a comment in the code or the change's message? The set defines "its message (its
commit message, or the plan it carries)" in `always.md:7-8`.
Fix: "the change says that it is paid again" → "the change's message says that it is paid again";
"the change names the search that found none" → "the change's message, or its plan, names the
search that found none".

**G27 · not-found-is-a-value-below-its-reader, argument-shapes-derive-from-the-model ·
undefined-term.** "The key of its read", "whichever key the read takes", "fails without the key"
(`:444-446`) and "Its key is required" (`:208-209`) mean a record key, which only
`repository-question-is-a-where` defines (`data-and-deploy.md:97-98`), on the data folders alone;
the same files use "key" for an object's key (`absence-spelled-by-its-kind`, "an absent key") and
a service's key. Round 1's F49 is only half applied.
Fix: `argument-shapes-derive-from-the-model` Subject add "A record key is a field whose value names
the records a question is about (the record's id, its parent's id)."; "Its key is required" → "Its
record key is required"; in `not-found-is-a-value-below-its-reader` "the key of its read" → "the
record key of its read", "whichever key the read takes" → "whichever record key the read takes",
"fails without the key" → "fails without the record key"; `repository-question-is-a-where` drops
its own definition and uses the term.

### effect

**G28 · effect-module-for-the-shape · pull.** "Three arms or more `Match`" (`effect.md:18`)
against `variation-by-a-closed-key-is-a-total-table`: behaviour by a closed key is a table,
"never in a choice the code makes between two calls" (`principles-structure.md:562-570`). A
three-way branch on a status gets `Match` under one, a table under the other. The code has no
`Match` and tables for every closed key (`git grep 'satisfies Record<'`: `run-move.ts:18`,
`chat-state.ts:12`, `app.stack.ts:21,33,70`).
Fix: "three arms or more `Match`" → "three arms or more over conditions that are no closed set's
members `Match` (a closed set's member selects a row of a table)".

**G29 · invariant-lives-in-the-schema · duplicate (two-readings).** "Data from outside (a request,
a row, a setting, a delivered message) is decoded once, where it enters the program"
(`effect.md:56-57`) is a principle the idiom restates, and it reads two ways for a row: it
"enters" at the repository, which `repository-question-is-a-where` forbids to decode ("typed from
the table and never the domain model, which decodes it") and `port-speaks-the-domain` names no
edge; the record owner decodes it through the crossing (`storage-crossed-in-one-place`).
Fix: "Data from outside (a request, a row, a setting, a delivered message) is decoded once, where
it enters the program, and is not checked again by hand further in." → "A value past its schema's
decode is not checked again by hand."

**G30 · effect-function-form · false-finding (and an example).** "Every other is
`Effect.fnUntraced`" after a list of what is traced (`effect.md:92-97`). Accepted
`DbMigration.apply` is `Effect.fn('DbMigration.apply')` (`packages/db/db-migrate.ts:12`), a group's
static that none of the listed kinds is, so it fails; `QueuePoll.poll` and `CurrentStage.pick` are
untraced (`queue-poll.ts:101`, `current-stage.ts:12`), and "a helper" is defined nowhere, so the
three read either way. The example `ShipmentMeter.chargeTo` (`:102`) uses `Meter`, a role only
this project adds (G32). This is readiness §6.5's tracing criterion, which `pending-owner.md` does
not list.
Fix: traced list add "an operation of a group that a process runs as one step of its own
(applying migrations)"; untraced list add "a loop that runs for its process's life (a consumer's
poll)" and define "a helper (a function that computes or selects a value for its caller)";
"(`const record = Effect.fn('ShipmentMeter.chargeTo')`)" → "(`const recordCharge =
Effect.fn('PaymentGateway.charge')`)"; add the tracing criterion to `pending-owner.md`.

**G31 · effect-function-form · lost-requirement.** Today's `composed-function-states-its-return`
(worth B, `matrix-effect-core.md:39`; the code follows it 3 of 3: `queue-poll.ts:104`,
`db-migrate.ts:15`, `current-stage.ts:14`) gives the Effect form `Effect.fn.Return<A, E, R>` on the
generator. The principle `boundary-function-states-its-type` kept "stated in full", no idiom kept
the form, so an implementer may annotate the variable instead and a reviewer may ask either.
Fix: Requirement add "A function another module composes states its type as
`Effect.fn.Return<A, E, R>` on its generator."

**G32 · wrap-provides-the-same-tag · pull (example).** The example's `OrderMessager` and
`SpendLimiter` (`effect.md:294-327`) use `Messager` and `Limiter`, roles the set no longer holds
(`name-carries-its-role` keeps `Controller`, `Aggregator`, `Store`; the others went to
`application/CLAUDE.md` line A4). Pasted elsewhere, the example fails "a new role joins the
project's list before it is used".
Fix: `OrderMessager` → `OrderAggregator` throughout (its acts `reorder`, `createLine`); `const
limits = yield* SpendLimiter` → `const orders = yield* OrderStore`; `yield*
limits.ensureBelowLimit(customerId)` → `const open = yield* orders.count({ customerId, status:
'placed' })` then `yield* OrderPolicy.ensureBelowLimit(open)`; `Layer.provide([OrderStore.layer,
SpendLimiter.layer])` → `Layer.provide(OrderStore.layer)`.

**G33 · layers-are-statics-of-their-service, provide-from-the-nearest-dependency ·
undefined-term.** Four lowercase "layer(s)" in Effect's sense remain after round 1's F38: "a test's
assembly of real layers over doubles" (`:206`), "a test layer whose cases read what it merges"
(`:220`), "the order layers build" (`:224`).
Fix: "real layers over doubles" → "real `Layer`s over doubles"; "a test layer whose cases read" →
"a test's `Layer` whose cases read"; "the order layers build" → "the order `Layer`s build".

**G34 · log-recover-annotate-apart · false-finding (two-readings).** "A failure already logged by
the code that passed it on ends with no second line" (`:279`) and "a failure no one waits on may
end by `Effect.ignore`: with `{ log, message }` …; bare only where a loop repeats the step"
(`:274-276`). For a refused send no one waits on, the first asks a bare ignore, the second a
logged one. `MessageQueue.send` logs the refusal (`packages/aws/queue/message-queue.ts:126`) and
`ChatMessager.ask` ignores it with `{ log: 'Info', message: 'chat initialization skipped' }`
(`chat-messager.service.ts:110-112`).
Fix: "A failure already logged by the code that passed it on ends with no second line." → "A
failure the code that passed it on already logged gets no second line of what went wrong: a catch
that turns it into the step's answer logs nothing, and an `Effect.ignore` logs only what its flow
skipped."

**G35 · error-carries-what-its-readers-read · undefined-term.** "The key of the operation", "names
that key", "has no key" (`:242-252`) mean a record key (G27). And it defines "an operator, the
person who runs the deployed system" (`:239`), an idiom's definition that three principles use
(`minimal-inside-each-unit`, `setting-read-by-who-knows-it`, `failed-record-keeps-its-text`): with
the Effect folder dropped, they lose it.
Fix: "the key of the operation that failed" → "the record key of the operation that failed"; "names
that key" → "names that record key"; "has no key" → "has no record key"; move "an operator, the
person who runs the deployed system and reads its logs and records" into
`setting-read-by-who-knows-it`'s Subject ("a secret is a setting only the operator, the person who
runs the deployed system and reads its logs and records, may know") and write "an operator" here.

**G36 · effect-generator-form · duplicate.** "A group of steps one plumbing serves whole is one
`yield*` of that expression" (`:130-131`) restates `plumbing-sits-on-the-step-it-serves`'s "a group
of steps that one plumbing serves whole is one expression with that plumbing on it"
(`principles-structure.md:491`); with "each step is a `yield*`" it follows.
Fix: delete "; a group of steps one plumbing serves whole is one `yield*` of that expression".

### tests

**G37 · unit-test-doubles-only-its-boundaries · false-finding (and a requirement lost).** "It runs
the unit and the units of the unit's own module for real … an outside service: a language model's
provider" (`tests.md:106-109`). The module's adapter `ChatAssistant` is a unit of the module; every
chat service test doubles it (`Layer.mock(ChatAssistant, …)`,
`application/core/chat/__tests__/testing/chat-assistant.test-fake.ts:27`; used by
`chat-replier.service.test.ts:151-317`). Today's `mock-a-leaf-only` (worth B) named it: "a leaf
service (an assistant, an event's queue)".
Fix: "it runs the unit and the units of the unit's own module for real" → "it runs the unit and the
units of its own module for real, but for those that hold a client"; "an outside service: a
language model's provider, a queue's sender, a library's client;" → "an outside service, through
the unit that holds its client, its own module's included (an adapter over a language model, a
queue's sender, a library's client);".

**G38 · backend-behaviour-proven-on-the-backend · two-readings.** "Entering at the code that talks
to the backend" and "each constraint … has its case, entered at the code that writes the rows"
(`tests.md:90-93`): our repository, or any statement? The accepted constraint tests insert through
the raw client, with no repository (`kernel/data/__e2e__/chat/run.entity.e2e.ts:62-78`,
`db.insert(runs)`), and fail the first reading.
Fix: "entered at the code that writes the rows" → "entered by a statement that writes the rows (the
test's own insert, or the repository's)"; "entering at the code that talks to the backend" →
"entering at code that talks to the backend, the test's own statements included,".

### data-and-deploy

**G39 · alchemy-stack-value-not-read-at-plan · undefined-term.** "A function's init and each layer
built in it" (`data-and-deploy.md:225`): Effect's `Layer`, in the word the set keeps for a
module's folders.
Fix: "each layer built in it" → "each `Layer` built in it".

**G40 · implied-value-is-stored, repository-question-is-a-where · undefined-term.** "An aggregate
a query answers over many records for a window" (`:41`), "one method per kind of statement: …
count, aggregate" (`:100-101`) and "an aggregate returns its read model's row" (`:114`) use
"aggregate" for a total; `one-owner-per-record` defines an aggregate as records under one root,
written by an `Aggregator`.
Fix: "an aggregate a query answers over many records" → "a total a query answers over many
records"; "count, aggregate" → "count, totals by group"; "an aggregate returns its read model's
row" → "a totals read returns its read model's row". The verb `aggregate` beside the role
`Aggregator` (`name-carries-its-role`'s `Store` row, `verb-marks-the-kind-of-work`) is the same
pun in code: a fact line or a `Later` rename, not a rule change.

**G41 · repository-question-is-a-where · undefined-term.** The one definition of "repository" ("the
data access object of one table or one object store …; what domain-driven design calls a repository
is that service", `:92-96`) loads on the data folders alone, while `unit-test-doubles` ("storage: a
repository", test folders), `no-interface-before-a-second-implementation`, `port-speaks-the-domain`
and `not-found-is-a-value-below-its-reader` (six folders) use the word. A test writer who reads it
in the DDD sense doubles the record owner, which the same rule runs for real.
Fix: move "A repository is the data access object of one table or one object store, the storage:
it reads and writes one kind of record in its stored shape, the entity …; what domain-driven
design calls a repository is the record owner over it." into `one-owner-per-record`'s Subject
(`principles-structure`, six folders); `repository-question-is-a-where` keeps "a repository's
methods" and the where.

---

## 2. Pairs that meet on one line and agree

Checked this round beside round 1's 24 (`check-set-r1.md` §2, which still hold but where G-items
above change them). Each: the situation, the rules, why they agree.

| situation | rules | why they agree |
|---|---|---|
| a wrap of every command with a quota (`chat-messager.service.ts:132-171`) | wrap-or-compose · unit-closes-over · layers-are-statics · wrap-provides · effect-function-form | wrap names both ops (after G3), only closed construction is the wrap, `layer<Variant>` with no `layer`, its added step traced and its ops untraced |
| a refused send that fails its Run (`failRunOnRefusal`) | failures-handled-once · started-work-always-ends · log-recover · claude-md line 1 | settled on the step, the flow goes on; the unit ends the record it started; a step catch asks no line; the send already logged |
| `ChatReplier.reply` | effect-write-to-its-follow-up · step-used-once · delivery-is-safe-to-repeat · flow-commits-whole | uninterruptible but for `answer` (`interruptible`, declared apart as a plumbing region); claim (`start`) before the paid call; no outside call inside a transaction |
| `RunStore.getOne` | effect-function-form · plumbing-sits · callback-is-a-lambda · not-found · effect-module-for-the-shape | body a lambda over one call, decode and not-found as further arguments, lambdas at the call, absence turned once by `Effect.fromOption` |
| a status move stored | business-rule-is-pure · status-move · storage-crossed · update-writes-only · write-names-its-rows | move typed over fields; the record as read; a where literal `{ id, status }` handed on; every column under the status guard; a miss dies |
| the API's wire shape of a chat (`chat-api.model.ts:6-8`) | stored-record-declared-once · transport-stays · module-publishes | derived from `Chat.json`, no hand shape; a mapper only where it differs; the state group in the models' reader kind |
| a closed-key table (`run-move.ts:13-18`) | total-table · operations-grouped-by-meaning · invariant-lives | `as const satisfies Record<…>`; a table stays top-level (T1 excludes it); the status set `Schema.Literals` |
| `RunStore.count` beside `getOne` | variation-is-a-value · repository-question · verb-marks · argument-shapes | another question is another method; `count` a statement; `RunCountWhere` is `<Model><Method>Where` |
| a recorder in a `Ref` (`recordChatAssistant`) | double-is-the-plainest · effect-double-is-a-layer · test-support-lives · operations-grouped-by-meaning | a recorder for what the boundary was handed; a `Layer.mock`; shared at the second file; test support is outside T1 |
| a parent's key in a child row (`messages.user_id`) | record-written-by-its-producer · invariant-held-by-the-database | no second place, held by a key over the pair |
| a send after a commit | flow-commits-whole · fact-sent-after-its-commit · effect-write-to-its-follow-up | no outside call in the transaction, the send's timing one home, the region uninterruptible |
| a queue handler's tail | transport-stays · failures-handled-once · log-recover · error-channel | the handler maps the outcome; settled once in its tail; each expected error by tag, defect through; it declares no error |
| `MessageText.openingLength` | operations-grouped-by-meaning · static-calls-static-by-class-name | a value one class reads is its static; read by class name (the test's copy is G5) |

## 3. Against readiness: every requirement still has a home

- **Readiness §1.2, 95 clauses:** each found again in the text it names (design-structure 17,
  roles-naming 20, effect-core 17, tests-drizzle-alchemy 26; L2 and process outside these files).
  Unchanged since round 1, but the wording of two moved: DR 11 (filter names) now reads two ways
  (G20), DS 5's "no test compares" holds.
- **Lost, found here** (today's rules read in full where a home was checked):
  - `composed-function-states-its-return` (B): its Effect form (G31);
  - `mock-a-leaf-only` (B): the module's own leaf service is doubled (G37);
  - `class-fixed-value-is-a-static` (C): a test's copy of an expected value (G5), counted because
    its loss makes a false finding.
- **Round 1's lost items:** F51 and F28 now have `CLAUDE.md` lines (`claude-md-lines.md` lines 1, 2,
  4). The owner-pending P10, P12, P13 stay out on purpose.

## 4. Observations that are no failure yet

- `pending-owner.md` lacks the tracing criterion (readiness §6.5), which G30 shows the set already
  decides against accepted code.
- Compound Requirements a diff answers in parts remain (`name-carries-its-role`,
  `fact-sent-after-its-commit`, `log-recover-annotate-apart`); none reads two ways beyond G22, G34.
- The "Derived" and "Left out" sections still carry app paths, dates and review ids; they must not
  enter the rule files.
- `effect.md`'s derived line "never turned back into an `Option`" is not what the rules yield:
  `log-recover-annotate-apart` lets a step catch turn "an absence into an empty value". Today's
  `failure-and-option-cross-once` forbade it, worth C (`matrix-effect-core.md:103`), so not counted.
- The comment marker in `comment-says-why`'s example is this project's (`WORKAROUND(`, 29 hits);
  harmless when pasted, but its `owner/repo` uses "owner" in GitHub's sense: `vendor/lib` reads one way.

## Evidence

- `git -C /Users/v/lab/app-template rev-parse --short HEAD` → `1d75635821`.
- Rule counts: `grep -c '^### '` per consolidated file → always 3, typescript 2,
  principles-structure 32, principles-roles-naming 20, effect 17, tests 18, data-and-deploy 13.
- Paste test (`git grep -nw '<name>' -- '*.ts' ':!repos' | wc -l`): `asOwner` 12, `newestAt` 3
  (G23); `OrdersHandler`, `AuthMiddlewareLayer`, `ShopRoutesLayer`, `ShopApp`, `GatewayClient`,
  `layerFromKey`, `SpendLimiter`, `OrderMessager`, `OrderShipper`, `ShipmentMeter`,
  `OrderLabelGenerator`, `OrderLabel`, `OrderPolicy`, `OrderMove`, `OrderMapper`, `httpSessionId`,
  `RedisCache`, `PaymentGateway`, `GetOrder`, `InvoiceKey`, `InvoiceFile`, `OrderTotal`,
  `CustomerOrderController`, `OrderCountWhere`, `ShipOrderComplete` → 0; `ensureBelowLimit` 11 (the
  `Limiter` verb, in G32's example).
- G5: `message.util.ts:14` `static readonly openingLength = 2_000`; `git grep -n '2_000' --
  '*__tests__*'` → `message.util.test.ts:9-15`, `chat-title-generator.service.test.ts:73,81`.
- G7: `application/core/chat/index.ts:1-14`, `application/core/chat/domain/index.ts`.
- G10: `git grep -n "UserId = " -- '*.ts' ':!repos'` → `application/generic/user/domain/user/user.util.ts:3`.
- G11: `git ls-files application/core/chat`.
- G12: `run-store.service.ts:67-72`; `chat-aggregator.service.ts:68-74`.
- G14: `apps/queues/chat/chat-initialized.handler.ts:11-32`, `reply-to-message.handler.ts:11-41`,
  `chat-replier.service.ts:74-86`.
- G18: `application/supporting/usage/services/llm-price/llm-price-store.service.ts:57-69`.
- G22: `grep -n '^export class' packages/aws/queue/queue-poll.ts packages/db/db-migrate.ts
  runtime/common/current-stage.ts` → `:66`, `:10`, `:7`.
- G28: `git grep -nE '\bMatch\.(value|type|tag|when)'` over own folders → none;
  `git grep -n 'satisfies Record<'` → 10 tables.
- G30, G31: `git grep -n 'Effect.fn.Return'` → `queue-poll.ts:104`, `db-migrate.ts:15`,
  `current-stage.ts:14`; `db-migrate.ts:12` `Effect.fn('DbMigration.apply')`, `queue-poll.ts:101`
  and `current-stage.ts:12` `Effect.fnUntraced`.
- G34: `packages/aws/queue/message-queue.ts:126` (`Effect.tapError(… logError('message not queued' …))`);
  `chat-messager.service.ts:110-112`.
- G37: `chat-assistant.test-fake.ts:27` (`Layer.mock(ChatAssistant, …)`); today's
  `.claude/rules/effect/test-doubles.md › mock-a-leaf-only`; worth B at `matrix-tests-drizzle-alchemy.md:49`.
- G38: `kernel/data/__e2e__/chat/run.entity.e2e.ts:62-78`.

## Unverified

- No agent ran on the set: each false finding is my reading of a rule against accepted code, not a
  replay by a second reader.
- Scope gaps (G27, G35, G41) are read from the files' stated `paths:`, not measured with
  `rule-filters.mjs`.
- I did not re-open every pair of round 1's §2; those not named above are taken as still agreeing
  where no G-item touches them.
- G30's fix fits three sites; the general criterion is the owner's (readiness §6.5).
