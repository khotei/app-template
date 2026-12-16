# Round 3: the consolidated rule set on 25 units no round has used

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-17. Tree `/Users/v/lab/app-template` at `1d75635821`
(`docs/rules-cleanup`), read-only; this file is the only write. Rule set read whole:
`consolidated/{always,principles-structure,principles-roles-naming,effect,typescript,tests,data-and-deploy}.md`,
with the planned project lines of `consolidated/allocation.md` §3.2 and `claude-md-lines.md` taken
as "the project's instructions". Each unit was read whole with `cat -n` and reviewed with those
files alone (today's `.claude/rules/`, injected by the harness while reading, were not used).

A finding is **T** when `research/code-sweep.json` marks the spot `real: true` (one, the LlmError
crossing, rests on `docs/knowledge/roadmap.md:1102-1104` instead, as in earlier rounds); any other
finding on accepted code is a **false finding** (marked *drift* where the rule is right and the
code moved, fix = a `Later` line); a clause two reviewers can apply differently is **two-way**.

## Answer

**The set does not pass on unseen code.** 6 of 25 units draw no false or two-way finding. The other
19 draw **28 distinct failures: 14 false findings (5 of them drift), 10 two-way readings, 2 terms
used in two senses, 1 duplicate, 1 lost requirement.** Six true findings land where the sweep or
the roadmap put them, and nine verified inconsistencies in these units draw no finding at all.

The most damaging, by sites: a library's refusal asserted by `reason._tag` (26 lines repo-wide,
F18); a child kind with no model of its own (the user's credential), which three rules read
apart (F1-F4); the entry files' programs (their doc, their name, a top-level `throw`; F12, F13,
F17); and layers written inline or as a host's constant (F14, F15).

Units excluded: the 25 of `research/replay-code.md:29-55`, the 25 of `check-code-unseen-r1.md:34-58`
and the 25 of `check-code-unseen-r2.md:30-56` (77 paths, `scratchpad/r3tools/used.txt`).

