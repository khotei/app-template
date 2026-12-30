# Glossary

The words of App Template: its example domain, an anonymous chat with an assistant the way ChatGPT
or Claude works before signing in, and the words its code, docs and rules use for their own shape,
queues and tests. Each word means only what its entry says, in every folder and in a name, a
comment, a test's name, a log or a lint message alike. Where the code cannot avoid a library's or a
protocol's sense of a word, the entry's last sentence names that sense and the form that tells it
apart: a capital (Run), a qualifier (a queue message, a language model), code font (`queued`) or the
library's own name (`Effect.retry`). The `_Avoid_` lists name the banned synonyms, a parenthesis the
sense such a word keeps elsewhere. The verbs a name opens with and the file suffixes:
[name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role); the layers,
folders and imports: [architecture.md](architecture.md); why each boundary holds: the Purpose of
each rule in `.claude/rules/`.

## Chat

**User**:
An anonymous browser the api recognises by a secret it issued on first contact; the owner of chats.
Not an account: there is nothing to sign in to. Not the person who works on this repository,
whom the toolkit calls the owner, nor a database role (`username`). Its model and id are the
`user` module's; recognising it is `identity`'s.
_Avoid_: Visitor, account, anonymous user, device, session

**User secret**:
The credential the api issues to a user on first contact and recognises them by afterwards. Only
the user's browser holds it. Not a secret of the deployment (a CI secret, AWS's
`secretAccessKey`), which keeps its tool's name.
_Avoid_: Token, session id, api key, cookie (the cookie carries it; it is not the secret)

