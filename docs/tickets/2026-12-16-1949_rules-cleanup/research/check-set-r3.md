# Check of the consolidated rule set, round 3

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16/17. Tree `/Users/v/lab/app-template` at
`1d75635821` (`docs/rules-cleanup`), read-only; this file is the only write. A draft for the main
session; the owner decides.

**Read whole:** `lab.md` (Intent, L1 Notes); `research/readiness.md`; the seven files of
`scratchpad/audit/consolidated/` (`always`, `typescript`, `principles-structure`,
`principles-roles-naming`, `effect`, `tests`, `data-and-deploy`), with `claude-md-lines.md`,
`pending-owner.md`, `allocation.md` §1-§3 and §5; `check-set-r2.md` (to see which of its 41 fixes
landed). Today's rules under `.claude/rules/` and the A/B rows of the four code matrices were read
where a requirement's home is checked. Accepted code re-read wherever a finding rests on it.

## Answer

Not ready to replay yet. Of **105 rules** read (104 counted plus the owner-optional
`drizzle-descending-index-states-its-null-order`), **70 are clean** and **35 fail**, on **36
findings** (H1-H36). Round 2's 41 fixes landed except two halves: G27 (`record key` is still
defined twice) and G35 (`operator` is still defined only in an Effect idiom). The 95 clauses of
readiness §1.2 and every worth-A/B unit of today's rules still have a home; one A/B requirement no
longer loads where it is broken (H26).

| file | rules | clean | failing |
|---|---|---|---|
| always | 3 | 2 | 1 |
| typescript | 2 | 2 | 0 |
| principles-structure | 32 | 22 | 10 |
| principles-roles-naming | 20 | 12 | 8 |
| effect | 17 | 11 | 6 |
| tests | 18 | 11 | 7 |
| data-and-deploy | 13 | 10 | 3 |
| **all** | **105** | **70** | **35** |

By kind: 6 false findings on accepted code, 12 two-way readings (6 of them on accepted code), 8
pulls (3 of them an example that breaks another rule), 1 duplicate, 8 terms in two senses or
defined twice, 1 requirement no longer loaded where it is broken. None goes against a recorded
word of the owner; H1 follows the code of the owner's L5.1 against a line `decisions.md` still
holds (matrix-design-roles-naming.md:123-133).

The five that would cost most in a replay, each a finding on code the owner accepted:
- `flow-commits-whole-or-writes-nothing` asks the check over the aggregate to "read inside that
  transaction"; `ChatAggregator.createMessage` checks `ChatPolicy.ensureNoActiveRun(chat.run)` over
  the chat the handler read, before `transaction.run` (chat-aggregator.service.ts:80, 86-99;
  chat.handler.ts:58-59), and the partial unique index holds the race (H1).
- `effect-generator-form` makes a two-step `Effect.fn` whose steps feed only the next a pipe, while
  `effect-function-form` lets "a generator body keep such a step"; `ChatAggregator.retry` is such
  a generator (chat-aggregator.service.ts:102-108) (H3).
- `verb-marks-the-kind-of-work` asks every function to start with a verb: `DbColumn.id`,
  `createdAt`, `updatedAt`, `AppEnvResource.provider`, `S3Bucket.url`,
  `ChatContextTokenizer.tokensSize` fail (H4).
- `name-carries-its-role` says "a file of a kind no other file shares takes no suffix": six
  suffixes on the project's list have one file each today (`.events`, `.queues`, `.llm`,
  `.mapper`, `.resource`, `.test-setup`) (H5).
- `concurrent-rule-is-a-guard-in-the-write` asks "a conditional insert under a unique index" and
  defines a guard as "the condition a write states"; `RunRepository.insert` is a plain insert the
  index refuses (run.repository.ts:17, 30-33; database.md:237-240) (H2).

---

## 1. Failures

Each: the case, the two readings or the two rules, the evidence, the fix (old text → new text).

### always

**H16 · two-rules-pull-apart · pull (with `one-concept-one-form`).** The order ends "in code the
change adds, the side a neighbour of the same kind already takes" (`always.md:13-14`);
`one-concept-one-form` says "A neighbour that breaks a rule of its kind is no precedent"
(`principles-roles-naming.md:412`). In a real pull every neighbour that took a side broke the other
rule, so one reviewer follows the neighbour and another calls it no precedent and lets either side
stand.
Fix: Applicability add "A neighbour that took one side of this pull broke neither rule for this
order: it is the precedent the order names."

### principles-structure

**H14 · variation-is-a-value · pull (with `verb-marks-the-kind-of-work`).** "Never a method name per
variant" (`:85`) against "`aggregate<By>` for a grouping" (`principles-roles-naming.md:354`): a
second grouping key is a value under one rule and a method of its own under the other. No code
groups yet.
Fix: Applicability add "A variant that changes the type of the answer (a grouping, one record
against a list) is a different question, a method of its own."