**Slot notes.** Every API handler, both queue handlers, both web components and every store but
one were used by earlier rounds, and the only status-move group (`RunMove`) too. So: the move slot
went to the Run's state group; the two API-handler slots to the api's mapper and the chat
contract; the queue-handler slot to the chat's queue declarations; the component slot to the web's
entry; the second store slot was dropped (the brief's list sums to 26). That keeps 25 units.

## 1. The units

| # | Unit (kind) | Findings | Clean |
|---|---|---|---|
| U1 | `application/generic/user/services/facade/user-store.service.ts` (store) | S F1 `:41-48`; F F4 `:11-19` | no |
| U2 | `application/supporting/usage/services/facade/llm-price-refresher.service.ts` (Refresher) | S F5 `:53-56` | no |
| U3 | `application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts` (Builder) | **T** client's error in `summarise` `:15,40` (roadmap); S F11 `:50` | no |
| U4 | `application/supporting/usage/domain/llm-price/llm-price-policy.ts` (policy) | S F8 `:23,25` | no |
| U5 | `application/core/chat/domain/run/run-state.ts` (state group, for the move slot) | none | **yes** |
| U6 | `apps/api/chat/chat.mapper.ts` (wire mapper, API slot) | none | **yes** |
| U7 | `apps/rest-api/chat/chat.http.ts` (contract, API slot) | S F7 `:44` | no |
| U8 | `application/core/chat/queues/chat.queues.ts` (+ `chat.events.ts`) (queue declarations) | S F10 `:7-12` | no |
| U9 | `application/core/chat/domain/run-limit/run-limit.model.ts` (model with an error) | S F9 `:9-17` | no |
| U10 | `application/generic/user/domain/user/user.model.ts` (model with an error) | none | **yes** |
| U11 | `application/generic/user/data/user.repository.ts` (repository) | S F1 `:17-18,29-32`; F F2 `:18`; F3 duplicate | no |
| U12 | `application/supporting/usage/data/llm-price.repository.ts` (repository) | F F28 `:24,50-53` | no |
| U13 | `application/supporting/usage/data/llm-usage.entity.ts` (entity) | none | **yes** |
| U14 | `apps/workers/workers.main.ts` (process entry, a layer slot) | S F12 `:10-17`; S F13 `:18-30` | no |
| U15 | `application/core/chat/__tests__/testing/chat.test-layer.ts` (test layer) | lost F20 `:27-31`; F F14 `:102` | no |
| U16 | `packages/aws/s3/s3.client.ts` (client) | **T** `S3Bucket` in a `.client` file `:154` (sweep #78); F F6 `:171,173`; S F19 `:35-143`; S F10 `:107-112`; S F11 `:225` | no |
| U17 | `kernel/data/chat/chat.table.ts` (schema file) | F F23 *drift* `:24-26` | no |
| U18 | `application/supporting/usage/__tests__/domain/llm-price/llm-price-policy.test.ts` (pure test) | none | **yes** |
| U19 | `application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts` (service over doubles) | **T** copied helpers `:31,33,44` (sweep #14); S F21 `:129-135,163-168`; S F22 `:141-144`; F F24 *drift* `:81-92` | no |
| U20 | `application/generic/user/__e2e__/data/user.repository.e2e.ts` (repository on a real database) | **T** `deepStrictEqual(x, Option.none())` `:52-53,68` (sweep #35); F F18 `:86-87,115-117,129-131` | no |
| U21 | `kernel/data/__e2e__/chat/run.entity.e2e.ts` (table constraints on a real database) | **T** `type RunRow = RunColumns` `:32` (sweep #48); F F18 `:114-115,150-151,164-165,176-177,192-193,204-205,222-223` | no |
| U22 | `apps/api/__tests__/identity/identity.handler.test.ts` (HTTP handler test) | **T** raw `{ _tag }` body `:111` (sweep #56); F F27 *drift* `:59-61` | no |
| U23 | `runtime/apps/api.app.ts` (runtime resource: the api's Lambda) | F F15 `:27-34`; F F14 `:32`; F F16 `:52-54`; F F25 *drift* `:46-56`; F F26 *drift* `:83` | no |
| U24 | `scripts/stage/deploy-app.command.ts` (script command) | none | **yes** |
| U25 | `apps/web/app/main.ts` (the web's entry, for the component slot) | F F17 `:10-11`; S F13 `:13-17` | no |

## 2. The failures, each with its fix

### The child kind with no model of its own (F1-F4)

The user's credential is a row of its own table (`credentials`), written only by
`UserStore.create` beside its user (`user-store.service.ts:41-48`), with no model, no owner and no
repository of its own; `A6` (planned `application/CLAUDE.md`) calls `User` with its credential an
aggregate written by `UserStore.create`. Three rules read this shape apart.

**F1 · two-way · principles-structure › one-owner-per-record.** Its definitions make the user and
its credential an aggregate (two kinds of record under one root, one invariant: "never stored
without its credential", `user-store.service.ts:41`) whose writer is "a unit over the records'
owners"; and "A repository is the data access object of one table". UserStore is itself the
owner, over the repository (`:32,45-46`), and `UserRepository` writes two tables
(`user.repository.ts:26,30`). Reading A (a credential row is a kind of record): a
`CredentialRepository` and an aggregate writer over two owners are missing, two findings. Reading
B (the role table defines `Store` and `Aggregator` by models, and a credential has none): UserStore
owns users with their credentials, no finding.
Fix, a new Applicability bullet: "A child kind with no model of its own, written only with its
root and in the root's own create (a credential kept with its customer), is the root's record
owner's: that owner writes both in one act and is the aggregate's writer, and the root's
repository writes the child's table beside the root's. A child with a model of its own, or one
written apart from its root, has its own record owner." In the definition: "A repository is the
data access object of one table (with the child tables of that case) or one object store".

**F2 · false · data-and-deploy › repository-question-is-a-where.** "one method per kind of
statement" flags `insert` beside `insertCredential` (`user.repository.ts:17-18`).
Fix, an Applicability bullet: "a child table its root's repository also writes takes a method of
its own per kind of statement, named for the child (`insertCredential`): the one-per-kind clause
counts per table."

**F3 · duplicate · principles-roles-naming › name-carries-its-role (the `Repository` row).** Its
Verbs cell, "the database's own verbs, one per kind of statement", restates F2's clause, so the
same site is a finding of two rules and a fix of one leaves the other.
Fix: the Verbs cell becomes "the database's own verbs (`selectOne`, `selectMany`, `insert`,
`update`, `delete`, `count`, `aggregate`), a child table's suffixed with the child
(`insertCredential`)"; "Picked when" becomes "it is the data access object of one table, with the
modelless child tables its root's owner writes, or of one object store".

**F4 · false · principles-roles-naming › argument-shapes-derive-from-the-model.** `UserWhere` is
`{ credentials: UserCredential }` (`user-store.service.ts:17-19`): no pick of the model's fields,
and "a filter holds model values alone"; `UserCredential` (`:11-14`), taken by `create` and inside
the where, is no derivation and not named `<Model><Method>` (`UserCreate`). Sweep #28
(`real: false`): "a relation and not a User field, so no Pick of User can build it".
Fix, an Applicability sentence: "A record key held by a child kind with no model of its own (a
credential that names its customer) is a value type of its own, named for what it is
(`CustomerCredential`) and declared in the file of the service that takes it; the record owner's
filter holds it under the relation's name, and the method that stores the child takes it as it is."

### Names

**F5 · term in two senses · principles-roles-naming › name-carries-its-role ("client").**
`no-interface-before-a-second-implementation` defines "A client is a library's object that talks to
an outside system"; `unit-closes-over-its-own-dependencies` keeps "a client" open in every
construction; `name-carries-its-role` says "A client of an outside system is `<System>Client`",
a class of ours. `LlmPriceRefresher.layer` closes over `LlmPricePageClient.layer`
(`llm-price-refresher.service.ts:54-56`), our `<System>Client` built over `HttpClient`
(`llm-price-page.client.ts:130,142`). Reading A (our `…Client` is a client): it must stay open, a
finding. Reading B (a client is the library's object): closed is right. The same word decides
whether `S3Bucket` must be `S3Client` (true by sweep #78, so the code's majority takes reading A for
names and reading B for wiring).
Fix, name-carries-its-role's bullet: "A class of the codebase over a library's client that offers
one outside system's operations in that system's terms, and no domain's, is `<System>Client`; it
builds itself over the library's client, which stays open, and is not itself the client a
composition root provides." In unit-closes-over's list: "a client (a library's object)".

**F6 · false, and two of the set's examples fail it · principles-roles-naming ›
verb-marks-the-kind-of-work.** "the name starts with a verb" flags `S3Bucket.url(key, lifetime)`
and `head(key)` (`s3.client.ts:171,173`). The set's own examples use the same names:
`bucket.url(InvoiceFile.buildKey(id), lifetime)` (effect.md, effect-function-form) and
`archive.head(InvoiceKey.build(id))` (principles-structure, flow-reads-in-run-order), so two
examples break "each example passing every other rule".
Fix, an Applicability bullet: "A method of a codebase's client over an outside system keeps the
word that system's API gives the operation or what it returns (`put`, `head` for an HTTP HEAD,
`url` for a presigned URL), so a reader finds it in the system's own documentation; a domain
service's method takes the verbs above."

**F7 · two-way · principles-roles-naming › verb-marks-the-kind-of-work.** The contract's operation
`listMessages` (`chat.http.ts:44`) reads one chat's messages by its id, which the `list` bullet
forbids ("takes no where"); the controller it reaches names it `getMessages`
(`user-chat-controller.service.ts:41`, mapped at `chat.handler.ts:52-54`), so
`one-concept-one-form` ("a thing keeps one noun") adds a synonym finding. The rules do not say
whether a contract's operation names (a generated client's methods) are "a function's or method's
name".
Fix, an Applicability bullet: "An operation of a transport's contract (an endpoint, a subcommand)
is named in the transport's own terms (`list` for a collection's route, `get` for one item's, a
command's verb), and its handler maps it to the service's method; the verbs above bind functions
and services." Alternative: none, and `listMessages` becomes a Later rename.

### Effect

**F8 · two-way · effect › effect-module-for-the-shape.** `llm-price-policy.ts:23` writes
`Arr.filter((price) => !Arr.some(current, (row) => isSamePrice(price, row)))`, what
`Arr.differenceWith` names (`repos/effect/packages/effect/src/Array.ts:3476`), and `:23,25` use
`Arr.some` with an equivalence where `Arr.containsWith` exists (`:2641`). "never a hand-written
equivalent": is a composition of the module's own functions hand-written? `differenceWith` takes
one type for both lists, so the result would widen `model: LlmModel` to `string` (my reading of
its signature, not compiled).
Fix: the Requirement's "never a hand-written equivalent" becomes "never a hand-written equivalent
(a loop, an accumulator, a native method or operator over the value, a branch on its shape); a
composition of the module's own functions stands, except the compositions this list names"; an
Applicability bullet: "where the module's function would widen a type its caller reads (a literal
union to `string`) or cost a cast, the plain form stands".

**F9 · two-way · effect › error-carries-what-its-readers-read.** `RunLimitReachedError { userId }`
refuses "an ask or a retry" (`run-limit.model.ts:9-13`), operations on a chat. "the record key of
the operation that failed" is the chat the command targets, or the user whose Runs the limit
counts; reading A asks for `chatId`.
Fix, an Applicability bullet: "A refusal by a quota or a limit carries the key of the records the
quota counts (the customer whose open orders it counts), not the record the command targeted."

**F13 · two-way · effect › layers-are-statics-of-their-service ("a program that runs work").**
"a `Layer` or a program that runs work: named for that work, never `run`" against the programs an
entry file runs at its top level, assigned to nothing (`workers.main.ts:18-30`,
`apps/web/app/main.ts:13-17`, `apps/api/api.main.ts:14-21`). Reading A: each needs a name.
Fix: "A program an entry file runs at its top level, assigned to nothing, takes no name; a `Layer`
or program a class or a file declares for a host to run is named for its work, never `run`."

**F14 · false · effect › layers-are-statics-of-their-service ("each `Layer` sits and is named").**
`Layer.effect(SecureCookie, CurrentStage.pick(secureCookieByKind))` inside a provide list
(`api.app.ts:32`) is "one for a service declared elsewhere", so a named constant;
`Layer.provide(Layer.succeed(ChatContextTokensLimit, chatContextTokensLimit))`
(`chat.test-layer.ts:102`) the same.
Fix, an Applicability bullet: "A `Layer` built at the one place that provides it and read nowhere
else (a reference's value for one host, a test's setting) is written there, unnamed."

**F15 · false · effect › layers-are-statics-of-their-service (a host's variant).** `ApiAppLambda`
is a constant in the stack's code (`api.app.ts:27-34`); the rule says "`layer<Host>` for a host's
variant", a static of `ApiApp`. The variant provides the stack's resources and bindings
(`Database`, `SQSQueue`, `Http.Platform`), which the app's class may not import (planned `C1`:
`runtime/` above `apps/`; `P7` names the `<App>AppLambda` constant).
Fix, an Applicability bullet: "A host's variant built over what the process's class may not import
(the deployment stack's resources and bindings, which sit above it) is a constant
`<Process><Host>` beside the code that declares the host (`ShopAppLambda`), built on the class's
`layer`."

**F16 · false · effect › log-recover-annotate-apart.** `api.app.ts:52-54` ends
`HttpEffect.toHandled(…)` with a bare `Effect.ignoreCause`; its doc (`:43-44`) says the failure's
response was sent and `HttpMiddleware.logger` inside the handler logged it. The rule allows bare
only "where a loop repeats the step that failed" and adds "A failure the code that passed it on
already logged still gets the outcome's line".
Fix, an Applicability bullet: "Where the outcome itself, not only the failure, was answered and
logged on the way (an error response a request logger wrote with its status), the failure ends
bare: a second line would log one outcome twice."

**F25 · false (drift) · effect › effect-function-form.** `runAsRequestRoot` (`api.app.ts:46-56`),
a function used by name (`.pipe(runAsRequestRoot)`, `:83`), is an arrow whose body is `Effect.gen`:
"it never only wraps and returns `Effect.gen`". It joins round 1's four such arrows (F-14 there).
Fix: no text change; a Later line (`Effect.fnUntraced(function* <E, R>(handler) …)`).

**F27 · false (drift, minor) · effect › provide-from-the-nearest-dependency.**
`layerApiClient().pipe(Layer.provideMerge(layerApiServerTest(…)))` (`identity.handler.test.ts:59-61`)
in a case that reads only `ApiClient`; `provideMerge` is "only where the consumer also reads what
it provides". The shared `layerApiTest` has the same form (`api.test-layer.ts:70-71`), which its
last case needs (`HttpClient`, `identity.handler.test.ts:105`).
Fix: no text change; a Later line (`Layer.provide`), or the owner keeps the mirror.

### Principles: failures, structure, comments

**F17 · false · principles-roles-naming › error-channel-holds-what-callers-settle.**
`apps/web/app/main.ts:10-11` throws when the server-rendered page lacks its mount points, at the
module's top level before any effect runs: "A failure is never a `throw`". Sweep #73
(`real: false`): "a guard that aborts at module top level, before any Effect runs".
Fix, an Applicability bullet: "Code that runs before any effect runs (an entry file checking what
its host gave it) ends the program by the platform's own throw, a defect by kind."

**F19 · two-way · principles-structure › step-used-once-stays-in-its-flow.** `s3.client.ts:35-143`
keeps helpers used once (`buildInlineDisposition` `:72`, `buildInlineFileName` `:64`, `countBytes`
`:120`, `hasBytes` `:125`, `hasKeptKeys` `:297`) as statics of the unexported groups
`ObjectMetadata`, `ObjectUpload`, `ObjectDelete`; the rule's parenthesis lists "a function, or a
constant that holds the step as a value". Sweep #75 (`real: false`): "a group becomes a private
class, a lone helper stays a const".
Fix, the parenthesis: "(a function, a constant that holds the step as a value, or a static of an
unexported group that gathers the file's helpers of one meaning)".

**F20 · lost requirement · principles-structure › module-publishes-a-small-surface.**
`chat.test-layer.ts:27-31` re-exports `Transaction` of `packages/db`, and the module's test entry
re-exports the file (`__tests__/testing/index.ts:2`): "a name is exported by one entry". The
reason is a project fact no planned line carries: Biome's override for
`application/*/*/__tests__/services/**` admits no `@app-template/packages/db`
(`.misc/lint/biome.base.json:374-399`), so services' tests take it here
(`chat-aggregator.service.test.ts:24`, `chat-replier.service.test.ts:45`).
Fix: `application/CLAUDE.md`, A11 extended: "A service's test takes `Transaction` from its module's
test layer, which re-exports it, as the services' tests' import check admits no
`@app-template/packages/db`." And the rule's Applicability: "A name two entries export stays only
where the project's instructions for the re-exporting folder name it and why."

**F26 · false (drift) · principles-structure › plumbing-sits-on-the-step-it-serves.**
`HttpMiddleware.logger(routes).pipe(runAsRequestRoot)` (`api.app.ts:83`) wraps the step in a
logging call; `HttpMiddleware.logger` takes one app (`repos/effect/packages/effect/src/http/HttpMiddleware.ts:220-222`),
so `routes.pipe(HttpMiddleware.logger, runAsRequestRoot)` is the same.
Fix: no text change; a Later line.

**F10 · term undefined · principles-structure › comment-says-why ("works around a defect or
limit of a tool").** `chat.queues.ts:7-12` sets the visibility to "the longest a Lambda may run
here (Alchemy beta.88 caps one at 900 s; AWS allows 1,800 s)" with no marker; `s3.client.ts:107-112`
explains a filter by a library behaviour ("the transducer emits an empty group …"). Both are code
shaped by a tool; whether either is "a workaround" the rule leaves open.
Fix, an Applicability bullet: "A workaround is code written otherwise than it would be if the tool
behaved as its documentation, the platform under it or a fix upstream says (a defect, a cap below
the platform's own); code fitted to a limit or a behaviour the tool documents as intended is none,
and its comment names the limit or the behaviour." Under it the queue's value reads as a
workaround (a Later line adds the marker); the S3 filter turns on whether the empty group is a
defect (not checked).

**F11 · two-way · principles-structure › comment-says-why ("doc" against "comment").**
`chat-context-builder.service.ts:50`, a `//` line above an inner declaration in `make`'s body,
says what it returns: "a comment in a body says why, never what" flags it; "A declaration,
exported or not, … may carry a doc … that says what its name and types do not" admits it. "Doc"
is never defined by place or delimiter (same form at `s3.client.ts:225`).
Fix, in the Subject: "A doc is the comment directly above a declaration, at a file's top or in a
body; any other comment in a body is a body comment." (The delimiter, `//` against `/** */`, stays
sweep #83's open alignment.)

**F12 · two-way · principles-structure › comment-says-why (an entry's program).**
`workers.main.ts:10-17` narrates the program ("logged, then every queue … polled at once, each by
`WorkersApp.pollProcess`, over `layerProcess` …"), on an expression, not a declaration: "never
restates the code … never marks steps" against "what several declarations do together … is no
restatement". Same form at `apps/api/api.main.ts:9-13`.
Fix, an Applicability bullet: "The doc on the program an entry file runs is the process's doc: it
may say what the process runs, over what, and where its settings come from, in the order it
starts them; it restates no one call's arguments."

### Tests

**F18 · false · tests › effect-test-comparators (and assertion-sees-what-it-claims).** A database's
refusal is asserted by the library's guard, the kind's discriminant and the constraint's name:
`user.repository.e2e.ts:86-87,115-117,129-131`, `run.entity.e2e.ts:114-115,150-151,164-165,176-177,192-193,204-205,222-223`;
26 lines repo-wide (`git grep -n "reason._tag\|catchDefect" -- '*.e2e.ts' '*.test.ts'`), no sweep
entry. The rules: "Never … the error's `_tag` string", "a failure is compared whole, never by its
message, its tag or its class alone". A driver's refusal carries the driver's cause and cannot be
built whole.
Fix, effect-test-comparators' Applicability: "A failure of a library the case cannot build whole
(a database's refusal with its driver's cause) is checked by the library's own guard for its
class, the discriminant the library gives its kinds (`reason._tag`) and, where the requirement
names one, the constraint's name in its text; the ban on `_tag` binds the codebase's own errors."
The same case, by kind, in assertion-sees-what-it-claims' list.

**F21 · two-way · tests › effect-double-is-a-layer ("a recorder that keeps its calls in a `Ref`").**
`chat-aggregator.service.test.ts:129-135,163-168` push counts taken at a transaction's open and
close into a mutable array, inside the effect `Transaction.layerTestAround(count)` runs. Is a
snapshot a double's hook takes a recorder? Sweep #10 says no ("collect snapshots counted inside an
effect, a related but different job").
Fix, double-is-the-plainest-for-its-job's definition: "a recorder keeps each call's arguments a
boundary was handed; a value a case reads off a double's hook at a moment of the flow (a count at
a transaction's open) is the case's own observation, and no recorder."

**F22 · two-way · tests › assertion-sees-what-it-claims.** The expected list
`[{ … }, // at the transaction's open  { … }, // at its close]` (`chat-aggregator.service.test.ts:141-144`):
a list in the order the hook wrote it ("keeps the order its recorder writes", passes) whose
positions only comments name ("never an order only a comment … explains", fails).
Fix (keeps the code): "A list of entries a recorder or a hook wrote, in the order written, is no
tuple; a comment may name the moment of each entry." Alternative: entries name their moment
(`{ at: 'open', … }`), and these lines become a Later line. Pending-owner item 3 is the same pick.

**F24 · false (drift) · tests › rule-tested-once-at-its-lowest-unit.** `retry`'s table
(`chat-aggregator.service.test.ts:81-92`) refuses a Run in work and a done Run, the edges of
`RunPolicy.ensureRetryable`, which `run-policy.test.ts:33-44` tests; "A test of an outer unit …
adds no case for the lower rule's edges". One row shows the service's own part, "before any write".
Fix: no text change; a Later line (one row).

### Data

**F23 · false (drift) · data-and-deploy › invariant-held-by-the-database.** `chats.user_id`
references `users` with no delete action (`chat.table.ts:24-26`); a chat is neither summed by a
total nor work in flight, so by the rule's kinds it "dies with its parent" (`ON DELETE CASCADE`), as
the credential does (`user.table.ts:29`). No flow deletes a user, so nothing shows the difference.
Fix: no text change; a Later line. Alternative, if the owner keeps it: "until a flow deletes the
parent, its children's keys may declare no delete action".

**F28 · false · data-and-deploy › repository-question-is-a-where.** `selectMany: () => …` reads
every price (`llm-price.repository.ts:23-24,50-53`): "a read … takes a where …, one of its record
keys required, or, for a read over every user's records, the bound that narrows it". The table
holds no user's records, one row per language model, read whole by the refresh
(`llm-price-refresher.service.ts:38`, `prices.list()`, the verb the naming rule admits for "every
record").
Fix, an Applicability bullet: "A table that holds no user's records and whose one reader needs it
whole (a price list refreshed as a whole) may be read whole by a select many with no where; its
record owner's read is `list`."

## 3. True findings (not failures)

- `ChatContextBuilder.summarise` declares `ChatAssistantError`, the kernel client's `LlmError`
  (`chat-context-builder.service.ts:15,40`): port-speaks-the-domain; the roadmap records the same
  crossing for the replier and the title generator (`docs/knowledge/roadmap.md:1102-1104`).
- `S3Bucket` in `s3.client.ts:154`, against `<System>Client`: sweep #78.
- `runMoves`, `withNewest`, `generating` copied in `chat-aggregator.service.test.ts:31,33,44`:
  test-support-lives-with-its-users; sweep #14.
- `assert.deepStrictEqual(x, Option.none())` on rows (`user.repository.e2e.ts:52-53,68`):
  effect-test-comparators; sweep #35.
- `type RunRow = RunColumns` (`run.entity.e2e.ts:32`): one-concept-one-form; sweep #48.
- `{ _tag: 'IdentityUnknownError' }` as a raw body (`identity.handler.test.ts:111`): sweep #56.

## 4. Verified inconsistencies in these units that no rule catches

`select().limit(1)` beside `findFirst` for a select-one (`llm-price.repository.ts:46` against
`user.repository.ts:34`; sweep #26, #41); repository parameters annotated in one file and
inferred elsewhere (`user.repository.ts:26,30,34`; #27, #42); a split type/value import
(`llm-price-policy.ts:3-4`; #49); a `//` run between a doc and its class (`api.app.ts:64`; #83);
numeric separators (`chat.test-layer.ts:74`; #17); a table's e2e named `.entity.e2e.ts`
(`run.entity.e2e.ts`; #40, #105); the e2e layer's name `UserRepositoryDatabaseTest`
(`user.repository.e2e.ts:22`; #35, #101). Each needs a rule or a project line before the
alignment branch can cite one.

## 5. Conventions these units follow that no rule explains

- A read's where apart from a write's in an entity file (`LlmPriceEntitySelectWhere` beside
  `LlmPriceEntityWhere`, `llm-price.entity.ts:9-14`; `llm-usage.entity.ts:16`).
- A storage row's test builder with defaults and the case's overrides spread last
  (`run(id, fields = {})`, `run.entity.e2e.ts:34-53`); the fixture rule binds domain models only.
- A constraint's case names the constraint in its title and asserts its name in the refusal's text
  (`run.entity.e2e.ts:106-226`, `user.repository.e2e.ts:105-133`), F18 aside.
- An unexported group of statics for a file's private helpers of one meaning (`s3.client.ts:35-143`;
  sweep #75), F19.
- Shared delivery settings spread into each queue class (`chat.queues.ts:12,18,26`).
- A contract's path parameters as one object spread into nested routes (`chat.http.ts:24,75,80`).
- A CLI flag's description names its default (`deploy-app.command.ts:10,16`).
- A case's title states the outcome by its error's class ("is RunActiveError before any write",
  `chat-aggregator.service.test.ts:49,84`).
- An entry file logs where its settings come from before it starts (`workers.main.ts:19`).

## Evidence

- Units excluded: 77 paths from the three earlier lists, `grep -oE` over
  `replay-code.md:29-55`, `check-code-unseen-r1.md:30-60`, `check-code-unseen-r2.md:30-60`.
- Sweep lookups: a `python3 -I` script over `research/code-sweep.json` printing each entry whose
  claim or verdict names a unit's path or symbol (`scratchpad/r3tools/sweep.py`).
- `git grep -n "reason._tag\|catchDefect" -- '*.e2e.ts' '*.test.ts' | grep -v repos/ | wc -l` → 26.
- `git grep -n "references\|onDelete\|foreignKey" -- 'kernel/data/**/*.table.ts'` → chats → users
  without an action; credentials → users cascade; llm_usages → users without.
- `repos/effect/packages/effect/src/Array.ts:2641` (`containsWith`), `:3476` (`differenceWith`);
  `String.ts:267-270` (`replace` takes a string replacement only, so `s3.client.ts:37-40` stays
  native: no finding).
- Biome: `.misc/lint/biome.base.json:374-399` (services' tests), `:351-354` (services take only
  `Transaction` of `packages/db`).

## Unverified

- That `Arr.differenceWith(isSamePrice)` widens `LlmModel` to `string` (F8): read from its
  signature, not compiled.
- Whether Stream's transducer emitting an empty group is a defect (F10's S3 site).
- Whether the owner wants F23, F24 and F27 as Later lines or as accepted forms.
- The roadmap item names the replier and the title generator; reading ChatContextBuilder's
  `ChatAssistantError` as the same defect is mine.
