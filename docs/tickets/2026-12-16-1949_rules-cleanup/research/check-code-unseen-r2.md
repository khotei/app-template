# Round 2: the consolidated rule set on 25 units no round has used

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`
(`docs/rules-cleanup`), read-only; this file is the only write. Rule set read whole:
`consolidated/{always,principles-structure,principles-roles-naming,effect,typescript,tests,data-and-deploy}.md`.
Each unit was read whole with `cat -n` and reviewed with those seven files alone. A finding is **T**
when `code-sweep.json` marks the spot `real: true`; any other finding on accepted code is **F**
(false); a clause two reviewers can apply differently is **S** (two-way); two rules that ask for
different code on one site is **P** (pull). Where the rule is right and the code drifted, the F is
marked *drift* and its fix is a `Later` line, not a text change.

## Answer

**The set does not pass on unseen code.** 7 of 25 units draw no false, two-way or pulling finding.
The other 18 draw **30 distinct failures: 12 false findings, 3 pulls, 15 two-way readings.** Four of
the false findings are drift (the rule is right; a `Later` line), and three failures need the
owner's pick (W2, W8, W22). Three come from round 1's own fixes, each written narrower than the
sites it was fitted to: the test-helper names (W6), the plain-arrow exemption's location (W13), and
the record-key clause, which was asked "in both rules" and landed in one (W14).

The most damaging five, by sites hit: reading a failure or defect as a value (W1, 9 sites), a
partial call as a callback (W2, 8 sites), the `Repository` role missing from the closed role list
(W3, 6 classes), the doc's shape (W4), and the folder of a model's files (W5, every store).

Units excluded: the 25 of `research/replay-code.md:29-55` and the 25 of
`scratchpad/audit/check-code-unseen-r1.md:34-58`, so neither earlier round's fixes were written for
these units. **Slot notes:** no status-move group exists but `RunMove` (replayed in round 0, its test
in round 1), so the slot went to the nearest kind, the derived-state group `ChatState`; and only one
API handler is unused by both earlier rounds (`health.handler.ts`), so the second API slot went to
the API's request middleware layer (counted as one of the two layers). That keeps 25 units.

## 1. The units

| # | Unit (kind) | Findings | Clean |
|---|---|---|---|
| U1 | `application/core/chat/services/run/run-store.service.ts` (store) | S W5 (folder); S W26 `:43` | no |
| U2 | `application/supporting/usage/services/llm-price/llm-price-store.service.ts` (store) | S W5; S W27 `:57-70`; P W18 `:21-27` | no |
| U3 | `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts` (Meter) | F W19 `:15-18`; S W20 `:30-32`; S W4 `:20-26` | no |
| U4 | `application/generic/identity/services/facade/identity-authenticator.service.ts` (Authenticator) | S W17 `:44`; S W16 `:57-63`; F W15 `:58-61` | no |
| U5 | `application/core/chat/domain/run-limit/run-limit-policy.ts` (policy) | none | **yes** |
| U6 | `application/core/chat/domain/chat/chat-state.ts` (state group, for the status-move slot) | none | **yes** |
| U7 | `apps/api/health/health.handler.ts` (API handler) | none | **yes** |
| U8 | `apps/queues/queues.ts` (the queues' one chain and handlers' wiring) | S W4 `:15-23`; P W11 `:43-44` | no |
| U9 | `application/generic/identity/domain/identity/identity.model.ts` (model with an error) | **T** no `message` getter `:13-17` (sweep #30) | **yes** |
| U10 | `application/core/chat/domain/message/message.model.ts` (model with an error) | F W21 `:51`; F W28 *drift* `:31-36` | no |
| U11 | `application/core/chat/data/run.repository.ts` (repository) | S W3 `:14`; **T** select-one by `select().limit(1)` `:45-49` (sweep #26, #41) | no |
| U12 | `application/supporting/usage/data/llm-usage.repository.ts` (repository) | S W3 `:27`; F W14 `:36-41` | no |
| U13 | `application/core/chat/data/chat.entity.ts` (entity) | none (sweep #16/#49 mark its split import, which no rule covers) | **yes** |
| U14 | `apps/web/web.layer.ts` (process layer) | S W12 `:8-15` | no |
| U15 | `apps/api/request/request-middleware.layer.ts` (middleware layer, for the second API slot) | F W6 `:18` | no |
| U16 | `packages/db/db.client.ts` (client) | F W13 `:8-26`; F W29 *drift* `:8` | no |
| U17 | `kernel/data/chat/message.table.ts` (schema file) | S W22 `:20` | no |
| U18 | `application/supporting/usage/__tests__/domain/llm-usage/llm-usage-pricing.test.ts` (pure test) | **T** local `user` `:9` (sweep #33, #109); S W9 `:22-82`; S W23 `:81` | no |
| U19 | `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts` (service over doubles) | **T** local `user` `:32` (#33, #109); F W1 `:301`; F W2 `:264`; F W6 `:169`; S W24 `:303`; F W30 *drift* `:139-140` | no |
| U20 | `application/core/chat/__e2e__/data/run.repository.e2e.ts` (repository on a real database) | **T** `RepositoryTest` `:18` (#15, #101); **T** `deepStrictEqual(x, Option.none())` `:84` (#35); **T** `RunRow` alias `:38` (#48); P W10 | no |
| U21 | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts` (queue handler test) | **T** mutable recorder `:24,32` (#55); **T** `Arr.take(2)` inline `:44,55` (#57); F W7 `:23-36`; F W2 `:66` | no |
| U22 | `apps/e2e/api/identity.e2e.ts` (journey and atomicity through the api) | S W8 `:10,24`; F W1 `:33-36` | no |
| U23 | `runtime/apps/workers.app.ts` (runtime resource: the workers' Lambdas) | S W25 `:37-40` | no |
| U24 | `scripts/worktree/create-worktree.command.ts` (script command) | **T** flag pipe order `:17-19` (sweep #95) | **yes** |
| U25 | `apps/web/app/web-page.ts` (web component) | **T** checking state built twice `:23` (sweep #67) | **yes** |

Clean: U5, U6, U7, U9, U13, U24, U25 (7).

## 2. The failures, most damaging first, each with its fix

**W1 · false · tests `effect-test-is-an-effect`, "a failure is read as a value with `Effect.flip`, a
defect through `Effect.exit`".** Accepted cases read a defect they compare by
`Effect.catchDefect((defect) => Effect.succeed(defect))` (8 sites: `user-llm-usage-meter.service.test.ts:301`,
`run-move.test.ts:52`, `run-store.service.test.ts:115`, `user.repository.e2e.ts:84,113,127`,
`llm.client.test.ts:173`, `schema-row-codec.test.ts:61`), and a status by a catch into a success
(`identity.e2e.ts:33-36`). `Effect.exit` is used where only death is asserted (`Exit.hasDies`). No
Purpose bullet says why flip and exit alone. **Fix** (the bullet): "a failure or a defect the case
checks is read as a value inside the case: by `Effect.flip`, by `Effect.exit`, or by a catch into a
success."

**W2 · false (drift; the owner picks) · effect `callback-is-a-lambda`, "nor a partial call of a
data-last function (`Arr.take(2)`)".** 8 accepted test lines pass `Arr.take(n)` to `Arr.map`
(`user-llm-usage-meter.service.test.ts:264`, `chat-initialized.handler.test.ts:44,55,66`,
`reply-to-message.handler.test.ts:64`, and 3 more by the grep below). The clause came from round 1
(`check-code-seen-r1.md:99`, R21), which called these sites "true, in the family of sweep #57"; but
#57 marks a helper against an inline read, not the lambda's form, and `:66` is outside it (#57:
"the take(5) calls ... are a different read"). Today's written rule sides with the clause
(`.claude/rules/effect/callbacks.md`: a composable function "as a callback ... is called in a
lambda"). **Options:** (a) no text change, a `Later` line for the 8 sites (recommended: the owner's
written word holds); (b) Applicability: "A partial call of a library's data-last function
(`Arr.take(2)`) keeps its generics and may be passed as it is", and drop the clause.

**W3 · two-way · principles-roles-naming `name-carries-its-role`.** "A service inside a module is
`[<Actor>]<Model>[<Aspect>]<Role>`. Its role is the noun of the first row, of the table below and then
of the project's own roles". A repository is a service inside its module (`RunRepository`,
`run.repository.ts:14`; `LlmUsageRepository`, `llm-usage.repository.ts:27`; 6 classes), and
`Repository` is a row of neither the table (`Controller`, `Aggregator`, `Store`) nor the planned
project list (A4, `consolidated/claude-md-lines.md`, 9 roles). One reviewer exempts it because
`repository-question-is-a-where` defines the word; another flags all six as "a role not on the
list". **Fix:** add the row the other rule defines, as C4 keeps the roles other rules define:
`| Repository | it is the data access object of one table or object store, under its record owner | the data access verbs |`.

**W4 · two-way · principles-structure `comment-says-why`, the doc bullet.** "a first sentence,
standing alone, that says what its name and types do not ..., and an optional paragraph that says
why. Its length is not judged". The shape (one "what" sentence, then a "why" paragraph) and "not
judged" pull two ways on accepted docs of several "what" sentences in one paragraph:
`user-llm-usage-meter.service.ts:20-26` (three sentences, two of them what), `apps/queues/queues.ts:15-23`.
**Fix:** "A declaration, exported or not, and a member of a shape or a class may carry a doc in the
domain's words that says what its name and types do not (a limit, an order, when each declared
failure happens) and, where it helps, why; how many sentences or paragraphs it takes is not
judged; a doc never restates the name or the code."

**W5 · two-way · principles-structure `files-sit-with-what-changes-with-them`.** "the files of one
model (its schema, its rules, its id, and the services over its records that the module keeps
inside) sit in a folder named for that model". Read as one folder, every store is misplaced
(`services/run/run-store.service.ts` against `domain/run/run.model.ts`; the same for `llm-price`),
and the store could not sit beside the model without breaking `dependencies-point-one-way`, whose
layers are folders by kind. Read as one folder per layer, the code passes. **Fix:** "in each of the
module's layers, the files of one model sit in a folder named for that model (its schema, rules and
id in the domain's; the services over its records the module keeps inside in the services'); the
services the module publishes sit apart ...".