**H20 · one-source-per-fact · two-readings.** "A narrower list a lower layer keeps as its own check
(the columns a write may set)" (`:147`): "layer" is `dependencies-point-one-way`'s, where the domain
sits lowest, so no part is lower than the model; read in the layered-architecture sense, the data
access is lower.
Fix: "A narrower list a lower layer keeps" → "A narrower list the data access keeps".

**H17 · behaviour-only-as-asked · pull (with `comment-says-why`).** "Its plan or its message, not a
comment in the code, states for each addition what the system loses without it" (`:157-159`) reads
either as "a comment does not count" or as "no such comment"; `comment-says-why` asks exactly such a
comment (its example: "the queue may deliver a message twice, so this write must stay idempotent";
accepted: chat-messager.service.ts:145, 149-152).
Fix: "and its plan or its message, not a comment in the code, states for each addition what the
system loses without it." → "and its plan or its message states for each addition what the system
loses without it; a comment beside the addition may say why, and does not stand in for that
statement."

**H18 · composed-function-states-its-type · two-readings.** "A function … that another module
composes" (`:564`), with "module" now one business capability: a kernel, package or runtime
function that a module or process composes is covered under one reading (outside code composes it)
and not under the other (its holder is no module). The three that state their type are all such
(db-migrate.ts:15, queue-poll.ts:104, current-stage.ts:14); today's rule said "a module-level
function another module composes" (`.claude/rules/effect/functions.md:62`), the file sense.
Fix: Subject "that another module composes" → "that code outside its module or shared part
composes"; Applicability "a helper used inside its own module stays inferred" → "a helper used only
inside its own module or shared part stays inferred"; in `effect.md › effect-function-form` "A
function another module composes states its type" → "A function code outside its module or shared
part composes states its type".

**H19 · unit-closes-over-its-own-dependencies · two-readings (with `layers-are-statics-of-their-service`).**
"A unit a framework builds from a declared contract (a handler group) has no construction of its
own" (`:639-641`) against "the group a framework's builder returns: a constant beside the code that
implements it" (`effect.md:214-217`); the code has that constant (`ChatHandler`,
apps/api/chat/chat.handler.ts:9). One reader flags the constant, the other reads "no closed one".
Fix: "has no construction of its own: the process's assembly provides it the closed construction of
each service it calls, kept apart from it so its test gives it doubles." → "has no closed
construction of its own: the construction its framework's builder returns leaves every service it
calls open, and the process's assembly provides each one's closed construction, kept apart so its
test gives it doubles."

**H21 · new-abstraction-copies-its-precedent · undefined-term (and a second home).** "In its design
as in its code", "listed in the design", "the design copies", "the design names what was searched"
(`:537-545`): "the design" is defined nowhere (a plan, the commit message, a document?), while
`one-concept-one-form` records the same kind of empty search in "the change's message" and
`two-rules-pull-apart` defines that message.
Fix: "in its design as in its code" → "in its plan as in its code"; "listed in the design" →
"listed in the change's plan or message"; "the design copies each one or states why it departs" →
"the abstraction copies each one, or the plan or message states why it departs"; "When nothing is
found, the design names what was searched." → "When nothing is found, the plan or message names
what was searched."

**H28 · setting-read-by-who-knows-it · undefined-term (G35's second half).** "Operator" is defined
only in the Effect idiom `error-carries-what-its-readers-read` (`effect.md:252-254`), while three
principles use it (`minimal-inside-each-unit` `:119`, this rule `:648,662`,
`failed-record-keeps-its-text` "for operators"). With the Effect folder dropped, the principles lose
it.
Fix: Subject "a secret is a setting only the operator may know." → "an operator is the person who
runs the deployed system and reads its logs and records; a secret is a setting only the operator
may know."; in `error-carries-what-its-readers-read` "an operator, the person who runs the deployed
system and reads its logs and records, or a user" → "an operator, or a user".

**H22 · variation-by-a-closed-key-is-a-total-table** (with `effect-module-for-the-shape`): see H22
under effect; its clause here: Applicability add "A choice whose arms read the fields only their own
variant of a tagged union carries is no row of a table."

**H29 (module-flow-in-its-own-service), H36 (comment-says-why):** see the vocabulary items below.

### principles-roles-naming

**H1 · flow-commits-whole-or-writes-nothing · false-finding.** "A check over the aggregate the flow
writes runs in the unit that writes it, and reads inside that transaction" (`:109-110`).
`ChatAggregator.createMessage` runs `ChatPolicy.ensureNoActiveRun(chat.run)` (chat-aggregator.service.ts:80)
over the chat the handler read (chat.handler.ts:58-59), before `transaction.run` (`:86-99`); a rival
that passes it dies on the partial unique index at the Run's insert (run.repository.ts:17;
database.md:237-243). The matrix found 0 of 2 creating checks read inside the transaction and
recommended dropping the clause (matrix-design-roles-naming.md:123-133); the basis kept it
(basis-design-roles-naming.md:123-124).
Fix: "A check over the aggregate the flow writes runs in the unit that writes it, and reads inside
that transaction." → "A check over the aggregate the flow writes runs in the unit that writes it,
before that unit's first write, over the records as that unit read them or was handed them; what a
rival changes between that read and the write is held by the write's own guard."; Purpose "a
refused flow leaves nothing behind, a check judges what its commit will see, and no transaction"
→ "a refused flow leaves nothing behind, and no transaction".

