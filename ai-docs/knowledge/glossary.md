# Glossary

The words of this repository, each with the one meaning it has in names, comments, logs and docs.
Where a library or a protocol uses the same word in another sense, the entry says how the two are
told apart. How the parts work together is on the other pages, first of all
[architecture.md](architecture.md).

## Chat

- **User**: an anonymous browser that the api recognises by its user secret. It owns chats. It is
  not an account, as there is nothing to sign in to, and not the *owner*, who decides for this
  codebase.
- **User secret**: the random value the api issues to a browser on first contact and recognises it
  by afterwards. The browser holds it in a cookie, and the database stores only its hash. It is no
  secret of the deployment, such as an AWS key.
- **Identity**: who a request says its sender is. `IdentityClaims` is that value, today a user's id
  alone. `Identity` is the key under which the api's middleware hands it to the handlers. The whole
  stored record is the `User`.
- **Language model**: the provider's model that writes the text, `LanguageModel` or `llm…` in code.
  The word *model* alone means a domain model ([Architecture language](#architecture-language)).
- **Assistant**: the other side of a chat, as the user sees it. In code `ChatAssistant` is the
  service that calls the language model for the chat. It is not an *agent*, which here is a Claude
  Code agent.
- **Message**: what the user or the assistant says once in a chat. It is finished text, never
  changes and has no status. A *queue message*, a provider's message and an error's `message` always
  keep their qualifier.
- **Chat**: the messages between one user and the assistant, in order, with an optional title. It is
  never called a conversation, a thread or a session.
- **Run**: the work of answering one user message, stored in `runs`. It is written with a capital in
  prose, and it is never a job or a task. The verb *run* (Effect's `run*`, `DbTransaction.run`) has
  nothing to do with it.
- **Run status**: where a Run stands. `queued` means no worker has taken it yet, and `started` means
  a worker is answering. `completed`, `failed` and `cancelled` are final, and no Run leaves them.
- **Active Run**: a Run that is `queued` or `started`. A chat has at most one, and its user cannot
  ask in it again until that Run ends.
- **Chat state**: what a chat's newest Run says of the chat, for example that a reply is on its way.
  It is worked out on each read and never stored. A Run has a status, a chat a state.
- **Ask**: what the user does to get an answer. It stores their message with a queued Run, then
  sends an event to the workers (`AskMessageUseCase`). The first ask of a chat also creates the
  chat, which the code calls a *create* (`CreateChatUseCase`).
- **Reply**: the assistant's answer to a user message. It is stored as the assistant's message in
  the same transaction that completes the Run. It is not a *response*, the word kept for HTTP.
- **Retry**: a new Run for the message whose Run failed, when the user asks for it
  (`RetryMessageUseCase`). Only a chat's newest Run can be retried, and only when it failed. A call
  repeated by the code after a failure is `Effect.retry`, and starts no new Run.
- **Cancel**: the user ends an answer they no longer wait for (`CancelRunUseCase`). The Run becomes
  `cancelled` at once. The worker notices within about two seconds and ends its call, and an answer
  that arrives anyway is dropped. What the language model already used is still billed.
- **Title**: the few words that stand for a chat. The assistant proposes one from the first message
  when the chat was created without one. It never overwrites a title the user set.
- **History**: every message of a chat, oldest first, as the database holds them.
- **Context**: the part of the history that a reply sends to the language model. It is the whole
  history until the first compaction. It is not Effect's `Context` module, nor the model's *context
  window*, the most tokens the model can take.
- **Compaction**: the shortening of a context that has grown near its token limit. The language
  model summarises the older messages, and later replies send that summary with the messages after
  it. The chat keeps the result as `ChatCompacted`; the history stays whole. More in [ai.md](ai.md).

## Usage

- **Nanousd**: a billionth of a dollar. Every stored sum of money is a whole number of them.
- **Price**: what one token of a language model costs, by kind: input, cache write, cache read and
  output (`LlmPrice`). `make llm-prices` stores the prices of Anthropic's page in `llm_prices`. A
  model with no row there is billed at `llmPriceDefaults` in the code.
- **Request usage**: what one request to the language model consumed, as the client reports it
  (`LlmRequestUsage`). A request cut before its answer ended may still be billed, so it is reported
  too, with what is known of it. A request the provider refused, such as a 529, has none.
- **Purpose**: why the language model was called: `reply`, `summary` or `title`. Usage stores the
  word and never reads it, so a new caller can bring its own.
- **Usage**: one billed request as stored in `llm_usages` (`LlmUsage`): its user, purpose, tokens
  and cost. One Run can make several: a reply that also compacts its context makes two. It is not
  `RunUsage`, the token counts a completed Run keeps to tell how large its context is.
- **Recorder**: the function that the language model's client hands each request usage to. By
  default it does nothing. It is not a test's recorder ([Tests](#tests)).
- **Meter**: the service that bills calls to a user, by `UserLlmUsageMeter.billTo`. It sets the
  recorder around the calls it wraps, so a call with no meter around it goes unbilled.
- **Period**: a user's 24-hour window of spending (`LlmUsagePeriod`). It opens with the first usage
  billed while no other is open, so it is not a calendar day.
- **Limit**: the most one user may spend in a period (`UserLlmUsageLimit`). It is checked before a
  create, an ask or a retry, so the last answer may end past it. A second limit bounds how many
  active Runs a user has over all their chats (`UserRunLimit`). Both are off unless the environment
  sets them.
- **Global budget**: the most all users together may spend in one UTC day (`LlmUsageGlobalBudget`),
  checked at the same moments and also off by default. That day is its *term*, not a period.
- **User's usage**: what a user has spent in their current period, with the limit (`UserLlmUsage`).
  It is what `GET /usage` returns. The spend it shows stops at the limit even when the real one is
  over.

## Architecture language

- **Domain**: the folder `domain/`, with every module's models, errors and business rules. It is
  pure code that the backend, the api's contract and the browser all read.
- **Module**: one business capability, such as `chat` or `usage`. On the backend it is two folders
  of the same name, one in `domain/` and one in `application/core/modules/`. It is neither a
  JavaScript file nor an *Effect module* such as `Array`.
- **Subdomain type**: how much a module matters to the business: `core` is the product itself,
  `supporting` serves it, and `generic` is a problem every product has. It names the folder a module
  sits in. `application/core/` is something else: the backend.
- **Kernel**: the folder `application/core/kernel/`: the tables, and the tools this app has
  configured, such as the language model's client. It knows no module. It is not the *shared kernel*
  of domain-driven design. The browser's side has one of its own, `application/ui/kernel/`.
- **Data layer**: `application/core/kernel/data`, with the tables and migrations of all modules in
  one place. The code that reads and writes a table is a repository in the module that owns it.
- **Package**: a folder of generic code under a `packages/` folder that would work in another
  project unchanged. A package from npm is called a *dependency*.
- **Part**: a folder that other code reaches only through its entry: a module, a folder of the
  kernel or a package.
- **Entry**: an `index.ts` through which other code imports a part. Some parts have a second one,
  such as a module's `/queues`. The file a process starts from is its *main*.
- **UI application**: `application/ui/modules/`, what any interface knows of the api: its models and
  its calls. An *interface* is an app people use, today `apps/web` alone.
- **Headless layer**: `application/ui/headless/`, what an interface does on a screen without drawing
  it: queries, commands and texts. A web adds the components, with their state.
- **API contract**: the description of the HTTP api in `api/rest`: paths, inputs, outputs and
  errors. The server implements it, and the interfaces' client is built from it.
- **Layer**: in code font, Effect's `Layer`, the value that builds a service from the services it
  needs. In plain text it is a folder of the code with its place in the order of imports.
- **Boundary**: any code that touches the world outside the process, such as a client, a queue or an
  HTTP handler. It is a role, not a folder.
- **Adapter**: a module's service over something outside, in its `infra/adapters/`, such as
  `ChatAssistant`.
- **Model**: the class of one domain concept, its fields alone (`Chat`, `Run`). Its rules sit in
  groups beside it, not in methods. A stored model is also the shape of its table's row.
- **Variant**: one case of a model whose fields depend on its status or kind, a class of its own
  (`QueuedRun`, `UserMessage`). The model is the union of its variants. Effect also calls the shapes
  derived for a write or for JSON variants; here those are *the insert variant*, *the json variant*.
- **Record**: one stored instance of a model. SQS's records are *SQS records*.
- **Entity**: a file of the S3 bucket as `FileRepository` reads and writes it (`FileEntity`), wired
  to no app yet. What domain-driven design calls an entity is a stored model here.
- **Aggregate**: the records that must change together to stay correct, such as a chat with its
  messages and Runs. Its *root* is the record the others belong to, here the chat.
- **Repository**: the one class that reads and writes one kind of record, `<Name>Repository`. It
  takes and returns models and decides nothing. In domain-driven design one covers a whole
  aggregate.
- **Rule**: a business rule, a pure function in the domain. Rules sit as static methods in a class
  named for what they do, called a *rule group*. A *lint rule* and the files of `.claude/rules/` are
  other things.
- **Policy**: the rule group with a model's checks, `<Model>Policy`. An `ensure…` check fails with
  an error, and an `is…` check answers true or false.
- **Refusal**: the error of a check that says no to something the user asked for, such as
  `RunActiveError`.
- **Factory**: the rule group that makes a model's values, `<Model>Factory`. It checks nothing and
  stores nothing.
- **Move**: a record's change to its next status, made by a factory's `moveTo<Status>`. It takes
  only the variant it may start from, so a move the life cycle does not have fails to compile.
- **Combining group**: a rule group that puts checks and factories together into one act, such as
  `RunTransition`. A caller then cannot make the value and forget the check.
- **Use case**: the class that carries out one command from start to end, `<Verb><Object>UseCase`.
  It reads, applies the rules, writes and sends the events.
- **Controller**: the class with one kind of user's reads and simple writes, `UserChatController`.
  It passes a command on to its use case. It is not a web framework's controller; that is a handler.
- **Service role**: the last word of a service's name, which says what kind of work it does:
  `Limiter`, `Meter`, `Reader`, `Mover` and a few more. The list is in
  [application/core/modules/CLAUDE.md](../../application/core/modules/CLAUDE.md).
- **Handler**: the code that receives one HTTP request or one queue message, calls the code below it
  and turns the outcome into a response or a log line. AWS's `handler` setting is another thing.
- **Guard**: a check that stops wrong code before it runs, such as a lint zone or a package's
  `exports` ([Boundary guards](architecture.md#boundary-guards)). A *write guard* is different: the
  condition a database write carries ([Guards](database.md#guards)).
- **Template**: in `runtime/templates/`, a function that describes a kind of AWS resource for any
  app, such as `AuroraDatabase`. The app's own resource built from it is an *instance*, such as
  `Database`. *The template* is this whole repository.

## Queues

- **Event**: a message on a queue saying that something has happened, named `<Object><PastVerb>`. It
  carries ids only and is sent after the commit. There are three: `UserMessageCreated` and
  `MessageRetried` start a reply, and `ChatInitialized` asks for a title.
- **Queue message**: any message on a queue, always written with the qualifier. Every one the app
  sends is an event.
- **Queue**: the SQS queue of one event, declared as a class such as `UserMessageCreatedQueue`. A
  message that keeps failing moves to its *dead-letter queue*. `AppQueues` lists them all. Effect's
  `Queue`, which lives in memory, is unrelated.
- **Send**: to put an event on its queue. The user asks, the code sends.
- **Workers**: the app that handles the queues, `apps/workers`. As a process it polls every queue.
  On AWS each queue has a Lambda of its own, called a *worker*.
- **Handling**: a worker's work on one delivery of a queue message. SQS may deliver a message more
  than once, so one Run can meet several handlings.

## Running the app

- **Tree**: a checkout of the repository, the main one or a git worktree. Each has its own `.env`,
  ports and stage, so several run side by side.
- **Stack**: the program that declares every resource the app uses, `runtime/app.stack.ts`. Alchemy,
  a TypeScript infrastructure tool, creates them from it.
- **Stage**: one running copy of the stack with its own data. A tree has one on the developer's
  machine; `prod` and a pull request's `pr-<n>` are on AWS. It is not a status.
- **floci**: the AWS emulator that a tree's stage runs on. One container, `alchemy-floci`, serves
  every tree of the machine, so removing it wipes them all.
- **Stand**: a tree's stage on floci, when the text is about running the app. In `e2e/system` it is
  the api and the workers assembled in one test process.

## Tests

- **Unit test**: a test that needs nothing outside its process. It lives in a part's `__tests__/`.
- **Integration test**: a test of one part over a real Postgres, S3 or SQS. It lives in the part's
  `__e2e__/`.
- **System test**: a test of the whole backend, asked through the api. It lives in `e2e/system`.
- **End-to-end test**: a test that drives the app the way a person does, for example in a browser.
  There are none yet.
- **E2E run**: one run of `make test-e2e`, which runs the integration and the system tests. In a
  name, `e2e` means this run, not end-to-end tests.
- **Leaf**: a service that reaches outside the process and has none of the app's services below it,
  such as a repository or the assistant. Unit tests replace the leaves and run the rest for real.
- **Mock**: a leaf replaced by Effect's `Layer.mock`, with only the methods the test needs. A call
  to any other method fails the test. Other books call this a stub.
- **Fake**: a shared stand-in for a leaf, in a `.test-fake.ts` file. Most are *recorders*, named
  `record<Thing>()`, which keep what they were called with for the test to check.
- **Seam**: the place where a test enters the code: a rule, a use case, a handler, the api. A
  *library seam* is a place where a library lets a test swap its behaviour, such as
  `HttpClient.make`.
- **Fixture**: sample data a test starts from, one default per model in a `.test-fixture.ts` file.
  It is never a setup hook.
- **Area**: the module, kernel part, package or app a test belongs to. Its `__tests__/testing/`
  folder holds the fixtures and fakes its tests share.
