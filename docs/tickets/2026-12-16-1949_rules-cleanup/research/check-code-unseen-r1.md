# Round 1: the consolidated rule set on 25 units it was not fitted to

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`
(`docs/rules-cleanup`), read-only. Rule set read whole: `consolidated/{always,principles-structure,
principles-roles-naming,effect,typescript,tests,data-and-deploy}.md`. Each unit was read whole with
`cat -n` and reviewed with those seven files alone. A finding is T when `code-sweep.json` marks the
spot `real: true` or `docs/knowledge/roadmap.md:1099-1104` records it; any other finding on accepted
code is false (F); a clause two reviewers can apply differently is two-way (S).

## Answer

**The set does not pass yet.** Only 1 of the 25 units draws no false or two-way finding
(`apps/api/usage/usage.handler.ts`). The other 24 draw 29 distinct failures: 1 pull between two
rules, 8 false findings, 19 two-way readings and 1 reason lost to a planned `CLAUDE.md` line.
About a third of them come from six clauses that hit many files at once. Five findings are true
(T). Each failure below has a text change that removes it without naming a site.

Two failures are drift rather than wording: the code breaks a plain clause, the sweep missed it,
and the honest fix is a `Later` line, not a rule change. They are
F-21b (`.includes`, 3 test sites) and the rest of F-14 (four arrows that wrap `Effect.gen`).
F-21a (`discard: true`) is the one the owner decides: accepted code ignores the clause 19 times to 5.

Without the clauses read literally (F-8 "one-line", F-22 "in that order"), U5 would also be clean,
which makes 2.

**Slot note.** No status-move group exists outside `run-move.ts`, which round 0 already replayed
(`git grep "class [A-Z]\w*Move\b"` finds only `RunMove`). The slot went to its test,
`run-move.test.ts`, as the pure-test unit. That gives 25 units, where the brief's list adds up to 26.

## 1. The units

| # | Unit (kind) | Findings | Clean |
|---|---|---|---|
| U1 | `application/core/chat/services/message/message-store.service.ts` (store) | F-1 `:43-50`; F-2 `:43-55`; F-29 `:16` | no |
| U2 | `application/supporting/usage/services/llm-usage/llm-usage-store.service.ts` (store) | F-4 `:12-21`; F-2 `:47-56` | no |
| U3 | `application/supporting/usage/services/facade/user-llm-usage-limiter.service.ts` (Limiter) | F-5 `:8,23`; F-8 `:14-17` (literal reading) | no |
| U4 | `application/core/chat/services/facade/chat-title-generator.service.ts` (Generator) | **T** `LlmError` in `title`'s type `:17,31` (roadmap.md:1102-1104); F-6 `:42`; F-8 `:23-28`; F-7 `:6` once A1 lands | no |
| U5 | `application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts` (policy) | F-8 `:14-17,33-36` (literal reading only) | no |
| U6 | `apps/api/usage/usage.handler.ts` (HTTP handler) | none | **yes** |
| U7 | `apps/api/identity/identity.handler.ts` (HTTP handler) | F-10 `:7`; F-9 `:39-41` | no |
| U8 | `apps/queues/chat/chat-initialized.handler.ts` (queue handler) | **T** catches the kernel's `LlmError` by tag `:24` (the same roadmap item); F-11 `:11` | no |
| U9 | `application/core/chat/domain/chat/chat.model.ts` (model with an error) | F-10 `:10`; F-8 `:41-44` | no |
| U10 | `application/supporting/usage/domain/llm-usage-limit/llm-usage-limit.model.ts` (model with an error) | F-12 `:15-23` | no |
| U11 | `application/core/chat/data/message.repository.ts` (repository) | F-13 `:60`; F-2 `:37-56` | no |
| U12 | `kernel/data/file/file.repository.ts` (object-store repository) | **T** `throw` in a builder `:23` (sweep #45); F-13 `:108`; F-14 `:63`; F-10 `:14`; F-6 `:66,72,85`; F-30 `:98-103` | no |
| U13 | `application/core/chat/data/message.entity.ts` (entity) | F-15 `:33`; F-8 `:7-10` | no |
| U14 | `apps/workers/workers.layer.ts` (process layer) | F-14 `:62-66` (drift); F-8 `:21-27,48-51,56-61` | no |
| U15 | `apps/api/identity/identity-middleware.layer.ts` (middleware layer) | F-16 `:11-12` | no |
| U16 | `kernel/data/llm/llm-usage.table.ts` (schema file) | F-31 `:66-69` | no |
| U17 | `application/supporting/usage/adapters/llm-price-page.client.ts` (client) | F-10 `:28,92`; F-13 `:142`; F-14 `:77-88`; F-1 `:132-137`; F-2 `:132-137`; F-17 `:36,58,65,77,100` | no |
| U18 | `application/core/chat/__tests__/domain/run/run-move.test.ts` (pure test of the move group) | F-19 `:55-61`; F-20 `:96`; F-22 `:90-97`; F-21b `:34` | no |
| U19 | `application/supporting/usage/__tests__/services/facade/user-llm-usage-limiter.service.test.ts` (service over doubles) | F-22 `:49-105` | no |
| U20 | `application/core/chat/__e2e__/data/message.repository.e2e.ts` (repository on a real database) | F-23 `:108,130,148,165,203`; F-22 `:108,144-149`; F-20 `:149`; F-21a `:99,123,199`; F-14 `:67-88` (drift) | no |
| U21 | `apps/api/__tests__/usage/usage.handler.test.ts` (HTTP handler test) | **T** `{ _tag }` raw body `:90` (sweep #56); F-24 `:66`; F-25 `:44-54`; F-22 `:59-80` | no |
| U22 | `apps/web/__tests__/health-panel.test.ts` (web component test) | F-22 `:36-49` | no |
| U23 | `apps/web/features/health/health-panel.ts` (web component) | **T** the checking state built twice `:43` / `web-page.ts:23` (sweep #67); F-26 `:13`; F-15 `:20-28` | no |
| U24 | `runtime/templates/sqs-queue.template.ts` (runtime resource template) | F-26 `:19` | no |
| U25 | `scripts/llm-price/refresh-llm-price.command.ts` (script command) | F-28 `:13-35`; F-21a `:32-33`; F-17 `:10` | no |

## 2. The failures, most damaging first, each with its fix

**F-10 · pull · principles-structure `setting-read-by-who-knows-it` against typescript `operations-grouped-by-meaning`.**
The setting rule's Subject is "a value code reads that is not its argument (a limit, a timeout, an
address …)". For a value the code knows, it requires "an argument, or a per-call value with its
default". The TypeScript rule instead makes such a value a `static readonly` of the class that reads
it (`OrderPolicy.maxLines`). Accepted code holds fixed values as constants or statics:
`cookieMaxAge` (identity.handler.ts:7), `urlLifetime` (file.repository.ts:14), `LlmPricePage.url`
(llm-price-page.client.ts:92), `maxTitleLength` (chat.model.ts:10), and `MessageText.openingLength`
in the sweep's #3. Under the setting rule every one of them is a finding.
Fix, the Subject: "a setting: a value a unit reads that is not its argument and that someone other
than the unit's own code decides (the codebase's owner per stage, the deployment stack or host, the
operator), or that the code picks for a unit it reuses with other values (a client's model name). A
fixed value of the unit's own rule (a policy's limit, the address of the one page a client parses)
is code, placed as any fixed value is." The first bullet becomes: "the code, for a unit reused with
other values: an argument, or a per-call value with its default".

**F-13 · false · effect `layers-are-statics-of-their-service`.** "A service that reads no other has
`layer = Layer.effect(this, this.make)` alone". Every repository reads `DatabaseClient` or
`S3Bucket`, and the price-page client reads `HttpClient`. Their only construction is `layer`, and
it has to be, because a client stays open (`unit-closes-over-its-own-dependencies`). Read literally,
the rule asks them for a `layerNoDeps` with a `layer` "closed over it", which closes over nothing.
Sites: message.repository.ts:60, file.repository.ts:108, llm-price-page.client.ts:142, and by
`git grep` all six `*.repository.ts` and `database.client.ts:37`.
Fix: "a service whose every dependency stays open in every construction (a client, a platform
service, a per-stage setting, an implementation the process picks), or that reads none, has
`layer = Layer.effect(this, this.make)` alone, never a `layerNoDeps` equal to it".

**F-14 · false · effect `effect-function-form`.** Its Subject is "a function that returns an effect
and is called by its name", and every such function is `Effect.fn` or `Effect.fnUntraced`. Accepted
code holds plain arrows whose body is one expression over the call they hand on:
`signUrl` (file.repository.ts:63), `readPrice` (llm-price-page.client.ts:77),
`getMessagesInContext` (chat-context-builder.service.ts:51), `hide` (queue-poll.ts:113),
`deleteBatch` (s3.client.ts:289) and `run` (message-queue.ts:144). The template `SQSQueue`
(sqs-queue.template.ts:19) returns a class that runs as an effect when yielded.
Fix, an Applicability bullet: "A function whose body is one expression over the call it hands on
(`(id) => bucket.url(key(id), lifetime)`), declared inside a construction or at the top of a file
and of no kind the Requirement traces, may stay a plain arrow: it adds no step a trace would show. A
factory that returns a class, even one that runs as an effect when yielded, is no such function."
Four arrows only wrap `Effect.gen` and stay findings under the fixed text, so the rule is right
about them: `pollProcess` (workers.layer.ts:62), `buildContext` (queues.ts:91), `insertOwnedChats`
(message.repository.e2e.ts:67) and `runAdmin` (postgres.test-layer.ts:20). They are not in the
sweep, so they need a `Later` line. `readPrice`, whose callback holds logic, is a judgement call.

**F-22 · two-way · tests `case-reads-whole`.** The rule reads "whose body alone shows what it sets,
the one call it makes and what it checks, in that order and kept apart". Every Effect test of the 25
units provides its doubles as `.pipe(Effect.provide(…))` after the body: limiter test `:54,62-69`,
health-panel test `:43-49`, usage handler test `:67-80`. One reader puts that setup outside "the
body", another puts it after "what it checks". Either way a strict reviewer flags all five tests.
157 assertions also take the call inline (`git grep` below; message.repository.e2e.ts:108), and two
cases make several calls for one requirement (message.repository.e2e.ts:144-146,
run-move.test.ts:92-93).
Fix: "each case is a named test that shows in its own text what it sets (in its body, or as the
layers provided to its effect), the call under test and what it checks; a call written inside an
assertion counts as made before it, and a read the check needs (a response's body, a recorder's
calls) is no call under test." Whether a case may make two calls for one requirement is the owner's
call. If not, the two sites go to `Later`.

**F-23 · false · tests `effect-test-comparators`, rows.** The rule reads "a model or plain data:
`assert.deepStrictEqual`". Every repository e2e test compares rows encoded through their schema
(`assertSchemaEquals(Messages, …)`, `Schema.Option(Entity)`): message.repository.e2e.ts:108,130,148,165,203.
By `uniq -c` at least 21 calls compare rows, against about 13 that compare errors. Sweep #35 marks
how an optional row is compared, but both of its forms encode.
Fix, a bullet: "a row a storage read returns: the actual and the expected encoded through the read's
shape (`Schema.Array(Entity)`, `Schema.Option(Entity)`), compared as an error of a Schema class is".

**F-1 · two-way · effect `effect-function-form` (further arguments), with the plumbing definition in
principles-structure.** "What serves its whole result is passed as `Effect.fn`'s further arguments"
meets the plumbing rule's "a call whose result later steps read is a step, not plumbing". The store's
`getOne` turns an absence into `MessageNotFoundError` in a further argument
(message-store.service.ts:46-49), which is not plumbing by that rule's list. The price client reads
the response body and decodes it in further arguments (llm-price-page.client.ts:132-137).
Fix in effect-function-form: "What serves its whole result, and steps that each take only the
result before them and the function's arguments (a decode, an absence's not-found failure, a
response's body read and parsed), are `Effect.fn`'s further arguments; a step that reads two
earlier results is in the body."

**F-6 · two-way · principles-structure `flow-reads-in-run-order`.** The rule says "no call takes
another call's result as its subject", and "the call's subject … never is" computed in the argument.
For a call of one argument, that argument is its subject. Accepted code computes pure values there:
`assistant.proposeTitle(MessageText.buildOpening(first.text))` (chat-title-generator.service.ts:42)
and `bucket.head(FileObject.buildKey(id))` (file.repository.ts:66,72,85).
Fix, an Applicability bullet: "A pure function's value may be computed inside the argument it fills,
the subject included (`bucket.head(ObjectKey.build(id))`); only a step, a call that does work or can
fail, is never nested as another call's subject."

**F-8 · two-way · principles-structure `comment-says-why`.** "An exported declaration may carry a
one-line doc … that says what its name and types do not". "One-line" reads as one physical line or
as one sentence. Most docs in the units are one sentence over two to four lines: policy `:14-17`,
limiter `:14-17`, title generator `:23-28`, `Chat` `:41-44`, `MessageEntity` `:7-10`, `WorkersApp`
`:21-27`.
Fix: "An exported declaration may carry a doc in the domain's words that says what its name and
types do not (a boundary, an order, when each declared failure happens); a doc never restates the
name. Its length is not judged."

**F-21a · false · effect `effect-module-for-the-shape`.** The rule reads "`Effect.forEach`, with
`{ discard: true }` when nothing returns". Of 31 `yield* Effect.forEach(` calls, 5 pass
`discard: true`, and 24 are statements whose result is dropped. Sites: refresh-llm-price.command.ts:32-33,
message.repository.e2e.ts:99,123,199. The loss is an unused array, which is no concrete harm.
Two options: drop the clause (recommended, since accepted code ignores it 19 to 5), or keep it and
add a `Later` line for the 19 sites. The owner decides.

**F-31 · false · data-and-deploy `invariant-held-by-the-database`.** The rule reads "a checked value:
a `check` no stricter than the model's own check of it". `llm_usages_cost_estimated_check`
(`costEstimated = (outcome = 'timeout')`, llm-usage.table.ts:66-69) is stricter than the model,
whose `costEstimated` is a bare `Schema.Boolean` (llm-usage.model.ts:46). The model cannot hold it
either: `invariant-lives-in-the-schema` covers "a constraint on one value", and only the pricing rule
writes the pair.
Fix: "… no stricter than the model's own check of it; a check relating columns of one row that one
rule of the code derives together (a flag that follows from another column) backs that rule and
needs no model check".

**F-4 · false · principles-roles-naming `argument-shapes-derive-from-the-model`.** "Its key is
required." The question "every user's usage from a time" has no key: `LlmUsageWhere`'s second
member makes `userId` optional and the time's lower bound required (llm-usage-store.service.ts:17-20).
The same holds one layer down (llm-usage.entity.ts:16-19, against data-and-deploy
`repository-question-is-a-where`: "one of its keys required").
Fix in both rules: "its key required, or, for a question over every owner's records, the bound that
narrows it (a lower time), so no where matches every record".

**F-19 · false · tests `effect-test-comparators`, `Data.TaggedError`.** The rule reads
"`assert.instanceOf`, then `assert.strictEqual` on each field". The move test compares the fields
picked together, `deepStrictEqual(Struct.pick(defect, ['id','from','to']), {…})`
(run-move.test.ts:55-61). That is also every field, as plain data.
Fix: "… then its fields compared as plain data: each by `strictEqual`, or picked together by
`deepStrictEqual`".

**F-2 · two-way · effect `effect-generator-form`.** "Effect code … that reads a service" is a
generator. One reader takes "reads" as taking a service from the context (`yield* Tag`), another as
calling its method. Under the second reading, every one-line store and repository method and the
client's `read` must become a generator: message-store.service.ts:43-55,
llm-usage-store.service.ts:47-56, message.repository.ts:37-56, llm-price-page.client.ts:132-137.
Fix: "… or that takes a service from the context (`yield* Orders`)", plus in Applicability: "calling
a method of a service its construction already took is no such read".

**F-17 · two-way · principles-roles-naming `verb-marks-the-kind-of-work`.** The rule does not say
whether its list is closed. Accepted names outside it include `LlmPricePage.decode` (:100), the pure
parsers `readModelRows`, `readModelId`, `readNanousd` (:36,58,65), `describePrice`
(refresh-llm-price.command.ts:10), `signUrl` and `headFile`, beside `Where.encode` and
`RowCodec.decodeOne`.
Fix, the Requirement: "a function of a kind this list names takes its verb; a function of another
kind (a codec's `encode`/`decode`, a parse, a domain act) takes the verb of its act, never a verb
the list fixes for another kind (a pure function is never `get…`)".

**F-7 · lost requirement · principles-structure `dependencies-point-one-way`, through the planned
`application/CLAUDE.md` line A1** (allocation.md:509-510). A1 declares "Inside: `domain/` ←
`services/` ← `queues/`, `adapters/`". Read the way its own first arrow reads (services import
domain), `adapters/` sits above `services/`. The code's edge is the reverse: role services import
`#chat/adapters/…` and `#chat/queues/…` (chat-title-generator.service.ts:6, chat-replier:6,
chat-context-builder:6, chat-messager:21,26), while adapters and queues import only the domain.
Today a per-file Biome override admits this edge, and the plan files that override as "needed by no
rule" (allocation §3.3). With A1 as drafted, the rule flags accepted code.
Fix in A1: "Inside: `domain/` ← `adapters/`, `queues/` ← `services/`; only the role service a
process provides an adapter or a queue for imports it, each by an override of its own file."