**W6 · false · principles-roles-naming `verb-marks-the-kind-of-work`, "the name starts with a
verb".** (a) A conversion named `to<Result>`: `toRequestInvalidError`
(`request-middleware.layer.ts:18`), `LlmCall.toUnfinishedError`, `LlmCall.toLlmError`
(`kernel/llm/llm-call.ts:14,20`). (b) A test helper that reads the outcome: `billedOf`
(`user-llm-usage-meter.service.test.ts:169`), `levels` (`reply-to-message.handler.test.ts:22`).
Round 1 cited `levels` as a site of this very fix (`check-code-seen-r1.md:59`, F20) but wrote it as
"a helper that builds a case's input or environment", which leaves `levels` out. **Fix**
(Applicability): replace the test bullet with "A test's own helper is named for what it gives: an
input, an environment, or a value it reads off the outcome (`asOwner(mocks)`, `newestAt(status)`,
`totalsOf(rows)`)", and add "A conversion named `to<Result>` (`toArray`), as libraries name their
conversions, stays."

**W7 · false · tests `rule-tested-once-at-its-lowest-unit`.** For "a handler of a delivered
message" the list is "how its handling ends and what it logs"; "what it hands its one call from the
transport" is listed for a request's handler alone. `chat-initialized.handler.test.ts:23-36` (and
`reply-to-message.handler.test.ts:29-40`, round 0's unit) asserts what the handler handed its call.
**Fix:** "- a handler, of a request or of a delivered message: what it hands its one call from the
transport (a decoded input, the user the identity names, a message's ids) and, where it reads a
record before that call, that read and what it passes on; a request's handler also the status, the
headers and the shape on the wire; a message's handler also how its handling ends and what it
logs."

**W8 · two-way (the owner picks) · tests `effect-test-is-an-effect`, "`it.live` for a case whose
point is the real clock".** It does not say "only". `identity.e2e.ts:10,24` and five refusal cases
of `chat.e2e.ts:156-300` run `it.live` with no clock in their point, while `chat.e2e.ts:42`, a
journey over the same stand, runs `it.effect`; the commit that wrote them (`b40aa25469`) gives no
reason. **Options:** (a) "`it.live` only for a case that needs the real clock" and a `Later` line for
the 7 cases (recommended: the journey shows the stand runs on the test clock); (b) "`it.effect` by
default; `it.live` also for a case over a stand of its own", with no evidence it is needed.

**W9 · two-way · tests `test-checks-a-requirement`, "a rule that must hold over a range of inputs:
a property over generated inputs".** Every rule holds over a range of inputs. Own code has 4 property
tests (decodes that round-trip, the tokenizer's bound) against 53 test files of example tables;
`llm-usage-pricing.test.ts:22-82` checks a formula by two examples. **Fix:** "- a rule stated as an
invariant over any input (a decode that round-trips, a result that never passes its bound): a
property over generated inputs; a rule that maps an input to a value is shown by examples at its
edges;".

**W10 · pull · tests `backend-behaviour-proven-on-the-backend` ("each constraint the schema adds
... has its case, entered at the code that writes the rows") against `rule-tested-once-at-its-lowest-unit`
("at the lowest unit whose code states it").** The `runs` constraints are tested where the schema is
declared, by raw inserts (`kernel/data/__e2e__/chat/run.entity.e2e.ts:106-118`), since the kernel
cannot import a module's repository; `run.repository.e2e.ts` has no constraint case. The first rule
flags both files, the second passes them. **Fix:** "- each constraint the schema adds (...) has its
case where the schema is declared, writing rows as the storage receives them;".

**W11 · pull · principles-structure `minimal-inside-each-unit` (dead code: "no production path,
caller of the API or operator reads") against effect `layers-are-statics-of-their-service`
(`layerTest` as a variant beside its class).** `AppQueueUrls.layerTest` (`apps/queues/queues.ts:43-44`)
is read by test support alone (`workers.test-layer.ts:21`); 3 such statics in source. **Fix**
(minimal, Applicability): "A double a test takes, declared beside the unit it stands in for as a
variant of its construction, is offered on purpose, not dead code."

**W12 · two-way · effect `layers-are-statics-of-their-service`: a process's own assembly.** No
bullet names it. `WebApp.layer` (`web.layer.ts:8-15`), `WorkersApp.layer` and `ApiApp.layer` are
statics of a class that is no service; the bullet "a `Layer` no class of ours owns ... a constant"
reads as asking for a constant, and the set's own example `ShopApp.pipe(Layer.fresh, …)`
(tests › `effect-app-layer-fresh-in-a-test`) treats the app as a `Layer` constant. **Fix:** add "- a
process's assembly: statics of one class of its own named for the process (`ShopApp.layer`, the
same on every host; `layer<Host>` for a host's variant);" and the tests example
`ShopApp.layer.pipe(Layer.fresh, Layer.provideMerge(ShopClients))`. The name `<App>App` in
`<app>.layer.ts` stays a fact of `apps/CLAUDE.md` (its first bullet today).

**W13 · false · effect `effect-function-form`, the plain-arrow exemption "declared inside a
construction or at the top of a file".** `DbClient.create` (`packages/db/db.client.ts:8-26`) is a
static whose body is one expression over `PgDrizzle.make`; the location clause, round 1's (F-14),
leaves statics out, so the rule asks it for `Effect.fnUntraced` with its `provide` as a further
argument. The location adds nothing the kind clause does not. **Fix:** "A function of no kind the
Requirement traces, whose body is one expression over the call it hands on (...), may stay a plain
arrow wherever it is declared: it adds no step a trace would show."

**W14 · false (a round-1 fix landed in one of two rules) · data-and-deploy
`repository-question-is-a-where`, "one of its record keys required".** `LlmUsageEntitySelectWhere`
(`llm-usage.entity.ts:16-19`) has a member that requires only `createdAt.gte`, taken by
`LlmUsageRepository.aggregate`/`selectOne` (`llm-usage.repository.ts:36-41`). Round 1 asked the
bound "in both rules" (`check-code-unseen-r1.md:172-178`); only `argument-shapes-derive-from-the-model`
got it. **Fix:** "- a read or a write takes a where typed from the entity, one of its record keys
required, or, for a read over every user's records, the bound that narrows it (a lower time), so no
where matches every row; reads by either of several record keys ...".

**W15 · false · effect `effect-function-form`, "each later step that takes only the result before
it and the function's arguments ... is passed as `Effect.fn`'s further arguments".** The step that
returns the result beside an argument (`return { claims, secret }`,
`identity-authenticator.service.ts:58-61`) must leave the generator by that text; accepted code
keeps it as a statement. **Fix** (effect-function-form): "What serves its whole result is passed as
`Effect.fn`'s further arguments, never as `.pipe` on it or around its body. Where the body is a
lambda over the one call it starts from, each later step that takes only the result before it and
the function's arguments (a decode, ...) is a further argument too; a generator body may keep such a
step as a statement." And effect-generator-form's Applicability: "... is one `pipe` of those steps
instead, unless ... or a step reads an argument beside the step before it."

**W16 · two-way · effect `log-recover-annotate-apart`.** "A catch that ends the flow (its tail,
after which nothing of the flow runs) logs each outcome" against the Applicability's "an unknown
caller into a new record ... no line". `IdentityAuthenticator.recognise` recovers an unknown caller
into a new user as its tail (`identity-authenticator.service.ts:57-63`) and logs nothing: the
Requirement's position says log, the Applicability's example says no line. **Fix:** define the catch
by what it does: "A catch that settles a failure into the work's last outcome, one no caller
receives as its answer (a delivery's end, a handler's logged skip), logs each outcome ...", and "A
catch that turns a failure into an answer its caller receives (...), wherever it sits in the flow,
is asked for no line."

**W17 · two-way · principles-roles-naming `error-channel-holds-what-callers-settle`, "never wrapped
again in another of the codebase's errors; a client's failure re-typed once at its boundary is no
wrap".** The exemption implies that re-typing is a wrap. `authenticate` re-types the user module's
`UserNotFoundError` into `IdentityUnknownError` (`identity-authenticator.service.ts:44`), carrying
nothing of it. **Fix:** "... never wrapped again: no new error of the codebase carries it as its
cause or a field. A client's failure re-typed once at its boundary is no wrap, nor is a unit's own
failure raised where a call below it failed (a credential that finds no user becomes an unknown
caller)."

**W18 · pull · principles-roles-naming `argument-shapes-derive-from-the-model` ("declared in the
file of the service that takes it, never in the model's file") against `business-rule-is-pure` and
`dependencies-point-one-way`.** `LlmModelPrice` (`llm-price.model.ts:31-34`) is taken by
`LlmPriceStore.create/update` (`llm-price-store.service.ts:21-27`) and also by the domain's
`LlmPricePolicy` (`llm-price-policy.ts:18`) and the adapter (`llm-price-page.client.ts:126`); in the
service's file the domain could not import it. **Fix** (Applicability): "A shape that a business rule
or an adapter takes as well is a domain value, declared beside its model; the file clause binds a
type only the module's services take."

**W19 · false · principles-roles-naming `argument-shapes-derive-from-the-model`, "the type is
derived from the model's own field declarations".** `UserLlmUsageOwner`
(`user-llm-usage-meter.service.ts:15-18`) is a hand-written interface of two `LlmUsage` fields, the
`Owner` parameter of the kernel's generic `LlmUsageMeter.Class`. Sweep #28 calls it "an option, not
a Where" (`real: false`). **Options:** (a) no text change and a `Later` line, `Types.Simplify<Pick<LlmUsage, 'userId' | 'purpose'>>`
(recommended: no reason is recorded for the hand-written form); (b) Applicability: "A type a generic
base takes as a parameter of its operation (the party a meter bills) is the module's value type,
named for its part in the base."

**W20 · two-way · effect `layers-are-statics-of-their-service`, "`layerNoDeps = Layer.effect(this, this.make)`".**
`UserLlmUsageMeter` builds inline (`user-llm-usage-meter.service.ts:30-32`): its base declares no
`make` option and holds a static `make` of its own (`kernel/llm/llm-usage-meter.ts:29`). One reader
takes the form as required, another as an example. **Fix:** "`layerNoDeps = Layer.effect(this, <its construction>)`
(`this.make` where the class declares one), with every dependency open".

**W21 · false · data-and-deploy `effect-model-variants`, "a record of another table a read fills:
`Model.FieldOnly(['select'])`, with a constructor default".** `AskedMessage.run`
(`message.model.ts:51`) is a required Run, always built with it; a default has no value to take.
**Fix:** "..., with a constructor default where a record is ever built without it (an `Option`
defaulting to none)".

**W22 · two-way (the owner picks) · data-and-deploy `invariant-held-by-the-database`, "a checked
value: a `check` no stricter than the model's own check of that value".** It reads as an obligation
or as a bound. `messages.text` (`message.table.ts:20`) has no check though the model refuses a blank
text (`message.model.ts:31-36`), while `chats.title` has one (`chat.table.ts:34-37`); `llm_prices.model`
is left unchecked on purpose (`llm-price.model.ts:20-25`). **Options:** (a) a bound: "- a checked
value, where the table checks one: ..." plus "which of a column's values the table checks beyond its
type is the schema's choice"; (b) an obligation with its exceptions: "- each value the model checks:
a `check` no stricter than the model's, unless the column's type already refuses it or the set must
grow without a migration", and `messages.text` non-blank becomes a `Later` line (recommended: the
Purpose, a script skipping the model's check, holds for a blank text).

**W23 · two-way · tests `rule-tested-once-at-its-lowest-unit` ("checks only what that unit adds")
against `assertion-sees-what-it-claims` ("the comparator sees every field").** The pricing test
compares the whole usage (`llm-usage-pricing.test.ts:81`), so it re-checks `costNanousd`, which
`LlmUsageCost` computes and its own test covers. **Fix** (rule-tested-once, Applicability): "A whole
value the outer unit returns or hands on may include what a lower unit computed; the outer test
compares it whole and adds no case for the lower rule's edges."

**W24 · two-way · tests `assertion-sees-what-it-claims`, "never by its message".** A defect raised
as text is checked by the part of its text the code writes (`assert.include(String(defect), …)`,
`user-llm-usage-meter.service.test.ts:303`); its tail is a schema's message. The text case of the
Applicability names "a CLI command's message to its user" alone. **Fix:** "- a failure whose
requirement is the text a person reads (a CLI command's message to its user, a defect's text naming
what an operator needs): by its class, where it has one, and the part of that text the code writes;".

**W25 · two-way · data-and-deploy `alchemy-stack-value-not-read-at-plan`, "a value the stack owns: a
resource's address, name, URL or credentials".** The workers' shared Lambda entry reads `WORKER_QUEUE`
through `Config` (`runtime/apps/workers.app.ts:37-40`); the stack sets it to the queue class's own
name (`lambda-worker.template.ts:64`). One reader sees "a resource's name"; another a value the code
chose. **Fix** (Subject): "... reads a value the stack learns as it deploys: a resource's physical
name, address, URL or credentials. A value the code chose, which the stack only passes into the
function's environment (which handler a shared entry runs), is no such value."

**W26 · two-way · principles-structure `parameters-readable-at-the-call`.** The Requirement allows
any two positional parameters; the Purpose says "two arguments of one type cannot swap unseen".
`RunStore.update(from: Run, to: Run)` (`run-store.service.ts:43`) and the set's own example
`update(order, OrderMove.ship(order))` pass two of one type. **Fix:** add to Applicability "Two
positional parameters may share a type where their order is the call's meaning (the record as read,
then the record it becomes)", and in the Purpose "no third argument can swap unseen".

**W27 · two-way · principles-structure `variation-is-a-value`, "never one call per key".**
`LlmPriceStore.update` reads each price by `getOne` inside the loop that writes it, one statement
each (`llm-price-store.service.ts:57-70`), the shape of the rule's own `orderIds.map(...)` example.
**Fix** (Applicability): "A loop that writes each record by a statement of its own may read that
record by its key in the same pass: the clause binds the read of a set, not the read one write
needs."

**W28 · false (drift) · data-and-deploy `stored-record-declared-once` with `effect-model-variants`.**
`Message.text` (`message.model.ts:31-36`) is set by the insert alone ("a message is never changed",
`:23`) yet lacks `Model.FieldExcept(['update', 'jsonUpdate'])`, unlike `chatId`, `userId` and `author`
beside it. No text change: a `Later` line.

**W29 · false (drift) · principles-roles-naming `verb-marks-the-kind-of-work`.** `DbClient.create`
(`db.client.ts:8`) builds a client, where `create` is the write verb; its neighbours build with `make`
(`Queues.make`, `LlmUsageMeter.make`, `PgDrizzle.make`). No text change: a `Later` line.

**W30 · false (drift) · tests `double-is-the-plainest-for-its-job`, "No double interprets a query".**
The price repository's mock filters by `where.model` (`user-llm-usage-meter.service.test.ts:139-140`);
a stub per case would do. Today's `test-doubles.md` forbids the same. No text change: a `Later` line.

## 3. True findings (T)

- U9: `IdentityUnknownError` has no `message` getter (sweep #30), by `error-carries-what-its-readers-read`.
- U11: `selectOne` by `select().limit(1)` where neighbours use `findFirst` (sweep #26, #41), by `one-concept-one-form`.
- U18, U19: `user` re-declared beside the shared fixture (sweep #33, #109), by `test-support-lives-with-its-users`.
- U20: `RepositoryTest` for a merge of two (sweep #15, #101); `deepStrictEqual(x, Option.none())` for a read (#35), by `effect-test-comparators`; `RunRow` alias (#48), by `one-concept-one-form`.
- U21: a mutable `Array` recorder (#55), by `effect-double-is-a-layer`; `Arr.map(logs, Arr.take(2))` inline (#57).
- U24: flag pipe order (#95). U25: the checking state built twice (#67), by `one-source-per-fact`.
- Missed: sweep #16/#49 (one module imported in two statements, `chat.entity.ts:5-6`) is a verified
  inconsistency no rule of the set covers.

## 4. What the units follow that no rule explains

1. A derived state's closed set is a `static readonly values` of its state group (`ChatState.values`,
   `chat-state.ts:17`), while a stored field's set is a top-level schema with a type of the same name
   (`RunStatus`, `run.model.ts:11`; `MessageAuthor`, `message.model.ts:10-11`).
2. A repository returns its methods as one object literal of `Effect.fn(...)` from `make`
   (`run.repository.ts:29-56`, `llm-usage.repository.ts:46-62`); a service declares each as a `const`
   and returns them by name (`run-store.service.ts:50-78`).
3. A repository's write doc names the constraint that kills it (`run.repository.ts:17`,
   `llm-usage.repository.ts:30-33`); the doc bullet names "each declared failure", not a defect.
4. A test file's own layer builder `<unitCamel>Over(recorder, double, { options })`
   (`user-llm-usage-meter.service.test.ts:118-156`); sweep #19 marks its naming split, so no rule
   should state it before the owner picks.
5. A backend test builds rows by a per-table builder of defaults and a partial override
   (`run(id, fields)`, `messageIn`, `runOf`, `run.repository.e2e.ts:40-57,190-201`).
6. A defect's value is caught into a success when compared, death alone read by `Effect.exit` and
   `Exit.hasDies` (W1's fix states it).
7. A CLI subcommand: its flags unexported constants above it, the command an exported camelCase
   constant named for it, its handler one call of its topic's service (`create-worktree.command.ts:6-31`).
8. A process's assembly as statics of one `<App>App` class (W12's fix states it).

## Evidence

- `git rev-parse --short HEAD` → `1d75635821`. Units read with `cat -n`.
- Sweep: `python3 -I` over `code-sweep.json`, `inconsistencies[i]` zipped with `verified[i]`,
  filtered by each unit's file name and by the forms above (`catchDefect`, `it.live`, `_check`,
  `FieldExcept`, `interpret`); hits printed and read; no file kept.
- W1: `git grep -n "catchDefect" -- '*__tests__*' '*__e2e__*'` → 8 lines;
  `git grep -n -B1 -A2 "Effect.exit" ... | grep hasDies` → death-only reads.
- W2: `git grep -n -E "Arr\.(map|filter)\([a-zA-Z.]+, Arr\.(take|drop|map|filter)\(" -- '*.ts'` → 8 lines.
- W3: the role table (principles-roles-naming), A4 (`consolidated/claude-md-lines.md`); `git ls-files '*.repository.ts'` under `application/` → 6.
- W6: `git grep -n -E "(const|static readonly) to[A-Z][A-Za-z]* = "` → 3 functions; `check-code-seen-r1.md:27,59`.
- W8: `git grep -c "it.live"` → `chat.e2e.ts` 5, `identity.e2e.ts` 2; `chat.e2e.ts:42` `it.effect`; `git log -S'it.live' -- apps/e2e/api/identity.e2e.ts` → `b40aa25469`, no reason in its message.
- W9: `git grep -n -E "it(\.effect)?\.prop\("` → 4 in own code; `git grep -l -E "it(\.effect)?\.each" -- '*__tests__*' | wc -l` → 53.
- W11: `git grep -n "AppQueueUrls.layerTest"` → `workers.test-layer.ts:21` only; `static readonly layerTest` outside tests → 3.
- W12: `git grep -n -E "class (Api|Workers|Web)App"` → `api.layer.ts:52`, `workers.layer.ts:20`, `web.layer.ts:8`.
- W13, W29: `git grep -n -E "static readonly (create|make) "` → `llm-usage-meter.ts:29` (`make`), `db.client.ts:8` (`create`).
- W14: `check-code-unseen-r1.md:172-178`; `llm-usage.entity.ts:16-19`.
- W18: `git grep -n LlmModelPrice` → the model, the policy, the adapter, the store.
- W22: `git grep -n "check(" -- 'kernel/data/**/*.table.ts'` → 16 checks, none on `messages.text`.
- W10: `run.entity.e2e.ts:106-118` enters the partial unique index by a raw insert.

## Unverified

- No agent was run on the set; each class is my reading of the rule text against the code.
- W8: I did not run the 7 `it.live` cases under `it.effect`; that the stand runs on the test clock
  rests on `chat.e2e.ts:42` alone.
- W25: I did not read whether Alchemy's plan evaluates a Lambda entry's default export; the workers
  run today, which suggests the read happens at the Lambda's start only.
- W13: other static arrows that return an effect (`LlmCall.retry`, `failAsLlmError`, `ask`,
  `kernel/llm/llm-call.ts:54,66,92`; `MessageQueue.buildSend`, `buildConsume`) were found by grep and
  not read whole; they are plumbing functions, which `effect-function-form` names nowhere.
- W30: other repository mocks that take `where` (`git grep -n "selectOne: (where" -- '*__tests__*'`,
  10 lines in 5 files) were not read to tell a recorder from an interpreter.