**H2 · concurrent-rule-is-a-guard-in-the-write · two-readings.** "A guard is the condition a write
states" and "a conditional insert under a unique index" (`:128-131`). `RunRepository.insert` is a
plain insert that the partial unique index refuses (run.repository.ts:17, 30-33; database.md:237,
"a plain insert"): it states no condition, so one reader flags it, the other reads "conditional" as
the index's.
Fix: Subject "A guard is the condition a write states so that the database refuses it when what was
read has changed." → "A guard is what makes the database refuse a write when what was read has
changed: the condition an update states, or the unique index an insert meets."; Requirement "a
conditional insert under a unique index" → "an insert a unique index refuses when a rival's row
already holds the place".

**H4 · verb-marks-the-kind-of-work · false-finding.** "The name starts with a verb" (`:341`), with no
case for a factory or an accessor. Accepted: `DbColumn.id`, `createdAt`, `updatedAt`
(packages/db/db-column.ts:12-16, column factories), `AppEnvResource.provider`
(runtime/common/app-env.ts:59), `S3Bucket.url` (packages/aws/s3/s3.client.ts:173),
`ChatContextTokenizer.tokensSize`, `usageTokensSize`, `withContext` (chat-context-tokenizer.ts:21,
31, 80), `LlmCall.retryAfterOf` (llm-call.ts:22). `operations-grouped-by-meaning` already names "a
factory named for what it makes" as a kind (`typescript.md:16-18`).
Fix: Applicability add "A factory named for what it makes, each call returning one new instance (a
column's declaration, a resource), is named for that thing." The accessors (`url`, `tokensSize`,
`usageTokensSize`, `withContext`, `retryAfterOf`) are `Later` renames, unless the owner takes "a pure
function that reads one value off its argument is named for that value" (an owner item: it widens
the rule).