**F-11 · two-way · principles-roles-naming `name-and-body-say-one-thing`.** The rule reads "`handle`
… fail, unless the project's instructions define the word for a role (a handler's `handle`)". No
planned `CLAUDE.md` line defines it. The parenthesis reads as a licence or as an example, and
`ChatInitializedHandler.handle` (:11) hangs on which.
Fix: "… fail as the name of what a unit does; the one method a framework or a role's contract calls
a unit by keeps that word (a message handler's `handle`)". Alternatively, an `apps/CLAUDE.md` line:
"a queue message's handler is the static `handle` of `<Message>Handler` or `<Work>Handler`".

**F-12 · two-way · effect `error-carries-what-its-readers-read`.** The rule reads "the key of the
operation that failed", with the Applicability "an error with no key names what failed". That reads
as an operation with no key, or as an error class declared without one. `LlmUsageLimitReachedError
{ renewsAt }` (:15-23) refuses one user's ask and carries no `userId`, while
`RunLimitReachedError { userId }` (run-limit.model.ts:10-13) carries it. The owner picks:
(a) "an operation that acts on no one record or resource (a budget over every user) has no key; its
error names what failed", which makes `LlmUsageLimitReachedError` a `Later` line and agrees with
`RunLimitReachedError`; or (b) "a refusal sent to the caller who holds the key, under a flow whose
log annotations carry it, may leave the key out". Recommendation: (a).

**F-15 · two-way · principles-structure `variation-by-a-closed-key-is-a-total-table`.** The rule
asks for "`as const satisfies Record<Stage, Row>`, built from the list that defines the keys". It is
unclear whether that form is required and what "built from the list" means. Sites:
`{ user: newestRun, assistant: replyOf }[message.author]` (message.entity.ts:33), and
`clientFailureTexts`, keyed by a library's union, which no list builds (health-panel.ts:20-28).
Fix: "a table keyed by the closed set's literal union and checked total by the type checker:
`as const satisfies Record<Key, Row>`, or an object literal indexed at once by a value of the union
(`{ user: a, assistant: b }[author]`); never a map built from entries whose keys widen to a string".

**F-20 · two-way · tests `assertion-sees-what-it-claims`.** The rule reads "never a bare tuple a
comment explains". It is unclear whether `[started.status, done.status]` against
`['generating', 'done']` is such a tuple: run-move.test.ts:96, message.repository.e2e.ts:149.
Fix: "the expected value names its parts where the actual side does not: never a bare tuple whose
positions nothing in the assertion names; a tuple whose actual side lists named values in the same
assertion is named there".

**F-24 · two-way · tests `rule-tested-once-at-its-lowest-unit`.** For a request handler the rule
lists "the status, the headers, the shape on the wire, and, where it reads a record before its one
call, that read and what it passes on". The usage handler test asserts the user it handed the
calculator (`userIds` = `[owner]`, :66) with no read before the call. It is unclear whether that is
outside the list.
Fix: "… the shape on the wire, what it hands its one call from the transport (the identity's user, a
decoded input), and any read it makes before that call".

