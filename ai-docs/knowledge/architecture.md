# Architecture

This app is a small chat: a user asks a question in the browser, and an assistant, a language model,
replies. It runs as three processes: `server` answers HTTP calls, `workers` do the slow work from
queues, and `web` serves the page. They share one codebase, and `server` and `workers` one database.

All of it is written with [Effect](https://effect.website). Three words of it are on every page. An
*effect* is a value that describes work, with its errors and what it needs in its type; `yield*`
inside `Effect.gen` runs one and takes its result. A *service* is something code asks for by its
class, such as `ChatRepository`. A `Layer` builds a service, so a test can give another in its place.
Its guide, at our version, is [`repos/effect/LLMS.md`](../../repos/effect/LLMS.md).

![The top folders as layers. runtime uses the three apps; server and workers use application/core,
web uses application/ui; server and application/ui use the HTTP contract in api; all of them end in
domain, and domain in packages](../images/folders.png)

## One message, from the question to the reply

A *Run* is the work of answering one user message. It starts `queued`, becomes `started`, and ends
`completed`, `failed` or `cancelled`. A *use case* is a class that carries out one command.

![web sends a question to server, which stores the message and a queued Run in Postgres and sends
UserMessageCreated to SQS; workers get it, ask Anthropic, store the reply and complete the Run; web
reads every two seconds until the reply is there](../images/one-question.png)

Before the first page shows, the web calls `POST /identity`, which registers the browser as a user
and sets its cookie. Then:

1. **The web sends the question.** The form, `AskForm` in `apps/web/modules/core/chat/`, runs the
   `AskMessage` command of `application/ui/modules/core/chat/`, which sends the request through
   `ApiClient`. A first question, asked at `/`, runs `CreateChat` instead: it also stores the chat,
   sends an event that gets it a title, and opens the new chat. From there the two go the same way.
2. **The server finds out who asks.** A user is an anonymous browser with a secret in a cookie.
   `IdentityMiddleware` turns that secret into a user id. `ChatHandler` in `apps/server/chat/` passes
   the id and the text to `UserChatController`, which calls `AskMessageUseCase`.
3. **The use case checks and stores.** It reads the chat and refuses if a Run is still active or the
   user is past a limit. It then stores the message and its queued Run in one transaction, so
   neither exists without the other.
4. **The use case sends an event.** After the commit, so that the worker always finds the rows, it
   sends `UserMessageCreated` to its queue. The event holds ids only, because its fields are logged
   and a user's text must not be. The server answers `202` with the stored message.
5. **A worker takes the event.** `application/core/queues/app.queues.ts` pairs each queue with its
   handler. Here `ReplyToMessageHandler` hands `ReplyRunFlow` the work, which is
   `ReplyToMessageUseCase`. The flow moves the Run to `started`, then starts the work. An event
   delivered again after its Run has ended is skipped.
6. **The worker asks the language model.** The use case builds the prompt from the stored messages,
   and `ChatAssistant` sends it to Anthropic. `UserLlmUsageMeter` records what the call cost the
   user.
7. **The worker stores the reply.** In one transaction the flow writes the assistant's message and
   moves the Run to `completed`. If the model call fails, the Run becomes `failed` and keeps the
   cause.
8. **The web shows it.** While a Run is active, the web's `Chat` reads the messages again two seconds
   after each read. The reply arrives whole, not word by word.

The queue is there because a reply may take minutes, longer than an HTTP call should stay open. If a
process dies between the commit and the send, the event is lost and the Run stays `queued`
([Stuck Runs](database.md#stuck-runs)). More: [ai.md](ai.md), [aws.md › Queues](aws.md#queues).

## The top folders

- `domain/` holds each module's models, errors and pure business rules. It does no input or output,
  so the backend and the browser both load it.
- `application/core/` is the backend: `modules/` the use cases, `kernel/` the tables, settings and
  language model client, `queues/` the queues with their handlers, `packages/` generic clients.
- `application/ui/` is what any interface shares: `modules/` reads the api and holds the queries,
  commands, texts and the rules of what a screen shows, `kernel/` the api's client, `packages/` the
  settings and the visual kit.
- `api/` is the HTTP contract. The server implements it and the web's client is built from it.
- `apps/` holds the three processes, which only connect the parts and start.
- `runtime/` declares the database, the queues and the processes with Alchemy, which creates them on
  AWS or in floci, the local AWS emulator ([aws.md](aws.md)).
- `packages/` holds generic tools, `e2e/` tests the whole backend, `scripts/` is behind `make`.
- `ai-docs/` holds docs and work records, `.claude/` the coding rules, `repos/` library sources.

`server` and `workers` each have one class, `ServerApp` and `WorkersApp`, that assembles their
services. It runs as a local process, from `<app>.main.ts`, and as an AWS Lambda, from
`runtime/apps/`. The connections to the database and the queues differ, and the process alone
answers the browser's CORS check, as it serves the page from another port.

## Which way imports go

Imports go down the first picture, never up. A business rule can then be tested without a database,
and a change to a screen cannot break the backend. The two sides of `application/` never import each
other: the web reaches the backend only over HTTP.

| Folder | Imports, tests apart |
|---|---|
| `domain/` | `packages/schema` |
| `api/` | `domain/` |
| `application/core/` | `domain/`, `packages/` |
| `application/ui/` | `api/`, `domain/`, `packages/config` |
| `apps/server` | `api/`, `application/core/` |
| `apps/workers` | `application/core/` |
| `apps/web` | `application/ui/`, `domain/` |
| `runtime/` | `apps/server`, `apps/workers`, parts of `application/`, `packages/` |

No import is a relative path. `@app-template/core/chat` is a part of another workspace, and
`#chat/services/run-mover` a file of the same one; each `package.json` maps them. The names leave
out some folders: the first is `application/core/modules/core/chat/index.ts`.

### Boundary guards

| Check | Refuses | Configured in |
|---|---|---|
| `make typecheck` | an undeclared workspace, or a file behind its entries | each `package.json` |
| `make typecheck` | an outer folder of the same workspace | `references` of each `tsconfig.json` |
| `make lint` | a cycle, a relative path, a wrong layer or module | `[lint.rules]` of `bunfig.toml` |

The lint's zones go by folder path, and a zone that matches no folder refuses nothing and says
nothing, so update them when you move a folder. No check reads the web's finished bundle. Review
catches what the tools miss. What an error means: [Troubleshooting](tooling.md#troubleshooting).

## How a module is laid out

A module is one capability of the app, with a folder of the same name in each layer it needs. Other
code reaches it only through its entry files, mainly `index.ts`.

![The folders of chat. In the backend, ChatHandler calls a controller and ReplyToMessageHandler a use
case; use cases call services and repositories, which use the tables. In the interface, the web's
component uses the module's queries and commands, which call the api by its HTTP contract. Both sides
end in domain/core/chat](../images/module.png)

Inside `application/core/modules/core/chat/`, each folder may use the ones before it. `infra/` talks
to the outside: the database (`data/`), the events (`queues/`), the language model (`adapters/`) and
the configuration (`settings/`). `services/` holds steps several use cases share, such as
`RunLimiter`. `use-cases/` holds one class per command. `controllers/` holds one class per kind of
caller: `UserChatController` does plain reads and edits itself, and passes the rest to use cases.

### Where things live

| What | Where, for `chat` | Example |
|---|---|---|
| Model, its errors and rules | `domain/core/chat/run/` | `Run`, `RunPolicy` |
| Table | `application/core/kernel/data/chat/` | `runs` |
| Repository | `application/core/modules/core/chat/infra/data/` | `RunRepository` |
| Events and queues | `application/core/modules/core/chat/infra/queues/` | `UserMessageCreated` |
| Use case | `application/core/modules/core/chat/use-cases/` | `AskMessageUseCase` |
| What starts, completes and fails a Run of any kind | `application/core/kernel/runs/` | `RunFlow` |
| How a move is stored | `application/core/modules/core/chat/services/` | `ReplyRunFlow`, `RunMover` |
| Queue handler | `application/core/queues/chat/` | `ReplyToMessageHandler` |
| HTTP contract, its handler | `api/rest/chat/`, `apps/server/chat/` | `ChatHttp`, `ChatHandler` |
| Interface's queries, commands, texts, screen rules | `application/ui/modules/core/chat/` | `AskMessage`, `ChatPresentationPolicy` |
| The web's pieces | `apps/web/modules/core/chat/` | `AskForm`, `Reply` |
| What a page or the layout draws | `apps/web/features/chat/`, `new-chat/`, `chat-list/` | `Chat`, `NewChatForm`, `ChatList` |
| Cloud resource | `runtime/resources/`, its kind in `runtime/templates/` | `Database` |

Unit tests are in `__tests__/`, those on a real database in `__e2e__/`: [testing.md](testing.md).

## The modules and what they use

| Module | Type | What it does | Uses |
|---|---|---|---|
| `chat` | core | chats, messages, Runs and the assistant | `usage`, `user` |
| `usage` | supporting | language model spend, its limits and prices | `user` |
| `identity` | generic | recognises a browser by the secret in its cookie | `user` |
| `user` | generic | stores users and their credentials | none |

`chat` asks `usage` whether the user may spend more, and reports each model call to it. From `user`,
`chat` and `usage` take only the type of a user's id; `identity` reads and registers users there.

The type is also a folder, as in `domain/core/chat/`. A `core` module is the product itself, a
`supporting` one is needed for it, and a `generic` one solves a problem every app has. A module uses
only its own type or a more generic one, never in a circle: `chat` changes most, so none uses it.

## Where the design leaves the textbook

The code borrows from Domain-Driven Design (DDD) and Clean Architecture, and departs on purpose here:

- **Use cases call their repository, queue and model classes with no interface between.** Tests need
  none, as Effect lets them replace a service. The cost: a change of client can reach a use case.
- **Models hold data, and rules are pure functions beside them.** `RunTransition.cancelRun(run)`
  stands where DDD would write `run.cancel()`. The cost: a caller can miss a rule, so the database
  also guards the ones two writers could break at once ([Guards](database.md#guards)).
- **Each kind of record has its own repository**, where DDD would save a chat with its messages and
  Runs as one unit. The cost: a use case must group its writes in a
  [transaction](database.md#transactions).
- **All modules share one database schema**, with foreign keys between them. The cost: a module can
  move to its own database only once those keys are cut.
- **A module is spread over several folders.** This lets the package manifests, not only a lint rule,
  keep the domain free of the backend. The cost: one feature touches many folders.
- **The api's shapes come from the domain's models.** The cost: a renamed field changes the api.

## Add a stored model

A stored model is a class of the domain with a table behind it. Follow the files of `chat`.

1. Add the table, `application/core/kernel/data/<topic>/<model>.table.ts`. Export it from the
   `index.ts` of its folder and of `data/`. Add it to `relations.ts` if a repository
   reads it by `db.query`.
2. Regenerate the migration as [Migrations](database.md#migrations) says.
3. Add the model in `domain/<type>/<module>/<model>/`: its id in `<model>.util.ts`, its fields and
   errors in `<model>.model.ts`, its rules beside them. Export what others need from the module's
   `index.ts`. A limit the table checks is written again here, as neither side imports the other.
4. Add `<model>.repository.ts` in the module's `infra/data/`, and test it in `__e2e__/`. Filter
   reads by the owner's id, so that another user's record is simply not found.
5. Add a use case for each command with a rule, several writes or an event. Plain reads and edits go
   in the controller.
6. If a worker must react, add an event and its queue in `infra/queues/` and a handler in
   `application/core/queues/<module>/`. List both in `app.queues.ts`, with the layer of the use case
   the handler calls.
7. Add the endpoint in `api/rest/<module>/<module>.http.ts` and its handler in
   `apps/server/<module>/`. A new group also joins `Api` in `api/rest/api.http.ts`, and its handler
   `ApiRoutesLayer` in `apps/server/server.layer.ts`, and a new controller's `layer` joins
   `ApiServicesLayer` there. Put a group that needs a known user in the first `.add(…)`: the
   identity check covers only the groups added before it.
8. Show it: first its query or command over the endpoint, its texts and the rules of what the screen
   shows, with their tests, in `application/ui/modules/`; then the web's piece in
   `apps/web/modules/`, drawn by a feature in `apps/web/features/`. Then run `make check`.

## Add a module

1. Choose its type. Do customers choose the product for it? `core`. Could you buy it or adopt it as
   open source? `generic`. Otherwise `supporting`.
2. Create `domain/<type>/<module>/index.ts`, which exports its models, and
   `application/core/modules/<type>/<module>/index.ts`, which exports its services.
3. In the `package.json` of `domain/` and of `application/core/`, copy the `chat` lines of `exports`
   and `imports`. Another module in the same workspace needs the bare `#<module>` line as well. A
   module with a screen needs its lines in `application/ui/` and `apps/web/` too.
4. If its type already has a module, add a lint zone in `bunfig.toml` for each one the other may
   import, like those for `user`. Without it, the other can import its inner files.
5. Fill it by [Add a stored model](#add-a-stored-model). Add its words to the [glossary](glossary.md).

## Add a database, bucket or queue client

A repository asks for its client by type. Each host supplies it: a process from a URL in its
settings, a Lambda from an Alchemy binding, which also grants it access. `DatabaseClient` in
`application/core/kernel/data/database.client.ts` shows both.

1. Put a generic client in `application/core/packages/<client>/`, its settings passed as arguments.
2. Declare the resource in `runtime/`, as [Adding a resource](aws.md#adding-a-resource) says.
3. Give the client's class a static layer per host, like `layerClientFromUrl` and
   `layerClientFromAurora`. Provide the first in the app's `layerProcess`, from `AppEnv.config`, and
   the second in the app's Lambda, `runtime/apps/<app>.app.ts`, passing it the resource. A new setting
   is a field of `AppEnv` in `application/core/kernel/config/app-env.ts`, and its value is written in
   `runtime/common/app-env.ts`.
4. Add a test layer that gives each test a database or bucket of its own, like `DatabaseClientTest`.

A new queue needs no client: the stack, the server and the workers read the list in `app.queues.ts`.