**Identity**:
Who a request's credential says its sender is, in two names. `IdentityClaims` is the value, a
schema of the identity module (`{ userId }`): what the credential claims, today a user's id, later
a token's claims; identity's `IdentityAuthenticator` answers it, `POST /identity` responds with it and
`GET /identity` reads it. `Identity` is the API contract's key under which `IdentityMiddleware`
provides the request's claims to the handlers (`yield* Identity`). Not the `User`, the user's whole
record, which extends the claims. The `identity` module recognises a user by their user secret:
its authenticator's `recognise` answers the claims of the user a known secret names, or of a new user
with a new secret; `authenticate` answers the claims or fails `IdentityUnknownError` on a secret
it does not know.
_Avoid_: Current user, principal, login, session, auth (the api's middleware is
`IdentityMiddleware`), `RequestIdentity` (reads as a request for an identity), payload (a record's
stored bytes, or a request's body)

**Chat**:
The ordered messages between one user and the assistant, with an optional title. While the chat
has an active Run, the user cannot ask it again. Once its context is compacted it holds where the
context starts and a summary of the messages before (`ChatCompacted`).
_Avoid_: Conversation, thread, dialogue, session (an agent's session in the toolkit)

**History**:
Every finished message of a chat, oldest first, as the database holds them and the chat's list
shows them.
_Avoid_: Context (below), log, transcript

**Context**:
What a chat's reply sends the language model: the chat's messages from a stored head, which a
compaction moves to a later message once the last prompt and its reply pass a share of the tokens
limit, opened by the summary the compaction wrote of the messages before it, each question a failed
or a cancelled Run left unanswered followed by a label of how it ended. Its rules are
`ChatContextPolicy` (whether a compaction is due), `ChatCompactionBuilder` (the compaction a reply
calls for: what is summarised and what remains) and `ChatMessagePromptBuilder` (what is sent);
`ChatContextReader` reads it once per reply, and `ChatCompactor` asks for the compaction's summary;
the model's context window is written whole. Not Effect's `Context` module (`Context.Service`),
which every service file imports.
_Avoid_: History (above), window (the model's), prompt

**Message**:
What the user or the assistant says once in a chat: finished text, and no status. A user's
message is stored when the user asks; an assistant's message is written by the Run that answers,
once it is completed, and the Run names it. Not a queue message (the event a use case sends), an
error's or a log line's `message`, nor a provider's message (`Prompt.MessageEncoded`, Anthropic's
Messages API), each written with its qualifier or its library's name.
_Avoid_: Prompt, completion, turn

**Ask**:
What the user does to a chat: their message stored with a queued Run, then its event sent
(`UserMessageCreated`), which the reply hears (`POST /chats/:chatId/messages`,
`AskMessageUseCase.ask`). It is refused while the chat's newest Run is active (`RunActiveError`). A
chat is created by its first ask, a *create* (`POST /chats`, `CreateChatUseCase.create`): the chat
stored with that message and its Run, refused only by the user's limits or a spent global budget,
and given no title, its `ChatInitialized` sent too. The same verb names a Run asking the assistant
for its reply and the assistant asking the language model (`LlmCall.ask`): one act, asking for an
answer. Never an event put on its queue, which is a send.
_Avoid_: Send (an event's, below), submit, post

**Admission**:
The chat's own rule that lets a user's message in: the chat has no active Run
(`ChatPolicy.ensureNoActiveRun`, refused with `RunActiveError`). Not the user's limits, which
an ask checks right after it (`RunLimiter`).
_Avoid_: Admission for a limit or a budget, permission

**Run**:
The work of answering one user message: its status, its failure and, once completed, its usage (the
model that answered, the tokens of the prompt and of the reply, and how many of the prompt's the
cache served and stored). An ask creates one, queued; the workers start it (`started`) and,
once it is completed, writes the assistant's message.
Capitalised in prose; in code `Run`, and `run` or `runs` for a value or the table. Not the verb
*run* (Effect's `run*`, `DbTransaction`'s `run`, a test that runs), which never takes a Run as its
object; *a run* as a noun only qualified (a test run, a dry run).
_Avoid_: Job, task, attempt

**Retry**:
A new Run of the message a failed Run answered, which the user asks for (`POST
/chats/:chatId/runs`, `RetryMessageUseCase.retry`), its event `MessageRetried`; only a chat's newest
Run, once failed, can be retried (`RunNotRetryableError`). Not a
call repeated after its failure (`Effect.retry`, a `Schedule`, a provider's `retryAfter`), which
is written with the call it repeats (*the model call's retries*) and never alone.
_Avoid_: Rerun, resend, regenerate

**Cancel**:
The user ends an answer they no longer wait for (`POST /chats/:chatId/runs/:runId/cancel`,
`CancelRunUseCase.cancel`): its Run is stored `cancelled`, the worker ends its call to the model
within about 2 s, and a reply that comes before that is dropped.
A Run that has ended is refused (`RunFinishedError`), and a cancelled one is not retried.
_Avoid_: Stop, abort, interrupt (Effect's, of a fiber)

**Pickup**:
The moment a worker takes the Run its event names to answer the user's message
(`RunMover.start`): a queued Run is started; one found already started is stored as
failed (`RunStartedError`). A Run that has ended is refused (`RunFinishedError`).
_Avoid_: Claim, receive (SQS's), start (a move to `started` alone)

**Reply**:
What the assistant answers to a user's message: the text a Run asks the assistant for and, once
the Run is completed, the assistant's message that holds it. Never the Run, which is the work.
_Avoid_: Response (an HTTP response keeps the word), completion

**Run status**:
Where a Run is, as `runs` stores it: `queued` (the chat has asked for it), `started` (the
assistant reads the chat and writes; the text appears whole when it is completed), `completed`,
`failed` (the assistant gave up or declined; the Run keeps the full text of what ended it, off the
wire) or `cancelled` (its user's Cancel). The last three are terminal: a Run in one of them is
finished (`FinishedRun`).
_Avoid_: Stage (a deployment's name, [aws.md](aws.md#the-resources)), state, in-progress, pending,
streaming, generating, done

**Active Run**:
A Run that is not yet terminal (`queued` or `started`). A chat has at most one. A reply reads the
Run its event names, in its chat and of its user, at its start, every 2 seconds while the model
answers, and again once the answer has come: one no longer active fails `RunFinishedError`, and one
gone with its chat `RunNotFoundError`.
_Avoid_: Pending run, current reply

**Chat state**:
What the chat's newest Run makes of it: `queued` while that Run is active,
`failed` after it failed, else `idle`. Read with the chat, never
stored. An ask is refused while its newest Run is active
(`RunActiveError`, naming that Run). A value is written in code font, or as a word before chat
(a failed chat).
_Avoid_: Busy as a state, chat status; a Run's status (`started`)

**Title**:
The few words that stand for a chat in the user's chat list. The assistant proposes them from
the first message unless the user has already set a title; a user's title is never overwritten.
Not a PR's title, written *a PR's title*.
_Avoid_: Name, subject, summary

**Assistant**:
The language-model side of a chat, as the user sees it. The language model behind it is a
provider's artefact and is named only at the boundary.
_Avoid_: Bot, AI (`effect/ai` keeps it), agent (a Claude Code agent of the toolkit), model

## Usage

**Usage**:
One billed request of a language model as `llm_usages` holds it (`LlmUsage`, the `usage` module's):
the user it is billed to, its purpose, its caller's word that usage stores and never reads (the
chat's `reply`, `summary`, `title`, `ChatAssistantPurpose`), its language model, how it ended
(Anthropic's `stop_reason`, or `timeout` when its answer never ended), its four token counts and its
cost in billionths of a dollar, estimated for a `timeout`, and the start of the period
it is counted in. One per request of a metered call, never per Run or chat. Not a Run's usage
(`RunUsage`), the last reply's tokens that size a chat's context, nor a response's `usage` in
`effect/ai`, each written with its owner.
_Avoid_: Cost row, charge, billing record, spend

**Price**:
What a token of a language model costs, in billionths of a dollar, by kind (input, 5-minute cache
write, cache read, output; `LlmPrice`, the `usage` module's): its model's one row of
`llm_prices`, else the code's `llmPriceDefaults`. A new price updates the row in place; a usage's
cost is its token counts at its model's price, kept on the usage.
_Avoid_: Rate, tariff, cost (a usage's)

**Request usage**:
What one request the language model's client sends used (`LlmRequestUsage`): answered, with its
token counts and stop reason; partly answered, its answer begun and never ended, with its prompt's
counts and the bytes of the text that came; or unanswered, cut or interrupted before an answer
began, known by its bytes and `max_tokens`. Each of a call's retries is a request of its own; a 529
or another answered failure is billed by no one and has none, nor has a request whose stream failed
before its answer began.
_Avoid_: Attempt, try

**Recorder**:
Where the client hands each request's usage: the record a caller gives
`LlmUsageMeter.withRequestUsageRecorder` around its calls, read in the request's fiber; by default
nowhere, so a call no caller meters records nothing.
_Avoid_: Reporter, sink

**Meter**:
What bills the language model's requests of the calls it wraps to an owner, `billTo(owner)`: the
kernel's `LlmUsageMeter`, generic over the owner, which a module extends with its own, as the
`usage` module's `UserLlmUsageMeter.billTo({ userId, purpose })`, implemented over
`LlmUsageRepository` by `LlmUsageMeter.make`, which a chat service pipes on its call to the
assistant.
_Avoid_: Payer, billee, billing

**Period**:
A user's window of spend (`LlmUsagePeriod`): it opens at the first usage billed while none is
open and ends 24 hours later; each usage keeps its start, the earliest of those open, and
`LlmUsagePeriodCalculator.getCurrent` decides the current one for every caller.
_Avoid_: Window, day, cycle

**Limit** (a user's):
What a user may spend in a period before a create, an ask or a retry is refused
(`UserLlmUsageLimit`, none unless the owner enables it); an ask under it may end past it, and the
next is refused with `LlmUsageLimitReachedError` until the period renews. Its amount is a
`LlmUsageLimit` in nanousd. Not the global budget, which bounds every user at once.
_Avoid_: Allowance, quota, credit, budget

**UserLlmUsage**:
What a user spent in their current period (`UserLlmUsage`, `UserLlmUsageCalculator.getCurrent`):
the period, whose end is when it renews, the totals of its usages, the spend capped at the limit,
so a user past it reads the limit, and the limit, none while it is off; `GET /usage` serves it in
dollars and tokens. Not one row of `llm_usages` (a usage, `LlmUsage`).
_Avoid_: Quota, balance, consumption

**Global budget**:
What all users together may spend in a term, a UTC day from 00:00 to the next, before every create,
ask or retry is refused (`LlmUsageGlobalBudget`, a `LlmUsageBudget` in nanousd, none unless the
owner enables it); the next is refused with `LlmUsageGlobalBudgetReachedError` until the term
renews. Not a user's limit, which bounds one user in their period.
_Avoid_: Service's budget, daily budget, limit (a user's), quota

**Sum** (the verb):
A read of the totals of the records a `where` selects, returning their read model
(`LlmUsageRepository.sum`, totals of usage); a grouping is `sum<By>` of its own.
_Avoid_: aggregate (the verb), total, summarise

## Architecture language

The words the layers, rules and tickets use for the shape of the code. The layers and which
folder holds what: [architecture.md › The shape](architecture.md#the-shape). Each
word has the senses its entry gives; the `_Avoid_` lists name the synonyms the sources use that we
do not.

**Part**:
A folder other code reaches only through its entry: a module, the use cases, a
folder of the kernel (`application/core/kernel/<part>`) or a package. It reaches its own files
through `#<path>/…`, the path its specifier has outside (`#chat/…`, `#<part>/…`), and its
test support through `#testing/<part>/…`. _Avoid_: Unit (the code a change composes, below), slice,
component

**Entry**:
A part's `index.ts`, published as `@app-template/<workspace>/<path>` and, for its test support,
that path's `/testing` and `/testing/e2e`; a kernel part may also publish one file straight
as a sub-path, `@app-template/core/<part>/<role>`, which loads none of the part's clients.
Not a process's `<app>.main.ts`, its *main*. _Avoid_: Barrel, entry point, public API

**Unit**: A piece of code with one purpose that a change edits or composes: a model's function, a
rule group, a repository, a util or a use case
([unit-keeps-one-purpose](../../.claude/rules/principles/units.md#unit-keeps-one-purpose)). A *unit
test* is its own term. _Avoid_: Part (a folder others import), component, building block

**Contract**:
What a caller may depend on of a unit or a part: its names, types, errors and wire shapes. A
module's is its entry with its model entry, the api's its API contract.
_Avoid_: Interface (TypeScript's `interface` keeps it), API

**Record**:
One stored instance of a model: a row of its table, or an object in the bucket with its metadata,
read and written as its model, the bucket's as its entity. Not SQS's record (an `SqsEvent`'s
`Records`), written *SQS record*; not a fake that keeps the
calls it takes (`record<Thing>()`); TypeScript's `Record` is the library's.
_Avoid_: Document, item, row (its table's encoded form)

**Database**:
Postgres and its tables, where every table's records live, reached through
`DatabaseClient`; each table's records through one repository, in the module that writes it
(`ChatRepository`). Not the bucket.
_Avoid_: Store, storage, persistence

**Bucket**:
The S3 bucket that holds files' bytes as objects under their keys, uploaded by `S3Bucket` and
read and written through `FileRepository` in the data layer; it joins no transaction. Not the
database.
_Avoid_: Store, storage, object store, database (for the bucket)

**Entity**:
The bucket's record as `FileRepository` reads and writes it, in the data layer's own types
(`FileEntity`, with its `Where`), as no module holds its model yet. A module's record has none: its
repository takes and answers the model. DDD's entity is a stored model here.
_Avoid_: Model, row type, record class, DTO

**Data layer**:
`application/core/kernel/data`: the tables, their relations and the bucket's records. It stands
beside the domain, neither importing the other; it holds no rule and knows no module, and every
module reads and writes it, a repository of the module turning its rows into models. _Avoid_:
Persistence layer, DAL, repository layer, shared domain

**Domain**:
The root the rest extends, `domain/`: every module's models, errors, ids and pure rules, in a folder
of the module's name. It imports nothing that knows the app; the application, the API contract
and the interfaces read it, the backend's processes through them.
_Avoid_: Core (a subdomain type, and the backend's folder), entities, shared kernel

**Application**:
The layer of the behaviour, `application/core/modules/`: the modules and, above them, the use cases
that compose them. It runs the domain's rules; the data layer stores what it decides, the boundary
connects it to the world, and the apps run it. Not the whole template, which is *the template*.
_Avoid_: Application layer, app (a process under `apps/`), business layer

**Module**:
A business capability whose mission fits one sentence: a folder of `domain/<type>/`, its models and
rules, and one of the same name in `application/core/modules/<type>/`, its flows, each with one
entry (`@app-template/domain/<module>`, `@app-template/core/<module>`). Its records live in the
data layer. Never one per table or per aggregate. DDD's bounded context: its models and words are
its own, and another module reaches them only through its entries. A module of the UI application,
always written with its owner, is what any interface knows of one capability, a folder of
`application/ui/modules/<type>/` with models of its own and no records; the headless layer has a
folder of its name over it. Not an Effect module (`Array`, `Schema`), written *an Effect module*.
_Avoid_: Component, core, slice, feature folder, service

**Subdomain type**:
DDD's sort of a subdomain by where the business invests, in the guide's words: core, where it
"competes and differentiates"; supporting, "necessary to deliver the service, but not the reason
customers choose you"; generic, "already solved by the industry in a reusable way"
([types of subdomains](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#types-of-subdomains)).
A module's folder under `domain/` and `application/core/modules/` is named by it (`core/`,
`supporting/`, `generic/`): [architecture.md › Subdomain types](architecture.md#subdomain-types).
Not how important a part is. _Avoid_: Tier, class

**Layer**:
Effect's `Layer`, the value that builds a service over its dependencies, always in code font or
a `layer…` name (`<Service>.layer`, `layerChatTest`). A module's folders `services/`, `use-cases/`,
`infra/queues/` and `infra/adapters/` are *a module's layers*, always with the module named
([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way));
the data layer, the domain and the application are layers of the whole code, a folder each.
_Avoid_: Tier, level

**Module entry**:
The part of a module other parts may depend on, `@app-template/core/<module>`
(`<module>/index.ts`), which exports by name the services another part calls, its adapters and
settings, whose input and output are its published types, and the types their methods take, and no
model; it loads those services and the data layer, so no domain or API contract takes it. Its model
entry, `@app-template/domain/<module>` (`domain/<type>/<module>/index.ts`), exports by name the ids,
models, errors and rule groups its readers take, and so loads no service, table or kernel file. Each
entry is the `index.ts` of the folder its specifier names, `/queues` and `/testing` too.
_Avoid_: Public API, contract (the API contract keeps the word), gateway, SDK, facade

**Service role**: The last word of a module's service's name, `[<Actor>]<Model>[<Aspect>]<Role>`,
one of a closed list (`Controller`, `Repository`, `Limiter`, `Meter`, `Authenticator`, `Calculator`,
`Reader`, `Mover`, `Compactor`), each picked by the first question its row answers
yes: [name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role) and
[application/core/modules/CLAUDE.md](../../application/core/modules/CLAUDE.md). A use case is named
for its command, not by a role. Guard names no role (a check by configuration). _Avoid_: Facade,
`Service` alone, manager, handler (an app's)

**Controller**:
`<Actor><Root>Controller`: one actor's reads and plain acts on an aggregate root and its children,
for a handler, which it hands a command to that command's use case; GRASP's controller
([one-unit-per-actor-and-aggregate](../../.claude/rules/principles/flows.md#one-unit-per-actor-and-aggregate)).
Not a web framework's controller, which the api's handler is.
_Avoid_: Facade, user service, application service

**Published language**:
The types a module's two entries export for other modules to speak to it in (`<Model>Id`, an
owner's shape, a purpose), DDD's term; a caller couples to these alone, never to the module's
inner models.
_Avoid_: Shared model, DTO, schema package

**Open-host service**:
A service a module's entry exports that any other module calls in its published language, one
operation for every caller, never shaped for one (a meter that bills a call to an owner).
_Avoid_: Shared service, API, gateway

**Customer–supplier**:
An edge where the upstream module shapes a service for one downstream module's need (a user by
its credential, for the module that recognises one), and changes it only with that need.
_Avoid_: Client–server, consumer

**Conformist**:
An edge where the downstream module takes the upstream's published types as they are, an id
alone, with no translation of its own.
_Avoid_: Shared kernel (DDD's term for code two contexts co-own, which none here is)

**Anti-corruption layer**:
The unit of a module that translates an outside model into its own, so no word of the outside
reaches the module's models: a meter that decodes a language-model client's usage (its model and
stop reason as strings) into the module's usage record.
_Avoid_: Adapter (a port's implementation), mapper, wrapper

**API contract**:
The api's HTTP surface, `api/rest`: the one `Api` (`api.http.ts`) of the
groups the api serves, each in its module's folder, from the domain's schemas, taken through its
modules' entries. A second transport's would stand beside it in `api/`. The api serves it, and
`application/ui/kernel/` builds its client from it.
_Avoid_: DTO layer, SDK, wire schemas, shared domain

**Use case**: The unit that runs one command, `<Verb><Object>UseCase`, its one method the command's
verb: the order of its reads, the domain's checks, its writes, in one transaction where they belong
together, and its events
([command-runs-in-its-use-case](../../.claude/rules/principles/records.md#command-runs-in-its-use-case)).
A module's own sits in its `use-cases/`; one over several modules sits above them and calls their
entries in order, each module's writes committing in its own transaction ([which
flow](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case)). A plain
act (a rename, a delete) needs none. _Avoid_: Interactor, orchestrator, workflow, application
service, job

**Boundary**:
What touches the world outside the process, wherever it sits: a process, a client of the kernel, a
module's `infra/queues/` and `infra/adapters/`. Not a layer.
_Avoid_: Edge, shell, outer layer, infrastructure layer

**Aggregate** (DDD's):
The models whose records change together under one invariant: a chat with its messages and
Runs. Its root is the model whose id each of its records carries (the chat). Each kind of
its records has one repository, and one use case orders each command's writes over them, those
that belong together in one transaction.
_Avoid_: Entity group, aggregate root

**Model**:
The class of a domain concept as its module sees it, its fields alone (`Chat`, `Message`), its rules
in the groups beside it: a stored record's is a `Model.Class`, one no table holds a `Schema.Class`
(`IdentityClaims`). A stored model's encoded side is the row of its one table (`null`, a `Date`);
the rules read its type side only. One field list gives each use its shape: the class what a read
decodes, `insert` and `update` what a write encodes, `json` what the api serves (Effect calls these
the model's variants; see Variant for ours); a record read with it from another table is a field of
the class alone (`Chat.run: Option<Run>`). Not the language model, which keeps both words in prose
and is `LanguageModel` or `llm…` in code (`LlmError`, `LlmCall`).
_Avoid_: Entity, DTO, row

**Variant**:
One case of a model whose fields differ by its status or its kind, a `Model.Class` of its own
(`QueuedRun`, `UserMessage`); the model is their union, and a function that acts on one case takes
its variant
([fields-by-status-are-a-union](../../.claude/rules/principles/statuses.md#fields-by-status-are-a-union)).
Not the shapes `Model.Class` derives for a write or the wire (`insert`, `json`), written *the insert
variant*.
_Avoid_: Subtype, kind, case class

**Rule**:
A business rule: a pure function over values passed in, but for the id and times a factory's build
may generate; a static of a group in the domain, a model's by its kind (a Policy, a Factory, a
State) or a combining group's; the unit that runs the command reads, calls it and writes. A check
that can refuse and the making that follows it are two rules, which a combining group's static runs
as one, or the one use case that makes the act runs in turn. Not a lint rule, written *lint rule*,
nor a file of `.claude/rules/`, the toolkit's rule.
_Avoid_: validator, business logic

**State**:
What a record's values say of it, derived on read and never stored (a chat's, from its newest Run; a
user's usage against its limits, `UserLlmUsageState.build`). A status is what a record stores
(`Run.status`); a chat has a state, a Run a status. Not an HTTP status (`{ httpApiStatus: 404 }`),
written *HTTP status*, nor the health check's `status: 'ok'` on the wire, nor a tool's (`git
status`).
_Avoid_: Status for a derived value, stage

**Policy**:
A model's checks before a write, `<Model>Policy`, each an `ensure<Rule>`, an effect that fails with
the refusal and else hands back nothing, or an `is<Rule>`, which may narrow the record to the
variants it admits (`RunPolicy.isRetryable`), with the `build<Value>` they compare. Not the
language model's call policy (`LlmCall`, its retries and finish reasons), nor SQS's
`RedrivePolicy`.
_Avoid_: Guard (a check by configuration), validator

**Move**:
A record's change of status to an allowed next one: a pure transition, a static of the model's
factory named for the status it reaches (`RunFactory.moveToStarted`, `moveToCompleted`,
`moveToFailed`, `moveToCancelled`), which takes only the variant its arrow starts at, so an arrow
the life cycle lacks fails typecheck; `RunRepository.update` writes the Run it makes, its where the
status the record was read in
(`runs.update(RunFactory.moveToStarted(queued), { status: [queued.status] })`).
_Avoid_: State change, transition (`RunTransition` groups the acts on a Run that can refuse)

**Refusal**:
A typed failure the user can reach, from a check before a write, failing an error of its own
(`RunActiveError`, `RunNotRetryableError`). Not the database's or a write guard's refusal, which
dies; not SQS's (*a refused send*) nor the language model's (*the model's refusal*); a check that
rejects code *fails*.
_Avoid_: Rejection, denial

**Guard**:
A check by configuration that refuses code: `exports`, the isolated linker, `tsc -b` and
`bun lint` with the `[lint]` of `bunfig.toml` ([Boundary guards](architecture.md#boundary-guards)).
The condition a write carries is a *write guard* ([database.md](database.md#guards)).
_Avoid_: Fitness test, architecture test

**Util**:
A `<subject>.util.ts`: a model's (`<model>.util.ts`), its branded id, its pure text steps and the
values several models read (`MessageId`, `MessageString`, `Nanousd`), which imports no model, so two
models' files reach each other's ids without a cycle; or a pure step several units share that holds
no business rule, beside them. A refusal or a move is a rule of the domain, however short.
_Avoid_: Helper, lib, common, shared

**Port**:
A contract a module's flows declare for what they need from outside the process, in the domain's
words, with no layer of its own, for a need with several implementations or a rule group
that reaches out; a table's or the bucket's repository is the data layer's, and a service in
`infra/adapters/` with one implementation (the assistant) is its own contract, so neither is a
port. Not a TCP port, which the code names by its library (`Config.Port`, `url.port`) and prose
calls *a TCP port*.
_Avoid_: Interface, client, gateway, driver, store

**Adapter**:
An implementation of a port over a client: in a module's `infra/adapters/`, where none stands today,
as the assistant is a service of its own (`ChatAssistant`); the SQS layer of
`application/core/packages/aws/queue` for a module's queues' classes (`infra/queues/`). _Avoid_:
Implementation, provider, store, DAO (a repository)

**Combining group**: A rule group whose statics apply policies and call factories, named in business
words for what it lets be made or for the acts it holds (`RunTransition`): over one record, given
with the records read under it, or over several records or values, it answers the model a factory
made or the refusal of a policy. A group over several records or values that calls no factory
answers the value made of them (`ChatCompactionBuilder`). Either reads and writes nothing and has no
layer
([act-that-refuses-is-one-static](../../.claude/rules/principles/business-rules.md#act-that-refuses-is-one-static)).
What reads and writes is a use case, or a service named for its role (see Service role). _Avoid_:
Manager, helper, application service, business logic, service layer

**Repository**:
`<Name>Repository`, the one unit that reads and writes one kind of stored record, a method per
kind of statement, in its module's data folder (the bucket's in
`application/core/kernel/data/file/`)
([one-repository-per-record](../../.claude/rules/principles/records.md#one-repository-per-record)).
It takes and answers models: `getOne` answers the model or its not-found, and a write of one answers
what it wrote. It holds no rule and opens no transaction. The bucket's speaks its entity. DDD's
repository covers a whole aggregate; ours one kind of record, with the rows no model declares that
are stored with it (a user's credential). _Avoid_: DAO, gateway, Store

**Read model**:
A shape a query builds straight from the database's rows across records, read for an answer alone,
never written and not a model's aggregate: `LlmUsageTotals`, the totals of a user's usages in a
range, which `sum` returns.
_Avoid_: View model, projection, report

**Composition**:
How the code grows: a change edits a unit only to fix it or extend the purpose it was made for; any
other change is a new unit that wraps it (the same interface, for every holder: a meter on each
call) or composes it (a new name built from it, for the callers that need what it adds). Rule:
[wrap-or-compose-by-who-needs-it](../../.claude/rules/principles/units.md#wrap-or-compose-by-who-needs-it).
_Avoid_: Layering (an Effect `Layer` is the wiring, not the unit), inheritance, decoration

**Handler**:
The function that serves one request or one queue message: an HTTP group's (`<Name>Handler`), in
the api, or a queue message's (`<Message>Handler.handle`, or `<Work>Handler.handle` for the
messages that ask the same work), in `application/core/queues/<module>/`, which ends its work in one
tail. Each queue message has one, given to its queue in `AppQueues`
(`AppQueues.handle(<Queue>, <handler>)`); the workers run them on its queues.
Not a Lambda's `handler` setting, AWS's field.
_Avoid_: Controller (a module's service role), consumer, listener (an event's reader, the work a
handler runs), processor, endpoint, queue consumer

**Kernel**:
The workspace `application/core/kernel/`: the data layer at its centre, and around it the tools of
`packages/*` configured for this app. It holds no business rule and knows no module. The interfaces
have a kernel of their own, `application/ui/kernel/`, always written with its owner. _Avoid_: Shared
kernel, common, core, shared, utils, platform

**UI application**:
The workspace `application/ui/modules/`: what any interface knows of the api, its models and
repositories, in modules cut as a backend's are, over the interfaces' kernel. An interface (the web)
is its host: it closes the ports the UI application leaves open and starts up.
_Avoid_: Client (the api's), application (alone, the folder of both sides), frontend, web, shared

**Headless layer**:
The folder `application/ui/headless/`: what an interface does on a screen, without the screen,
its queries, Commands, logics and texts over the UI application. Each interface with a screen adds
its views. A working name. _Avoid_: View model, presentation, UI application (the layer below)

**Package**:
A folder under `packages/`, or `application/core/packages/` for the backend alone, imported as
`@app-template/packages/<name>` or `@app-template/core/<name>`: a tool configured by
its caller that knows no app, so it would work in another project unchanged; the kernel
configures it for this one. Not an npm package, written *a dependency* or *an npm package*.
_Avoid_: Library (for a workspace), lib, helper, kernel

**Template**:
A kind of resource the stack can declare, a class factory in `runtime/templates/`
(`<tech>-<kind>.template.ts`), named for its technology and its kind (`<Tech><Kind>`:
`AuroraDatabase`): it knows no app, and declares no resource until an *instance* extends it, or a
list calls it for each element (`SQSQueue(queue)` for each queue of `AppQueues`) ([architecture.md ›
Where things live](architecture.md#where-things-live)). Not the e2e run's Postgres template database
(`templateDatabase`), nor *the template*, the whole repo.
_Avoid_: Factory (as the concept's name; its mechanism is a class factory), base, common (the
folder of what is neither), blueprint

**Instance**: One of this app's resources, `class <Name> extends <Template>(id, props) {}` or
Alchemy's own resource, in `runtime/resources/<name>.resource.ts`, named for its role in the app
(`Database`). A queue has no instance: the stack calls `SQSQueue` for each queue of the app's list
([Queue](#queues)). Not an object `new` makes. _Avoid_: Resource class, concrete resource

## Queues

The words of the work the api hands to the workers. The queues, the stand and its stages:
[aws.md](aws.md).

**Event**: A queue message that states a fact a module's commit made true, named
`<Object><PastVerb>` (`UserMessageCreated` and `MessageRetried`, which name a Run, its user message,
chat and user, and which the reply hears; `ChatInitialized`, below): its listeners run in its
one handler in the workers, each ending alone, none required but the reply, as the sender of its two
events fails the Run on a refused send. A `Schema.TaggedClass` whose tag is its name, on a queue
of its own (`UserMessageCreatedQueue`, `user-message-created`). What would be a command is named as
its fact (`OrderPlaced`, not `ShipOrder`). Not SQS's event (`SqsEvent`), the batch a worker
receives. _Avoid_: Notification, signal, message (the chat's word), job, command

**Initialized**:
Of a chat: it was created with its first message and no title (`ChatInitialized`, which names that
message, its chat and its user, and which the title hears). Not every chat's creation: one created
with a title sends no such event.
_Avoid_: Started, first message created

**Queue message**:
A message on a queue as `application/core/packages/aws/queue` sends and listens to it: a
`Schema.TaggedClass` of ids, whose body is the class's JSON with its `_tag`. One message, one queue.
Every queue message is an event; SQS's own names stay (`MessageBody`, `messageId`), and a log names
its id `queueMessageId`. _Avoid_: Message (the chat's word), envelope, job, command

**Queue**:
A queue message's one queue, declared as a class
(`class <Message>Queue extends MessageQueue.Class<<Message>Queue>()(name, { message,
visibilityTimeout, maxReceiveCount })`): its name, the key its resource goes by; the service of
its send. The app lists every queue once in `AppQueues`
(`Queues.make`), from which its handlers, its sends and its resource on Alchemy with its
dead-letter queue (`SQSQueue`) are derived. Not Effect's `Queue`, an in-memory queue.
_Avoid_: Queue group, queue definition, queue config

**Send**:
An event put on its queue after the commit of what it reads: through its queue's
service's `send` (`yield* <Message>Queue` in a `make`), which encodes it by its schema.
A send SQS refuses is logged, and fails the Run whose reply the
event asks for (`UserMessageCreated`, `MessageRetried`).
_Avoid_: Publish, enqueue, dispatch, ask (the user's act)

**Worker**:
One queue's Lambda: the template `LambdaWorker` (`runtime/templates/lambda-worker.template.ts`)
declares it for each queue of `AppQueues`, its logical id `worker-<queue>`, its queue named in its
`WORKER_QUEUE`, and runs that queue's handler on its event source. The app that hosts the handlers,
its Lambdas and its process, is the workers (`apps/workers`).
_Avoid_: Consumer, job runner

**Handling**:
The workers' work on one delivery: its queue's handler on its message. A Run is the
work of answering, whichever handling does it.
_Avoid_: Run (the domain's), execution, processing

## Tests

The words of the tests and their support; where each kind lives:
[tooling.md › Tests](tooling.md#tests).

**Unit test**:
A test over mocks of the repositories and fakes of the other leaves (the assistant, the queue
(`Queue`), the files), needing no process outside the test runner.
_Avoid_: Fast test, isolated test, mock test

**Integration test**:
A test of real units over the e2e run's Postgres, S3 or SQS, entering below the assembled app: at
a repository, a table or a package's client, for one. It sits in its part's `__e2e__/`.
_Avoid_: E2E test, database test

**System test**:
A test that enters the assembled app through the api, the api's and the workers' layers running in
one test process over the e2e run's Postgres and SQS. It sits in `e2e/system`.
_Avoid_: E2E test, functional test

**End-to-end test**:
A test that drives the app through a client a person uses, such as the web in a browser. The app
has none yet.
_Avoid_: E2E test, browser test

**E2E run**:
One run of `make test-e2e`: the integration and the system tests, over the e2e stack it deploys into
floci (Postgres) and floci's SQS and S3. `e2e` in the name of a folder, a file, an entry or a stack
means this run, not the end-to-end level, and "the e2e tests" are the tests of both levels it runs.
_Avoid_: Integration run

**Leaf**:
A service of this app with none of this app's below it, which reaches outside the process: a
repository, an assistant, the queue's sender, the transaction.
_Avoid_: Edge, terminal service

**Fake**:
The test implementation of a leaf in a `.test-fake.ts`, one per service, keeping the whole
promise of what it stands for, or also keeping the calls it takes, in a `Spy` unless it answers
from them; its names and what it returns:
[layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service).
A service's double that runs the work as it is, or holds the plain value a test hands it, is the
`layerTest` static of its class (`DbTransaction.layerTest`).
Fowler's *fake*, or his *spy* when it records.
_Avoid_: Memory layer, stub, in-memory repository, double (for one of these)

**Mock**:
A `Layer.mock` of a leaf (a repository or a leaf service) in a unit test, implementing only the
methods the test gives; any other call dies with `UnimplementedError`. Fowler would call it a
stub; the name is Effect's.
_Avoid_: Stub, memory repository

**Area**:
The part a test belongs to (a module, a kernel part, a package) or an app, whose
`__tests__/testing/` holds the fixtures and doubles its tests share.
_Avoid_: Scope, domain, feature

**Seam**:
A unit's public interface a test calls: a domain function, a rule group, a use case, a
handler. A rule's test sits at the lowest seam that owns it.
_Avoid_: Layer (for this), boundary, level (a test's: unit, integration, system or end-to-end)

**Library seam**:
The place a library gives to swap its behaviour without editing the code that calls it
(`HttpClient.make`, `FetchHttpClient.Fetch`, `BunHttpServer.layerTest`): Michael Feathers'
*seam*, used only in the test of that code.
_Avoid_: Mock of the library, stub of the client

**Fixture**:
Sample data a test builds a case from: one default per model in the area's `.test-fixture.ts`,
which a case varies by a spread. Never a setup hook.
_Avoid_: Setup, factory, seed data

## Observability

The words of the telemetry the `api` and the `workers` emit about themselves.

**Telemetry**:
The traces, logs and metrics the processes emit about themselves; each one exported carries the
process's name.
_Avoid_: Monitoring data, diagnostics, instrumentation

**Trace**:
The tree of spans that follows one request in the `api`, or one queue message's handling in the
`workers`, each a trace of its own.
_Avoid_: Request log, transaction, flow

**Span**:
One timed step in a trace, such as a request, a service call, a database statement or a
language-model call.
_Avoid_: Segment, step, event

**Telemetry backend**:
The service that receives telemetry and shows it: CloudWatch (X-Ray and CloudWatch Logs) on AWS,
where only the Lambdas' logs reach it today; locally none, the processes' logs going to the
terminal of `make app-start`.
_Avoid_: Monitoring tool, APM