**H13 · verb-marks-the-kind-of-work · pull (with `transport-stays-in-the-handler`'s example).**
"`build` derives a domain value" and "a conversion of a value into another type that stands for the
same thing … is named `to<Result>`" (`:344, 367-369`): a model mapped to its wire shape is
`to<Result>` under the second, while `transport-stays-in-the-handler`'s example is
`OrderMapper.build(order)` (`:50`) and the code `ChatMapper.build` (apps/api/chat/chat.mapper.ts:7),
which adds a derived `state`.
Fix: "`build` derives a domain value from others (a total, a label)" → "`build` derives a value from
others (a total, a label, a wire shape that adds a derived field)"; "A conversion of a value into
another type that stands for the same thing (a library's error …)" → "A conversion of a value into
another type that stands for the same thing and derives nothing (a library's error …)".

**H15 · verb-marks-the-kind-of-work, name-carries-its-role · undefined-term.** The verb `aggregate`
reads totals (`:354`; the `Store` and `Repository` rows, `:333-334`), while `one-owner-per-record`
defines an aggregate as records under one root and the table has the role `Aggregator`: the set's
own "one verb for two acts is a pun" (`:400-401`). The code uses `aggregate` for SQL's totals
(llm-usage.repository.ts:36), and `claude-md-lines.md` line 6 explains it as a project fact.
Fix: "`count` and `aggregate` read totals (`aggregate<By>` for a grouping)" → "`count` reads how
many records a where selects, and `aggregate`, SQL's word, the totals over them (`aggregate<By>`
for a grouping); it names no aggregate of records". Line 6 then restates the rule and can go.

**H5 · name-carries-its-role · false-finding (two-readings).** "A new suffix joins its list before
it is used, and only for a kind two or more files share; a file of a kind no other file shares takes
no suffix of its own" (`:303-306`). Read about any file, six suffixes on the project's closed list
fail today, one file each: `chat.events.ts`, `chat.queues.ts`, `chat-assistant.llm.ts`,
`chat.mapper.ts`, `database.resource.ts`, `e2e.test-setup.ts`. Read about a new suffix only, they
pass.
Fix: → "A new suffix joins the project's list before it is used, and only for a kind of file two or
more parts may hold (each module's events, each queue list); a suffix on the list stays however many
files carry it today, and a file of a kind the list does not name takes no suffix of its own."

**H6 · name-carries-its-role · two-readings (client against adapter).** "A client of an outside
system is `<System>Client`" and "An adapter, a service over an outside system's client that its
module calls, is named for the party that system plays in the domain" (`:315-318`).
`LlmPricePageClient` (application/supporting/usage/adapters/llm-price-page.client.ts:119), a
module's service over `HttpClient` that reads the pricing page and decodes `LlmModelPrice`, is both:
it passes one clause and fails the other. Two more defects meet here: "adapter" is defined twice
(here and `port-speaks-the-domain` `:255`), and "client" is "a library's object" in
`no-interface-before-a-second-implementation` (`:301`) but our own class in `<System>Client`
(`LlmClient`, `DbClient`).
Fix: replace both sentences with "A class of ours that provides a library's client to the units
that use it is `<System>Client`. An adapter is named for the party its outside system plays in the
domain (`PaymentGateway`), its methods the acts or outputs it asks for; an adapter that only reads
one outside source and decodes it into the domain's values, asking for no act (a published page, a
feed), is named for that source, `<Source>Client` (`RatesFeedClient`)." The definition of adapter
stays in `port-speaks-the-domain` alone.

**H7 · name-carries-its-role · two-readings (groups that play a role).** "A group …, whatever its
functions do, … [is] outside this rule" (`:326-327`), while the same Applicability names handlers
(`OrderShippedHandler`) and the Subject names a mapper and a client. In the code those are groups:
`ChatInitializedHandler`, `ReplyToMessageHandler` (apps/queues/chat/*.handler.ts:6), `ChatMapper`
(apps/api/chat/chat.mapper.ts:5), `LlmClient`, `DbClient`. A new handler group without `Handler`
passes one clause and fails the other.
Fix: → "A group (a class that holds only statics and is never instantiated) that plays a role this
rule names (a handler, a mapper, a client) takes that role's noun; any other group, whatever its
functions do, and a library's dependency-injection construction are outside this rule."

**H35 · name-carries-its-role · undefined-term.** "Entry files, a tool's config and generated files
keep the names their tool expects" (`:324-325`): "entry" is `module-publishes-a-small-surface`'s
(`index.ts`), but here it reads as a process's start file too (`main.ts`, `<app>.main.ts`).
Fix: → "An entry (`index.ts`), a process's start file, a tool's config and generated files keep the
names their tool or the project's instructions give."

**H8 · error-channel-holds-what-callers-settle · false-finding, and a second sense of "wrap".** "A
failure is never a `throw`" beside "a failure no caller settles is a defect where it is read"
(`:436-437`). apps/web/app/main.ts:10-11 throws when the server-rendered page lacks its root, before
any effect runs: a defect where it is read, and a `throw`. And "never wrapped again … is no wrap"
(`:431-435`) uses "wrap" for an error nested in another, where `wrap-or-compose-by-who-needs-it`
defines a wrap as a unit installed around another.
Fix: "A failure is never a `throw`, and never an empty value that carries no reason." → "A failure
some caller settles is never a `throw`, and never an empty value that carries no reason; a defect in
code no effect runs (a program's start before its runtime exists) is a `throw`."; "never wrapped
again" → "never nested again"; "is no wrap" → "is no nesting".

**H29 · record-written-by-its-producer, concurrent-rule-is-a-guard-in-the-write (and
module-flow-in-its-own-service, disposable-resource-in-the-scope-that-closes-it) · undefined-term.**
`business-rule-is-pure` defines a state as "what a record's values say of it, derived on read and
never stored"; the set also writes "the system's own stored state" (`:91`), "stored state with more
than one possible writer" (`:134`), "a request to change the system's state"
(`principles-structure.md:345`), "leaves state for the next case" (`data-and-deploy.md:222`).
Fix: "the system's own stored state" → "the data the system itself stores"; "stored state with more
than one possible writer" → "stored data with more than one possible writer"; "a request to change
the system's state" → "a request to change what the system stores"; "leaves state for the next case"
→ "leaves data for the next case".

**H30 · transport-stays-in-the-handler · undefined-term.** "The boundary between a transport and the
application" (`:27`): "boundary" is the tests' word for what a unit reaches but does not own
(`unit-test-doubles-only-its-boundaries`), as G15 settled.
Fix: → "where a transport meets the application".

**H31 · fact-sent-after-its-commit · undefined-term (against the project layer).** The rules write a
bare "message" for a queue's (`:144-158`; `delivery-is-safe-to-repeat`, `message-names-the-fact`,
`transport-stays-in-the-handler` "a delivered message"), while the planned root line C5
(allocation §3.2) says "A message is what the user or the assistant says in a chat; a queue message
… keep their qualifier", and `one-concept-one-form` makes such a line win ("A word the project's
instructions define means only what that line says"). In this project the rules then read two ways.
Fix: Subject add "A message is what one part of the system sends another through a queue, a topic
or a webhook; a change's message and an error's `message` keep their qualifiers."; and C5 →
"In this project's names and prose a message is what the user or the assistant says in a chat, and a
queue message keeps its qualifier there; the rules' bare 'message' is a queue's."

### effect

**H3 · effect-generator-form · pull (with `effect-function-form`), false finding.** "A function whose
every step feeds only the next, and that takes no service from the context, is one `pipe` of those
steps instead (in an `Effect.fn`, its further arguments)" (`:143-146`) against "a generator body may
keep such a step as a statement" (`:116`). `ChatAggregator.retry` (chat-aggregator.service.ts:102-108)
is a generator of two steps, the second reading only the first's result: a finding under one rule,
accepted under the other. Round 1's F35 was closed by W15's wording, which left the pull.
Fix: "is one `pipe` of those steps instead (in an `Effect.fn`, its further arguments), unless" →
"is one `pipe` of those steps instead, unless it is the body of an `Effect.fn`, which may stay a
generator, or unless".

**H11 · effect-function-form · two-readings.** "`<Holder>` is the class or constant that holds the
function, left out where none does" (`:103`). A step declared inside a service's construction is a
local that no class holds; the code names it for the service, `Effect.fn('ChatMessager.ensureBelowLimits')`
(chat-messager.service.ts:141), as the set's own example does (`effect.md:324`), and a literal reader
asks `Effect.fn('ensureBelowLimits')`.
Fix: → "`<Holder>` is the class or constant that holds the function, or, for a function declared
inside a service's construction, that service; it is left out for a top-level function nothing
holds;".

**H12 · effect-function-form · two-readings.** The traced list ("a step a process or a deployment
runs once from start to end") and the untraced list ("a test's helper") overlap, with no order
between them: `rebuildTemplate` (runtime/__tests__/testing/e2e/e2e.test-setup.ts:39) and
`deleteBucket` (packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8) are traced, against 21
`Effect.fnUntraced` in test code (`git grep -c`).
Fix: after the two lists add "A function that fits both lists is untraced; test code holds only
`Effect.fnUntraced`."; `pending-owner.md` item 14 lists the two as `Later` lines of the code's-way
text.

**H34 · effect-function-form · pull (example).** The plain-arrow example
`(id: InvoiceId) => bucket.url(InvoiceFile.buildKey(id), lifetime)` (`:124`) calls a method named
`url`, which `verb-marks-the-kind-of-work` refuses.
Fix: `bucket.url(` → `bucket.signUrl(`.

**H22 · effect-module-for-the-shape · two-readings (with `variation-by-a-closed-key-is-a-total-table`).**
"A choice of three arms or more over a tagged union's variants … `Match`" (`:18`) against its own
Applicability "A choice by a literal of a closed set (a status, a stage) is no `Match`: the literal
selects a row of a table" (`:33-34`) and the table rule's "a kind": a tag is a literal of a closed
set. No `Match` in the code (`git grep`), so this is latent.
Fix: Requirement → "a choice of three arms or more over a tagged union whose arms read each
variant's own fields, or over conditions, `Match`"; Applicability → "A choice by a literal of a
closed set whose arms read nothing but the literal (a status, a stage, a tag) is no `Match`"; and
the table rule's clause under principles-structure above.

**H9 · log-recover-annotate-apart · false-finding.** "A failure no one waits on may end by
`Effect.ignore`: with `{ log, message }` …; bare only where a loop repeats the step that failed"
(`:289-291`), with no case for tests. packages/db/__e2e__/db-transaction.e2e.ts:47, 64 drop the
failure they provoke by a bare `.pipe(Effect.ignore)`, as `effect-test-is-an-effect` allows ("by a
catch into a success").
Fix: Applicability add "A test case is outside this rule: it drops or reads a failure it provokes
as the tests' rules say."

**H33 · wrap-provides-the-same-tag, callback-is-a-lambda · undefined-term.** "Every holder of the
wrapped layer" (`:313`, Effect's `Layer` in the word `dependencies-point-one-way` keeps for a
module's folders, G33's missed one); "a catch's handler" (`:153`, where a handler is the unit that
holds one transport).
Fix: "the wrapped layer" → "the wrapped `Layer`"; "(a map, a catch's handler, a predicate)" → "(a
map, the function a catch runs, a predicate)".

### tests

**H10 · assertion-sees-what-it-claims · pull (with `test-checks-a-requirement`).** "A failure is
compared whole, never by … its class alone" (`:191`) against "No case checks what a library …
guarantees" (`:31`): a failure a library raises through the unit is asserted by its class alone in
llm-usage-global-budget.test.ts:52 and user-llm-usage-limit.test.ts:49 (`Config.ConfigError`);
comparing it whole asserts the library's own text.
Fix: Applicability add "a failure a library raises and the unit passes on as it is (a configuration
read refused): by its class, as its fields and text are the library's;".

**H23 · backend-behaviour-proven-on-the-backend · two-readings.** Its Subject lists "a storage or
queue client"; its Applicability says "A unit built over a library's client is not covered here"
(`:105-106`). A queue client is a unit over the queue's library client.
Fix: "A unit built over a library's client is not covered here." → "A unit over the client of a
system that decides no storage or delivery (a language model, a remote API) is not covered here."

**H24 · check-change-seen-failing · undefined-term.** "The change's description names each probe"
(`:254-255`): every other rule records in "the change's message" (its commit message or plan,
`always.md:8-9`); a description is what a squash-merged change lands with
(`claim-only-what-was-seen`), which a reviewer of one commit does not see. And "an import boundary
in a package manifest" (`:248`) is a third sense of "boundary".
Fix: "The change's description names each probe" → "The change's message names each probe"; "an
import boundary in a package manifest" → "an import restriction in a package manifest (its exports
or dependencies)".

**H25 · effect-app-layer-fresh-in-a-test · pull (example).** `ShopApp.pipe(Layer.fresh, …)` (`:311`)
uses the process's class as a `Layer`, while `layers-are-statics-of-their-service` puts it at
`ShopApp.layer` (`effect.md:212-213`).
Fix: `ShopApp.pipe(` → `ShopApp.layer.pipe(`.

**H32 · test-checks-a-requirement, rule-tested-once-at-its-lowest-unit, unit-test-doubles-only-its-boundaries ·
undefined-term.** "Edges" for a requirement's edge cases (`:23, 27, 44, 60, 62`) beside
`port-speaks-the-domain`'s "an edge to a system outside the process"; the set says "edge case" in
`behaviour-only-as-asked`. "A cloud service" (`:31`) and "an outside service" (`:116`) use "service"
for an outside system, where `service-only-for-what-the-context-gives` defines a service.
Fix: "with the cases at its edges" → "with its edge cases"; "shown by examples at its edges" →
"shown by examples at its edge cases"; "away from its edge" → "away from its edge cases"; "which
case shows an edge" → "which case shows an edge case"; "the lower rule's edges" → "the lower rule's
edge cases"; "a cloud service or its emulator" → "a cloud platform or its emulator"; "an outside
service, through the unit that holds its client" → "an outside system, through the unit that holds
its client".

### data-and-deploy

**H26 · stored-record-declared-once · lost-requirement (not loaded where broken).** The rule binds
"the body the API serves" (`:54-55`), which the code declares in `apps/rest-api/`
(`chat-api.model.ts:6-19`, derived from `Chat.json`); the Data section's `paths:` (`:1`) hold no
`apps/rest-api/**`, so a hand-written wire shape there loads neither the implementer's nor the
reviewer's copy of the rule. Today's `field-written-once` (A) and `model-class-with-variants` (B)
rest on it.
Fix: the Data section's `paths:` add `apps/rest-api/**` ("and on the folder that declares the shapes
the API serves").

**H27 · repository-question-is-a-where · duplicate (definitions).** "A record key is a field whose
value names the records a question is about" is defined here (`:96-98`) and in
`argument-shapes-derive-from-the-model` (`principles-roles-naming.md:204-205`), word for word (G27's
unlanded half). The same holds for "group" (`operations-grouped-by-meaning` and
`name-carries-its-role` `:326`), "adapter" (H6) and "composition root" (`unit-closes-over-its-own-dependencies`
and `transport-stays-in-the-handler` `:57`).
Fix: here drop "A record key is a field … (the record's id, its parent's id)."; in
`name-carries-its-role` "A group (a class that holds only statics and is never instantiated)" → "A
group"; in `transport-stays-in-the-handler` "that process's composition root (the code that
assembles its units and starts it)" → "that process's composition root".

**H29 (disposable-resource-in-the-scope-that-closes-it):** see principles-roles-naming.

### principles-structure, vocabulary in an example

**H36 · comment-says-why · undefined-term.** The example `WORKAROUND(owner/repo#123)` (`:477`) uses
"owner" in GitHub's sense; the set keeps "owner" for the person who decides.
Fix: `owner/repo#123` → `vendor/lib#123`.

---

## 2. Pairs that meet on one line and agree

Checked this round beside round 2's table (`check-set-r2.md` §2), each with the H-fixes above.

| situation (accepted code) | rules | why they agree |
|---|---|---|
| `ChatAggregator.createMessage` (chat-aggregator.service.ts:76-99) | wrap-or-compose · flow-commits-whole (after H1) · concurrent-rule (after H2) · invariant-held-by-the-database · business-rule-is-pure | the per-chat check is the unit's own purpose (the aggregate decides it), in the writer before its first write; the race dies on the partial unique index; the check is pure over `chat.run` |
| `ChatMessager.layerWithLimits` (chat-messager.service.ts:131-182) | wrap-or-compose · flow-commits-whole · concurrent-rule · unit-closes · layers-are-statics · wrap-provides · effect-function-form (after H11) | a quota is no own purpose, so a wrap naming both operations; counted before any transaction, overshoot accepted; its only closed construction, `layer<Variant>` with no `layer`; added step traced under the service's name, own operations untraced |
| a stored move `runs.update(run, yield* RunMove.start(run))` | status-move · flow-reads-in-run-order · update-writes-only · write-names-its-rows · concurrent-rule | the record as read with the move's result; a value one call reads computed in its argument; every column under the status guard; a miss dies |
| `ChatHandler.ask` (chat.handler.ts:56-59) | transport-stays · one-unit-per-actor · module-flow-in-its-own-service · effect-generator-form | one read that resolves the chat by its user, then one call; the handler orders nothing; `yield* Identity` takes a service from the context, so a generator |
| `ReplyToMessageHandler.handle` | transport-stays · failures-handled-once · log-recover · error-channel · name-carries-its-role (after H7) | one call; settled once in its tail by tag, a defect let through; it declares no error; the group takes `Handler`, named for the work two events share |
| `ChatReplier.reply` | effect-write-to-its-follow-up · started-work-always-ends · delivery-is-safe-to-repeat · flow-commits-whole · step-used-once | uninterruptible but for `answer`; `onError` fails the Run it started; the claim before the paid call; no outside call inside a transaction; `answer` declared apart as it carries its own region |
| `ApiChat = Chat.json.mapFields(…)`, `ApiRun = Run.json` | stored-record-declared-once (after H26) · transport-stays · failed-record-keeps-its-text · verb-marks (after H13) | derived from the field list; a mapper only where it differs; the failure's text omitted; `build` derives `state` |
| `moveRunRules` (run-move.ts:13-18) | total-table · operations-grouped-by-meaning · invariant-lives-in-the-schema · status-move | `as const satisfies Record<RunStatus, …>`; a table stays top-level; one table of moves, a refused move dies |
| `activeRunStatuses` in the model and in the table | one-source-per-fact · invariant-lives-in-the-schema · invariant-held-by-the-database · dependencies-point-one-way | the index's list backs the model's rule, so no copy; the model's list is typed against the set; the domain imports no kernel |
| `LlmClient.layerClientFromConfig` / `layerClientFromKey` | setting-read-by-who-knows-it · layers-are-statics · alchemy-stack-value · effect-test-is-an-effect · name-carries-its-role (after H6) | the operator's secret read by its own construction, a variant taking it for tests; one static per source; a secret's plan-time read is how it reaches a Lambda; a value the code takes comes as a `Layer`'s argument |
| `UserRunLimit` beside `ChatMessager` | service-only-for-what-the-context-gives · setting-read · files-sit-with · unit-closes | a per-stage setting is a service; beside its reader; open in every construction, provided by the root |
| `LlmCall` with `ask`, `retry`, `failAsLlmError`, `ensureFinished` | plumbing-is-functions-and-a-preset · minimal-inside-each-unit · module-publishes · verb-marks | a preset and its parts; parts published on purpose; statics are no entry names; `toLlmError` derives nothing, `failAs…` is plumbing |
| constraint tests by raw insert (run.entity.e2e.ts:62-78) | backend-behaviour · invariant-held-by-the-database · test-checks-a-requirement | the test's own statements; each constraint has its case; the code's own schema |
| a service test over repository doubles | unit-test-doubles · effect-double-is-a-layer · double-is-the-plainest · rule-tested-once | the module's units real, repositories and the client-holding adapter doubled; `Layer.mock` given to open constructions; a recorder for what a write was handed |
| `MessageText.openingLength` and the tests' `2_000` | operations-grouped-by-meaning · static-calls-static · one-source-per-fact | a value one class reads is its static, read by class name; a test's expected value is no copy |
| `RunMove.start`, `fail`, `complete` | business-rule-is-pure · status-move · pure-code-returns-plain-values · effect-function-form | typed over `RunFields`; a move can die, so an effect; a status move traced |

## 3. Against readiness: every requirement still has a home

- **Readiness §1.2, 95 clauses:** each found again in the text it names (design-structure 17,
  roles-naming 20, effect-core 17, tests-drizzle-alchemy 26; L2 and process outside these files).
  Clause DR 13 (the `Messager` row) lives in `claude-md-lines.md` line 3, by C4's alternative.
- **Worth A/B units of today's rules** (`matrix-design-structure.md`, `matrix-design-roles-naming.md`,
  `matrix-effect-core.md`, `matrix-tests-drizzle-alchemy.md`, every A/B row): each has a rule, a
  derived line or a `CLAUDE.md` fact line. One loses its loading: the served shape of
  `field-written-once`/`model-class-with-variants` (H26). The worth-A `creating-check-in-its-creator`
  keeps a clause the code contradicts (H1).
- Workflow and `CLAUDE.md` A/B units go to L2, the process list or the fact lines by the
  allocation's design; not checked against the seven files.

## 4. Observations that are no failure yet

- The owner round needs two lists: `pending-owner.md` (15 points where the text was written the
  code's way) and `allocation.md` §5 (P7 the record of a kept edge, P9 whether a word list binds,
  P10 the outer-site provide, P12-P14 the optional rules, C1-C5): the principles-roles-naming
  header names P9, C2, C5 as pending, which `pending-owner.md` does not list.
- `ensure<Condition>` in the wrap example (`OrderAggregator.ensureBelowLimit`) mirrors the project's
  `Limiter` verb (11 hits of `ensureBelowLimit` in `.ts`); it passes the set, as `ensure` is defined.
- `two-rules-pull-apart` rests the owner's instruction on what the message says; a reviewer cannot
  see that it was given. `claim-only-what-was-seen` makes it a fact to show; how is a process
  question (`lab-team-harness`).
- `runtime/apps/api.app.ts:54` drops a request root's cause by a bare `Effect.ignoreCause` after the
  logger logged it; `log-recover-annotate-apart` reads it either as "an answer its caller receives"
  (the response through the `Deferred`) or as a drop that owes the outcome's line. A workaround
  under `WORKAROUND(alchemy-run/alchemy#4092)`; not counted.
- The "Derived" and "Left out" sections still carry app paths and ids; they must not enter the rule
  files.

## Evidence

- `git -C /Users/v/lab/app-template rev-parse --short HEAD` → `1d75635821`.
- Rule counts: `grep -c '^### '` per consolidated file → always 3, typescript 2,
  principles-structure 32, principles-roles-naming 20, effect 17, tests 18, data-and-deploy 13.
- Paste test: every camel-case name in the rule bodies grepped with `git grep -nw <name> -- '*.ts'
  ':!repos'`; hits are library names, the rules' own prescribed forms (`layerNoDeps`, which Effect's
  `LayerRef.ts:242` also uses; `getFirst`, `ensureBelowLimit`) or neutral names a test reuses
  (`OrderId`, `CustomerId` only in packages/schema/__tests__/schema-row-codec.test.ts). No link,
  path or rule name in a rule body.
- H1: chat-aggregator.service.ts:80, 86-99; apps/api/chat/chat.handler.ts:58-59;
  run.repository.ts:17, 30-33; docs/knowledge/database.md:237-243; matrix-design-roles-naming.md:123-133.
- H3: chat-aggregator.service.ts:102-108.
- H4: `git grep -hoE "static readonly [a-z]…"` over own source; packages/db/db-column.ts:12-16;
  runtime/common/app-env.ts:59; packages/aws/s3/s3.client.ts:154, 173; chat-context-tokenizer.ts:21,
  31, 80; kernel/llm/llm-call.ts:22.
- H5: `git ls-files '*.<suffix>.ts'` per suffix of the C4 list → `events`, `queues`, `llm`, `mapper`,
  `resource`, `test-setup` 1 each; `port`, `use-case` 0.
- H6: application/supporting/usage/adapters/llm-price-page.client.ts:119-140.
- H7: `git grep -nE "^export (abstract )?class [A-Za-z]+ ?\{"` → the handler, mapper and client
  groups.
- H8: apps/web/app/main.ts:8-11; `git grep -n "throw "` over own source → that line alone.
- H9: packages/db/__e2e__/db-transaction.e2e.ts:47, 64.
- H10: application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.test.ts:52;
  …/user-llm-usage-calculator/user-llm-usage-limit.test.ts:49.
- H11: chat-messager.service.ts:141.
- H12: `git grep -nE "Effect\.fn\('" -- '**/__tests__/**' …` → 2; `Effect.fnUntraced` in test code → 21.
- H13: apps/api/chat/chat.mapper.ts:5-10; kernel/llm/llm-call.ts:20 (`toLlmError`).
- H15: application/supporting/usage/data/llm-usage.repository.ts:36.
- H19: apps/api/chat/chat.handler.ts:9; apps/api/api.layer.ts:30.
- H25: apps/e2e/testing/stand.test-layer.ts:38-63.
- H26: apps/rest-api/chat/chat-api.model.ts:6-19.

## Unverified

- No agent ran on the set: each finding is my reading of a rule against accepted code, not a replay
  by a second reader.
- H4's accessors and H12's two traced test helpers may be code the owner would rather align than
  write into a rule; I name both options and do not know his pick.
- H31 assumes the root `CLAUDE.md` takes line C5 as the allocation drafts it.
- Scopes are read from the files' stated `paths:`, not measured with `rule-filters.mjs`.
- I did not re-open round 1's and round 2's agreeing pairs that no H-item touches; they are taken as
  still agreeing.