**F-25 · two-way · tests `fixture-is-a-default-and-its-variants`.** The rule reads "not a constructor
call that restates every field". Two `new UserLlmUsage({ period, totals, spentNanousd, limit })`
calls pass the unchanged fields by shared constants (usage.handler.test.ts:44-54). They restate
nothing by value, yet they do not spread a default.
Fix: "a case's variant states by value only the fields the case is about; the others come from one
definition, the default spread or a constant the file's cases share".

**F-26 · two-way · principles-roles-naming `name-carries-its-role`.** A type or class is
`<Name><Role>`, and "a resource a deployment stack declares is named for its role". Two names hang
on readings. `GetHealth`, a query-service class of one endpoint (health-panel.ts:13), carries no role
noun; it is unclear whether it is "a library's dependency-injection construction". The template
`SQSQueue` (sqs-queue.template.ts:19) is named for its technology; it is unclear whether a template
is "a resource a deployment stack declares".
Fix, Applicability bullets: "a factory of one kind of resource that knows no instance (a template) is
named for the kind it makes (`SQSQueue`); its instances are named for their role" and "a class a
framework declares for one operation of a contract (one endpoint's query) is named for that operation
(`GetHealth`)".

**F-28 · two-way · principles-roles-naming `transport-stays-in-the-handler`.** "The handler holds all
of the transport and nothing else." A command-line subcommand assembles its own layers inside its
handler (refresh-llm-price.command.ts:21-30), with a comment saying why. That reads as either "more
than transport" or "its own composition root".
Fix, an Applicability bullet: "A command-line subcommand that runs as its own process is also its
composition root: it may assemble the layers its one call needs."

**F-5 · two-way · principles-structure `files-sit-with-what-changes-with-them` and
`setting-read-by-who-knows-it`.** "A service and its setting sit together", "declared beside the unit
that reads it". `UserLlmUsageLimit` has two readers. It sits beside the calculator, and the limiter
reads it from there (limiter `:8,23`).
Fix in both: "a setting several units read sits beside the lowest of them, the one the others are
built over".

**F-16 · two-way · effect `effect-function-form`.** A middleware's operation is a service's method
(traced), unless it counts as "an implementation handed to a builder". The cookie middleware is a
plain lambda that provides `Identity` to the effect it wraps (identity-middleware.layer.ts:11-12),
and so is `SchemaErrorsLayer`'s transform (request-middleware.layer.ts:31).
Fix, an Applicability bullet: "A middleware's operation, which hands on the effect it wraps with a
value provided, adds no span: the wrapped handler's span shows the call."

**F-9 · two-way · principles-roles-naming `transport-stays-in-the-handler`.** "It makes one call into
the application." `IdentityHandler.get` makes none; it returns the middleware's `Identity`
(:39-41). It is unclear whether that breaks "one". Fix: "It makes at most one call into the
application".

**F-29 · two-way · principles-roles-naming `argument-shapes-derive-from-the-model`.** "`<Model><Method>Where`
(`OrderCountWhere`)": for `getMany`, the name could be `MessageGetManyWhere` or the code's
`MessageManyWhere` (message-store.service.ts:16). Fix: "`<Model><Method>Where`, `<Method>` the word
that tells the method apart (`OrderCountWhere` for `count`, `OrderManyWhere` for `getMany`)".

**F-30 · two-way · effect `callback-is-a-lambda`.** The rule reads "A combinator named as a whole step
of a pipe is the pipe's own call". It is unclear whether the codebase's own function counts:
`pipe(id, Arr.ensure, Arr.map(…), bucket.deleteMany)` (file.repository.ts:98-103),
`pipe(Messages, buildBatchEntries, …)` (queue-poll.ts:117-119).
Fix: "A function named as a whole step of a pipe, the library's or the codebase's
(`pipe(prices, Num.sumAll)`, `pipe(keys, bucket.deleteMany)`), is the pipe's own call."

**F-21b · false (drift) · effect `effect-module-for-the-shape`.** `from.includes(status)`
(run-move.test.ts:34) where `Arr.contains` exists; 3 sites, all in tests, none in the sweep. The rule
is right. No text change: a `Later` line.

## 3. True findings (T)

- U4 and U8: `LlmError` crosses `ChatTitleGenerator` (chat-title-generator.service.ts:17,31), and
  the queue handler settles it by its tag (chat-initialized.handler.ts:24). Recorded at
  roadmap.md:1102-1104. Raised by `port-speaks-the-domain`.
- U12: `Option.getOrThrowWith(…, () => new Error(…))` (file.repository.ts:23), sweep #45. Raised by
  `error-channel-holds-what-callers-settle` ("never a `throw`").
- U21: `assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })` (:90),
  sweep #56. Raised by `assertion-sees-what-it-claims` and `effect-test-comparators`.
- U23: the checking state rendered twice (health-panel.ts:43, web-page.ts:23), sweep #67. Raised by
  `one-source-per-fact`.

## 4. What the units follow that no rule explains

1. An exported schema with a type of the same name (`export type ChatTitle = typeof ChatTitle.Type`):
   chat.model.ts:13-19,25-29; llm-usage-limit.model.ts:6-9; message.entity.ts:11-15;
   llm-usage.table.ts:77-78. This is round 0's item 6, still with no home.
2. A user-keyed method opens with `Effect.annotateCurrentSpan({ userId })` (limiter `:28`). Sweep #31
   marks it inconsistent, so no rule should state it until the owner picks a form.
3. The layer word `NoDeps` carried over to a UI component (`HealthPanelNoDeps`, health-panel.ts:33,64).
4. A repository's shared read options as an unexported constant (`read`, message.repository.ts:18-21).
5. Error text as a lower-case sentence naming the key (`no chat ${id} of the user`, chat.model.ts:37).
6. Test layout by kind: a repository e2e test is `describe('<Repository>')` with flat cases
   (message.repository.e2e.ts:90); a handler test is `describe('<group>')` with `it.effect.each`
   (usage.handler.test.ts:40); a move table is tested by top-level `it.effect.each`
   (run-move.test.ts:37,47). The planned `CLAUDE.md` line C8 ("`describe('<Unit>')` with a
   `describe('<method>')` each", allocation.md:494-496) would flag all three, so its wording needs
   these kinds.
7. A CLI subcommand loads its data layer by a dynamic `import()` in its handler, so other commands
   start without it (refresh-llm-price.command.ts:15-19).
8. A file-local test layer builder `<serviceCamel>Over(mock, …)` (limiter test `:32`). Sweeps #18,
   #19 and #97 mark it inconsistent.

## Evidence

- `git rev-parse --short HEAD` → `1d75635821`. Units read with `cat -n`. Rule texts quoted from the
  seven consolidated files.
- Excluded units: `research/replay-code.md:29-55`. Sweep: `python3 -I` over `code-sweep.json`,
  `inconsistencies[i]` zipped with `verified[i]`, filtered by these units' file names (49 entries,
  printed and read; no file kept).
- Status-move groups: `git grep -n -E "class [A-Z][A-Za-z]*Move\b|Move\." -- application scripts kernel packages`
  → only `run-move.ts`.
- F-13: `git grep -n -E "static readonly (layer|layerNoDeps)[A-Za-z]* =" -- 'application/**/data/*.ts' 'kernel/**/*.ts' 'packages/**/*.ts'`
  → every repository has `layer = Layer.effect(this, this.make)` alone.
- F-14: `git grep -n -E "const [a-z][A-Za-z]* = \(" …` and the multi-line arrow search → the six
  one-expression arrows and four arrows that wrap `Effect.gen` listed above.
- F-21a: `git grep -E "yield\* Effect\.forEach\("` → 31 calls; `-A8 … | grep -c "discard: true"` → 5;
  statements with the result unused → 24.
- F-21b: `git grep -E "\.includes\("` over own code → 3 lines, all tests.
- F-22: `git grep -E "assert[A-Za-z]*\.?[A-Za-z]*\([^)]*yield\* "` over tests → 157.
- F-23: `git grep -h -o "assertSchemaEquals\(\s*[A-Za-z.()]+" | uniq -c` → rows: `Messages` 4,
  `Schema.Array(LlmPriceColumns)` 4, `SelectedRun` 3, `SelectedUser`/`SelectedMessage`/`SelectedChat`/
  `Schema.Array(ChatEntity)` 2 each, `Schema.Array(RunColumns)`/`Schema.Array(LlmUsageColumns)` 1
  each (at least 21); errors 13 in the top 20.
- F-7: `git grep -n -E "from '#chat/(adapters|queues)/" -- 'application/core/chat/services/**'` → 5
  lines; `chat.events.ts` and `chat.queues.ts` import only the domain and `packages/aws/queue`.
- F-12: the error classes and their fields, `git grep -A3 "class \w+Error extends (Schema|Data).TaggedError"`.
- F-31: `llm-usage.model.ts:46` `costEstimated: Schema.Boolean`; `llm-usage.table.ts:66-69`.

## Unverified

- No agent was run. Each class above is my reading of the rule text against the code.
- F-15: that TypeScript refuses an inline literal indexed by a union key it lacks (TS7053 under
  `strict`). This comes from the language's rules and was not compiled, because the brief allows no
  probe file.
- F-23: why rows go through `assertSchemaEquals`. I infer that the encode drops keys the read adds.
  Not checked.
- F-7 depends on reading A1's arrows the way its own first arrow reads.
- Not read whole: `chat-assistant.llm.ts`, `llm-price-refresher.service.ts`, `web-page.ts`,
  `user-llm-usage-calculator.service.ts` (read to line 60).
