# Architecture

How the code is cut and how to extend it: the three rings, what may import what and the guard
that refuses the rest, where tests live, the shape of a use case, and the checklists to add an
entity, a store's client or a module. **Why each boundary holds, what it costs and what breaks if
it is reversed live in [decisions.md](decisions.md),** the living decisions, one entry each;
read the decision before changing a boundary. Decisions older than those live in
[architecture.md › Decisions](../tickets/2026-10-16-1433_monorepo-setup/architecture.md#decisions)
of the scaffold ticket and of the architecture audit
(`docs/tickets/2026-10-27-1433_architecture-audit/`). Each layer's binding rules live in its
`CLAUDE.md` and in `.claude/rules/`.

## The three rings

Every dependency points inward, from the boundary to the behaviour to the data:

- **The data**, `kernel/data`, the one source of truth over every store: `DatabaseClient` over every
  table and relation, the migrations, and a repository per store in the data layer's own types, the
  bucket's objects among them. It takes its clients from the context.
- **The behaviour**, `application/`: the modules and above them every use case in
  `application/use-cases/<module>/`, and the app's list of queue messages in `application/queues/`,
  whose handlers the worker holds. A module's `domain/` holds its models, pure rules and
  the utils they share, errors and the ports that reach outside; its `services/` the domain
  services, each model's `<Model>Service` over the data layer's repositories and the services
  composed over it; its `infrastructure/` everything of it that connects to the environment, the
  adapters of its ports, the services a use case or the chat's worker services call over a client
  (the chat's assistant) and its queues' definitions ([A module's
  layers](decisions.md#a-modules-layers)); its `contract/`, once another module needs one, an entry
  of its own that re-exports what other modules may take of its `domain/`. Beside the modules,
  `application/http-api` holds the API contract, the HTTP groups over the modules' models, ids and
  errors.
- **The boundary**, everything that touches the world outside the process: the kernel's
  settings and language model's client (`/config`, `/llm`), each module's
  `infrastructure/`, and the apps, thin entry points that assemble the layers and provide the
  clients; the api implements the API contract, its handlers and its middlewares' layers, and
  writes it as `apps/api/openapi.json`, from which the web's client is generated. Nothing of `application/`
  reaches the browser.

`packages/*` holds generic tools, configured by their caller, that know no app. `runtime/`
is the Alchemy stack: the stores, and the processes it runs over them ([aws.md](aws.md)).
`scripts/` is the task layer, one Effect CLI the `Makefile` calls, which runs Alchemy's CLI as a
child process ([Scripts as one CLI](decisions.md#scripts-as-one-cli)). What
each ring and layer may import: [Dependency rules](#dependency-rules). The decisions:
[Modules by capability](decisions.md#modules-by-capability),
[A module's layers](decisions.md#a-modules-layers), [One kernel](decisions.md#one-kernel),
[The data at the centre](decisions.md#the-data-at-the-centre),
[The API contract in the api](decisions.md#the-api-contract-in-the-api).

```mermaid
graph TD
  subgraph boundary["boundary"]
    apps["apps/*"]
    infra["a module's infrastructure/"]
    clients["the kernel's clients"]
  end
  subgraph behaviour["behaviour"]
    useCases["application/use-cases"]
    queues["application/queues, the messages"]
    services["a module's services/"]
    domain["a module's domain/ and contract/"]
  end
  subgraph data["data"]
    db["kernel/data"]
  end
  boundary --> behaviour --> data
```

`application/` is one workspace, `@app-template/application`, and one `tsconfig.json` project:
each module, the API contract, the use cases and the queues' messages, a folder with one entry, a
module's contract a folder in it with an entry of its own over files of its `domain/`. The
`apps/e2e` test app runs both app layers in one test process, starts no process of its own, and
nothing imports it.

## Dependency rules

Each row lists what its code may import (✓ allowed, ✗ refused), and the last column the guard
that refuses the row's ✗, each guard described in [Boundary guards](#boundary-guards):

| From ↓ / may import → | another module | a contract | `use-cases` | `kernel/data` | rest of `kernel` | `packages/*` | Refused by |
|---|---|---|---|---|---|---|---|
| a module's `domain/` | ✗; `/testing` in its tests only | ✓, through its own entry only | ✗ | ✗ | ✗ | `schema`; `testing` in its tests only | `application/*/domain/**`; its tests, `application/*/__tests__/domain/**` |
| a module's `services/` | ✗ | ✓, through its entry | ✗ | ✓, but `DatabaseClient` and the relations | ✗ | `schema`, and `db`'s `Transaction` alone | `application/*/services/**`; the chat's ask service, `application/chat/services/ask-chat.service.ts`; its reply service, `application/chat/services/reply-chat.service.ts`; its title service, `application/chat/services/title-chat.service.ts` |
| a module's `infrastructure/` | ✗, its own entry too | ✓, through its entry | ✗ | ✓ | ✓ | ✓ | `application/*/infrastructure/**`; its own entry, `use-cases`: `noImportCycles` on a cycle, else review |
| a contract | ✗; of its module only `domain/` files, never their index, a policy or a move group | ✗ | ✗ | ✗ | ✗ | `schema` only | `application/*/contract/**` |
| `application/http-api` | ✗, but its contract | ✓, through its own entry only | ✗ | ✗ | ✗ | ✗ | `application/http-api/**` |
| `use-cases` | ✓, every layer; `/testing` in its tests only | ✓ | — | its tests only | `/llm/model`'s errors only | ✓ | `application/use-cases/**`, `/llm/model` by name; review, `/testing` and `kernel/data` |
| `queues` | ✓, a module's `/queue-messages` only | ✗ | ✗ | ✗ | ✗ | `aws/queue` only | `biome-imports.grit`, a module's files; review, the rest of the ✗ |
| `kernel/data` | ✗ | ✗ | ✗ | — | ✗ | ✓ | `kernel/data/**` |
| rest of `kernel` | ✗ | ✗ | ✗ | ✓ | ✓, the parts below it | ✓ | TS2307, a module, `use-cases`; a part above or beside it: `noImportCycles` on a cycle, else review |
| `packages/*` | ✗ | ✗ | ✗ | ✗ | ✗ | ✓, the ones below it | `biome-imports.grit` and TS2307, any workspace; a package above it: `noImportCycles` on a cycle, else review |
| `apps/api` | ✓ | ✓ | ✓ | `<app>.layer.ts` only | ✓ | ✓ | `biome-imports.grit`, another app and `runtime`; review, the data |
| `apps/worker` | ✓ | ✓ | ✓ | `<app>.layer.ts` only | ✓ | ✓ | `biome-imports.grit`, another app and `runtime`; review, the data |
| `apps/web` | ✗ | ✗ | ✗ | ✗ | ✗ | `ui` only | `apps/web/**`; TS2307, any workspace but `packages` |
| `runtime`, the stack's static graph: `runtime/app.stack.ts`, `runtime/resources/`, `runtime/templates/`, `runtime/common/`, `runtime/apps/web.app.ts` | its entry, by `import type` only; `application/queues/queue-messages.ts` | ✗ | ✗ | `/migrations` only | `/config`: the settings | `ui`; `aws/queue`; no app | `biome-imports.grit`, any workspace but these, another part, an app's or a module's subpath, the API contract and `use-cases`; review, the rest of the ✗ |
| `runtime`, a Lambda's entry: `runtime/apps/api.app.ts`, `runtime/apps/worker.app.ts` | its entry only | ✓, through a module's entry only | ✗ | `DatabaseClient` | `/config` | ✓; and the entries of `apps/api` and `apps/worker`, their `layer.ts`, never another Lambda's class | the same; review, the kernel's names |
| `apps/e2e` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | the apps' `exports`, their `./testing` only |
| `scripts` | ✗ | ✗ | ✗ | ✗ | `/config` only | ✓ | TS2307, any workspace but the kernel and `packages`; review, a kernel part but `/config` |

- **Inside a module** the layers point inward too: `domain/` imports neither `#<module>/services/*`
  nor `#<module>/infrastructure/*`, `services/` not `#<module>/infrastructure/*` but, in the chat's
  ask service, its `<module>-queue.messages` file, whose messages the services' tests read too, and,
  in its reply, context and title services, the assistant's `.llm` file, and `infrastructure/` not
  `#<module>/services/*`; a service reaches the outside world only through a port its `domain/`
  declares, the send of its `<Module>Queue`, or, in the worker's services, the assistant that does
  the queues' work, and a module reaches its own files, its contract's too, through `#<module>/…`,
  never its entry. A module's `domain/` takes another module only through its contract's entry,
  which Biome holds; of another module's entry its other layers take only the names of its contract,
  which review holds ([modules.md](../../.claude/rules/design/modules.md)).
- **The apps** never import each other or `runtime`:
  [Independent apps](decisions.md#independent-apps). `runtime`, where the apps run, imports the
  apps' entries in its Lambdas' entries alone (`runtime/apps/<app>.app.ts`), which build on
  `<App>App.layer`, never `layerProcess`, and a module's entry, whose services they provide
  ([One kernel](decisions.md#one-kernel)); the stack loads those files by `import()` in the
  Lambda shapes alone, so a save of an app's file re-plans nothing in `dev`. The processes'
  entries, `apps/<app>/<app>.main.ts`, it names by path and never imports. What a handler may
  call and import: [handlers.md](../../.claude/rules/design/handlers.md).
- **Alchemy below `runtime`** only by a file's subpath, inside a static of a client's class in
  `kernel` or `packages`, a resource as an argument; never in `application` or an app, whose
  manifests declare none, so TS2307 refuses it; what may come in:
  [One class per client, every host's layer](decisions.md#one-class-per-client-every-hosts-layer).
- **The API contract's groups take the domain's schemas** through the modules' contracts, and
  only the apps read the contract: the overrides of a module's `services/` and `infrastructure/`
  and of the use cases refuse it; the web takes none of them, only its generated client
  ([The API contract in the api](decisions.md#the-api-contract-in-the-api)). **A module's
  `domain/` imports only `effect`, `packages/schema`, for the id schema, and another module's
  contract** (and `type-fest` for types), never the kernel, as it declares its values itself
  ([Checks kept in the tables](decisions.md#checks-kept-in-the-tables)); **a contract only
  `effect`, `packages/schema` and its module's `domain/` files**, so it loads no more than the
  domain; none of them nor a module's `services/` import an `@effect/*` package
  ([A module's layers](decisions.md#a-modules-layers)).
- **A dependency on a module's contract counts as one on the module**, so two modules that import
  each other's contracts form a cycle, refused by review where no tool sees it
  ([module-imports.md](../../.claude/rules/design/module-imports.md)).
- **A ✓ is permission, not a declaration.** The dependency must also be in the importer's
  `package.json`, or the isolated linker and `tsc -b` refuse it. A package imports only the
  packages below it.
- **The kernel's parts are ordered.** `/config` and `/data` are at the bottom, and `/data`
  imports no other part. `/llm` sits above them and imports `/config` through its entry. Biome
  refuses a part reaching another part's files (`biome-imports.grit`) and `kernel/data`'s source
  importing any part (its override); a part importing one beside it, a new part the `/llm` entry
  say, passes Biome unless the two form a cycle, and review alone refuses it ([module-imports.md](../../.claude/rules/design/module-imports.md)).
- **Tests** and the support they may import: [tooling.md › Tests](tooling.md#tests).

## Imports: `#<workspace>/` vs `@app-template/`

Every import line says where its code lives:

```ts
import { readFileSync } from 'node:fs'                      // Bun and Node built-ins

import { Effect } from 'effect'                             // external packages

import { ChatService } from '@app-template/application/chat'  // another part

import { ChatMapper } from '#api/chat/chat.mapper'            // this part
```

- **`@app-template/<folder>`** reaches another part through its workspace's `exports`, each
  entry an `index.ts` barrel: the kernel one per part (`@app-template/kernel/data` →
  `kernel/data/index.ts`, every store; its migrations folder alone, which the stack applies,
  behind `@app-template/kernel/data/migrations`), a package by its folder
  (`@app-template/packages/db`), a package's sub-entry by its own
  (`@app-template/packages/aws/queue`, `/aws/s3`),
  a module by its own (`@app-template/application/<module>` →
  `application/<module>/index.ts`, every layer), a module's contract by its folder
  (`@app-template/application/<module>/contract`), a module's queue messages by their file
  (`@app-template/application/<module>/queue-messages` →
  `application/<module>/infrastructure/<module>-queue.messages.ts`, which loads no service, so the
  app's list of queue messages and the stack read them without the module's entry), each with its
  test support's entries
  ([tooling.md › Tests](tooling.md#tests)). An entry only re-exports what other parts import,
  never what loads code they do not run (a process's entry, the migration runner,
  Alchemy's test harness), so e2e support sits behind an entry of its own.
- **`#<part>/<path>`** reaches a file of the same part, through the `imports` map in its
  workspace's `package.json` (`"#chat/*": "./chat/*.ts"`, `"#api/*": "./*.ts"`); a kernel part,
  a package or a module reaches another through that one's entry, never its files. Each layer
  of a module keeps its name in the path (`#chat/services/…`), so a layer's Biome override
  matches the others by glob (`#*/services/**`). Relative `./` and `../` paths are banned, by
  `biome-imports.grit` ([Imports through subpaths](decisions.md#imports-through-subpaths)). A
  bare `#/` prefix would be shorter, but the pinned Bun cannot resolve it.
- **Order** is the four groups above, separated by blank lines. `make fmt` sorts them.

## Where things live

Using the files of `chat` as the map; what each may import: [Dependency rules](#dependency-rules).

| What | File | Named |
|---|---|---|
| model with its errors, the codec of its own row | `application/chat/domain/chat.model.ts`, `message.model.ts` | `Chat`, `Message` (`Model.Class`, [Models with variants](decisions.md#models-with-variants)) |
| a model's rules, a class of statics per kind ([Rules as pure functions](decisions.md#rules-as-pure-functions)) | `application/chat/domain/chat-policy.ts`, `run-move.ts`, `chat-state.ts` | `ChatPolicy`, `RunMove`, `ChatState` |
| util: a model's branded id and its pure steps with no domain meaning that the module's code shares; what it imports: [naming.md › Files](../../.claude/rules/design/naming.md#files) ([Utils apart from models](decisions.md#utils-apart-from-models)) | `application/chat/domain/chat.util.ts`, `message.util.ts` | `ChatId`, `MessageId`, `MessageText.isBlank` |
| domain service | `application/chat/services/chat.service.ts` | `ChatService`, over the data layer's `ChatRepository` |
| a module's queue messages, a queue each, their group and their send | `application/chat/infrastructure/chat-queue.messages.ts` | the messages (`UserMessageCreated` on `user-message-created`, `MessageRetried` on `message-retried`, each 15 minutes' visibility; `ChatInitialized` on `chat-initialized`, 2 minutes; 3 deliveries each), each a class on `QueueMessage` of ids; `ChatQueueGroup`, `MessageQueue.group('chat', [...])`, their group; `ChatQueue`, `MessageQueue.of(ChatQueueGroup)`, whose `send` its senders call and which the api's root provides over a `Queue` |
| a module's queue messages' handlers | `apps/worker/queues/chat/chat-initialized.handler.ts`, `reply-to-message.handler.ts`; `chat-queue.handlers.ts` | `<Message>Handler.handle`, one message's handling ended in one tail, what it skips and logs, over the module's services through its entry; `ReplyToMessageHandler.handle`, the one handler of both reply messages, `UserMessageCreated` and `MessageRetried`, which ask the same work; `ChatQueueHandlers`, the group's handlers Layer, `MessageQueue.handlers(ChatQueueGroup, …, { services })`, one `handlers.handle(<Message>, <handler>)` per message, over the chat's services by their `layerNoDeps` |
| the app's queue messages and their handlers | `application/queues/queue-messages.ts`, `apps/worker/queues/queue-handlers.ts` | `AppQueueMessages`, `MessageQueue.contract([...])`, every module's group, each read through its `/queue-messages` entry, which the stack derives the queues, `QUEUE_URLS` and the worker Lambdas from; `AppQueueHandlers`, each group's handlers Layer, which the worker's poll requires one per group by tsc, in the worker, which no other app imports (Biome refuses another app's import) |
| service over a client, the module's one assistant, a method per output it asks a language model for (a reply, a summary, a title), holding a language model per output with its request settings and its prompts in a class of statics, with its `static layer` and no port in front | `application/chat/infrastructure/chat-assistant.llm.ts` | `ChatAssistant` with `ChatAssistantPrompt` and `AssistantReply`, what its reply returns; each method piping the kernel's `LlmCall.ask` and failing with its `LlmError` ([ai.md](ai.md)) |
| tables, entities, relations: a table with the values its checks declare and its `<Name>Columns` ([database.md](database.md)); an entity, the one shape its store's reads return, with the types its repository's verbs take ([entities.md](../../.claude/rules/drizzle/entities.md)) | `kernel/data/chat/chat.table.ts`, `chat.entity.ts`; `kernel/data/relations.ts` | `chats`, `ChatEntity` with `ChatStatement`, what its repository builds its statements from, `relations` |
| repository | `kernel/data/chat/chat.repository.ts`; `kernel/data/file/file.repository.ts` | `ChatRepository` over `DatabaseClient`; `FileRepository` over `S3Bucket` |
| database client and migrations | `kernel/data/database.client.ts`, `kernel/data/data-migrations.ts` | `DatabaseClient`, over the `PgClient` in the context ([database.md](database.md)), with the client's layer for each host: `layerClientFromUrl(url)`, a process's pool for its life, and `layerClientFromAurora(aurora)`, a Lambda's `PgClient` and `SqlClient` over Alchemy's `RDS.Connect` to the cluster the effect declares, on the database its static `databaseName` names, checking the certificate as its static `ssl` decides, a pool per invocation |
| database tools any app could use | `packages/db/` | `Transaction`, with its doubles `Transaction.layerTest` and `layerTestAround(…)`, `DbClient` (the client's factory), `DbColumn` (the shared columns), `Keyed`, `DbFilter`, `DbQuery` (a query's failure as its `SqlError`) |
| a service's where as its repository's filter; the orders a read sorts by | `kernel/data/data-where.ts`, `data-entity-order.ts` | `Where`, `EntityOrder` |
| the queues: raw bodies by name, a message's class with its queue, and typed messages over them | `packages/aws/queue/queue.ts`, `queue-message.ts`, `message-queue.ts`, `sqs-event.ts` | `Queue`, `send(name, body)`, which the host provides (`layerFromUrls` by URLs, `layerFromConfig` by one `Config` of them, over the SQS client, which a process builds by `layerClient`, floci's `WORKAROUND` once; `layerFromBinding`, each queue by the effect that declares it, over Alchemy's `SQS.SendMessage`), `Queue.poll`, a process's loop over a queue by URL, its batches handed to a `consume` and deleted after, and `Queue.subscribe`, a Lambda's, Alchemy's event source; `QueueMessage`, the base of a message's class, a `Schema.TaggedClass` with its static `queue` (`name`, `visibilityTimeout`, `maxReceiveCount`); `MessageQueue.group(id, [...])`, a module's messages, and `MessageQueue.contract([...])`, the app's groups, as `HttpApiGroup` and `HttpApi`, with its queues' `names`; `MessageQueue.byQueue(messages, build)`, a value per message by its queue's name, every name a key; `MessageQueue.of(group)`, a module's send, a refusal logged under the message's fields; `MessageQueue.handlers(group, (handlers) => …, { services })`, the group's handlers Layer over the services they read, one handler per message by tsc, as `HttpApiBuilder.group` with its services provided, and `MessageQueue.consumers(group)`, the consumers by queue name it provides; `MessageQueue.poll(contract, queueUrls)`, which requires every group's handlers Layer, and `MessageQueue.subscriber(contract, [...])`, which requires a Layer per group of the contract and whose `(message, { queue, layer })` builds the message's group's Layer alone and tsc checks against the leaves the groups leave open, each over a layer built once ([aws.md](aws.md#queues)) |
| codecs whose failed encode or decode is a defect; a model's row coding, a read's rows into the model and a variant's make with its row, whose refused make dies; the id format's schema | `packages/schema/` | `SchemaCodec`, `RowCodec`, `SchemaId.build` |
| HTTP group | `application/http-api/chat/chat.http.ts` | `ChatHttp` (`HttpApiGroup`) |
| a resource's wire shapes | `application/http-api/chat/api-chat.model.ts`, `request/api-request.model.ts` | `ApiChat` (`Chat.json.mapFields(…)`), `ApiRun`, `ApiMessage`; `RequestIssue`, `RequestInvalidError` |
| the API contract: the groups assembled, the middlewares' definitions with the keys they provide; its snapshot | `application/http-api/api.ts`, `identity/identity.middleware.ts`, `request/request.middleware.ts`; `apps/api/openapi.json` | `Api`; `IdentityMiddleware`, which provides identity's `IdentityClaims` under the key `Identity`; `SchemaErrors` |
| a middleware's layer, for a definition the contract holds | `apps/api/identity/identity.layer.ts`, `apps/api/shared/request.layer.ts` | `IdentityMiddlewareLayer`, `SchemaErrorsLayer` |
| use case: an order over modules, or the owner's `AskChatUseCase` inside the chat module | `application/use-cases/chat/ask-chat.use-case.ts` | `AskChatUseCase`, its `ask` over `ChatService`, `AskChatService` and `ChatQueue` |
| api handler | `apps/api/chat/chat.handler.ts` | `ChatHandler` (`HttpApiBuilder.group`) |
| a stack, the composition root, the file the scripts hand the CLI | `runtime/app.stack.ts`, `runtime/app.e2e.stack.ts` | the stack `app-template`, one file for `make app-start` and `make app-deploy`: its state store by the stage's kind (the tree's `.alchemy/` or AWS's store), the database, the chat's queue, then the apps by the shape (`appsByShape`): in `dev` the processes' `Command.Dev`s and `WebSite`, in `local` none, in `stack` and a deploy `WorkerFunction`, `ApiFunction` and `WebSite` over the api's Function URL, and in `dev` and `local` `AppEnvResource.write`, the processes' settings in `.alchemy/app.env`; the stack `app-template-e2e`, the e2e run's cluster, `E2eDatabase`, an `AuroraDatabase` of the app's database name with no migrations |
| a template, what knows no app and no module: a kind of resource, named `<Tech><Kind>`, a class factory whose instance is `class <Name> extends <Template>(id, props) {}`, the resource's Effect, its statics what a consumer connects with; the class it builds on | `runtime/templates/aurora-database.template.ts`, `runtime/templates/sqs-queue.template.ts`; `runtime/common/effect-class.ts` | `AuroraDatabase(id, props)`, an Aurora cluster with its network and its master user's secret, the password an `Alchemy.Random` (`AuroraMasterUser.buildSecretString`), returning `url`, the master user's URL (`AuroraMasterUser.buildDatabaseUrl`), and `lambdaEnv`, what a Lambda that connects sets; its instance gives `capacity` and `ssl`, the certificate check, as effects (`runtime/resources/database.resource.ts`: by the stage's mode and kind), and its statics keep `databaseName`, `capacity` and `ssl`, which `DatabaseClient.layerClientFromAurora` reads; `SQSQueue(id, delivery)`, a queue with its dead-letter queue, with `delivery` (visibility and `maxReceiveCount`); `EffectClass`, a class that is an Effect and holds statics, by `Effectable.Prototype`, as Alchemy's `Lambda.Function` class is |
| an instance, one of the app's resources, named for its role in the app (`<Role>`, `<Role><Kind>`): a class on a template or Alchemy's own resource, which the stack and the Lambdas' inits yield | `runtime/resources/database.resource.ts`, `runtime/resources/app-queues.resource.ts` | `Database`, the app's Postgres with its migrations, an `AuroraDatabase`, named apart from the kernel's `DatabaseClient`, which a Lambda's file imports beside it; `AppQueues`, `MessageQueue.byQueue(AppQueueMessages, …)`, an `SQSQueue` with its dead-letter queue per queue message, by its queue's name |
| what the stack does with the processes' settings | `runtime/common/app-env.ts` | `AppEnvResource`, the stack's statics over the keys of `AppEnvKey`: `File`, Alchemy's resource of an `AppEnvFile`, a file of `KEY="value"` lines `bun --env-file` reads, and `provider()`, which writes it at mode 0600 on every apply over the platform's `FileSystem` and removes it on delete; `buildPorts(base)`, the api's port, the web's next, then the api's and the worker's inspectors (base + 2, + 3); `write(sources)`, the record of every `AppEnvKey` and the `File` that holds it in `.alchemy/app.env`, returning the record, the ports, the api's address and the path |
| an app as `make app-start MODE=stack` and a deploy run it: a Lambda, its class the file's default export and the file its entry, with its init over `<App>AppLambda`, `<App>App.layer` with its resources provided, and its limits; the web's site | `runtime/apps/api.app.ts`, `runtime/apps/worker.app.ts`, `runtime/apps/web.app.ts` | `ApiFunction`, a `Lambda.Function` serving `ApiAppLambda`, `ApiApp.layer` over the bindings, on its Function URL as a request root (`runAsRequestRoot`), its cookie `Secure` by the stage's kind; `QueueWorkerFunctions`, a `worker-<queue>` `Lambda.Function` per message of `AppQueueMessages`, each running its queue's handler (`WorkerApp.subscribe`) over `WorkerAppLambda`, `WorkerApp.layer` over the database's binding, its timeout a minute below its queue's visibility; the Lambdas share the file, whose default export picks one by `WORKER_QUEUE`, as Alchemy's bootstrap imports a `main`'s default alone; `WebSite`, the one origin by the stage's kind: on a deploy an `AWS.Website.Router` sending `/api/*` to the api without the prefix and the web, an `AWS.Website.EffectUI` attached to it; on a tree's stage the same site as Vite's dev server, given the api's Function URL |
| the web: Vite's config, the page's shell and the server entry of effect's Vite plugin | `apps/web/vite.config.ts`, `apps/web/index.html`, `apps/web/server/main.ts` | `HtmlServerVite.plugin`, which under `vite dev` serves the client's modules from the sources, reloads the page on a save and renders `/` through the server entry, `WebApp.layer` over the shell, and in `vite build` writes the client to `dist/client` and the entry's handler to `dist/server`; `reloadOnServerSave`, the reload on a save of a module only the server imports; `buildApiProxy`, `/api` passed on to the api's address under `make app-start` (its process or its Function URL), its host changed to the target's; a dev server without `API_PROXY_URL` fails, naming `make app-start MODE=local` |
| the settings the stack writes to `.alchemy/app.env` for the processes | `kernel/config/app-env.ts` | `AppEnvKey`, the union of the file's keys, which the stack's record satisfies; `AppEnv`, the `Config` an app reads per key, each static named as its key (`AppEnv.DATABASE_URL`), none for a key the AWS SDK or the web's Vite reads itself; `AppEnv.logSource`, the line a process's entry logs first, the file it read (`APP_ENV_FILE`) or none; `AppEnv.fileName` |
| a stage's kind and the settings the stack and the scripts read of the tree's `.env`; a deploy stage's host under `DOMAIN` | `kernel/config/config-stage.ts` | `AlchemyStageKey`, `STAGE`, `PORT_BASE`, `APP_MODE`, `DOMAIN`, which a record the scripts write satisfies; `AlchemyStage`'s `Config` statics of the same names; `AlchemyStage.buildKind`: `deploy` for `prod` and a pull request's `pr-<n>`, `dev` for any other stage; `AlchemyStage.buildHostName`: the domain for `prod`, `<stage>.<domain>` for `pr-<n>` |
| the scripts' CLI: its root, which provides the services' layers over Bun's, and a file per subcommand with its flags and handler, which reads its input, calls a service and reports, in the folder of what it acts on | `scripts/main.ts`; `scripts/stage/start-app.command.ts`, `scripts/stage/deploy-app.command.ts` | the root command `scripts`; `start-app`, Alchemy's repair then its dev on a tree's stage in a `--mode`, and `deploy-app`, Alchemy's deploy of `prod` or `pr-<n>` |
| the scripts' values with their refusals, and their rules, a class of statics per kind, beside them in the folder of what they act on | `scripts/worktree/worktree.model.ts`, `worktree-policy.ts`, `worktree-setup.ts`, `worktree-state.ts`; `scripts/stage/stage.model.ts`, `stage-policy.ts`, `stage-command.ts` | `Worktree`, `StageName`, `WorktreePolicy`, `WorktreeSetup`, `WorktreeState`; `StageMissingError`, `StageKindError`; `StagePolicy`, which stage kind a command takes; `StageCommand`, the Alchemy commands each script runs on a stage |
| the scripts' services, which read, call the rules and run or write: a folder's beside its commands, one several folders share at the root, named `scripts-<what>` | `scripts/stage/stage.service.ts`, `scripts/stage/alchemy.client.ts`, `scripts/worktree/worktree.service.ts`; `scripts/scripts-program.service.ts` | `StageService`, the stage a script runs on, the flag's or the tree's `.env`'s, whose name Alchemy checks, and its `dev`, `deploy`, `reset` and `testE2e`; `AlchemyClient`, one command of Alchemy's CLI on a stage; `WorktreeService`, a worktree's set-up, the tree a removal may take, and its removal; `ProgramService`, a program run in the foreground, its exit code the script's, or read for its stdout |
| what a Lambda runs, its leaves built on the settings they read; an app as a process, its layer over the settings the stack writes to `.alchemy/app.env`; the web's pages | `apps/api/api.layer.ts`, `apps/worker/worker.layer.ts`; `apps/api/api.main.ts`, `apps/worker/worker.main.ts`; `apps/web/web.layer.ts` | `WebApp.layer`, the web's pages, effect/ui's `layerHttp` over `WebRoute`, in the `document` its caller passes; `ApiApp` and `WorkerApp`, each app's class: `layer`, the app over its services and the leaves alike on every host (the assistant over the runtime's `fetch`, `LOG_LEVEL`), leaving open what the host provides: the `Queue`, the database's client, the HTTP platform and `SecureCookie`; `layerProcess`, that layer over the settings the stack writes, which the api's process entry serves with Bun's server; `WorkerApp.pollProcess`, the worker's process run: `QUEUE_URLS`, the SQS client and `MessageQueue.poll(AppQueueMessages, …)` over every group's handlers (`AppQueueHandlers`) and `layerProcess` built once, which the worker's process entry runs in a scope; `WorkerApp.subscribe`, a Lambda's: one queue's handler on its event source; `ApiRoutesLayer`, the routes, each handler group over the services it reads, their leaves left open; `ApiLeavesLayer`, those leaves: Postgres's repositories, the transaction, the chat's message queue and Bun's crypto; `WorkerLeavesLayer`, the leaves in Postgres the worker's handler groups leave open: the repositories and the transaction; the clients and assistant left open, which the e2e stand builds on |
| the page, an `effect/ui` component the server renders and the browser hydrates, and the browser's entry; a browser feature, a component whose query runs in the browser only | `apps/web/app/web-page.ts`, `apps/web/app/web-route.ts`, `apps/web/app/main.ts`; `apps/web/features/health/health-panel.ts` | `WebPage`; `WebRoute`, its one route, which the server resolves and the browser hydrates with (`Router.props`); `HealthPanel`, provided `{ server: false }`, over the `GetHealth` query |
| the web's client, which calls the api under `/api` on the page's own origin; the api's route there, one value the client, Vite's proxy and the deploy's Router read | `apps/web/shared/api.generated.ts`, `apps/web/shared/api.client.ts`; `packages/ui/ui-api-route.ts` | `Api`, `ApiClient`; `apiRoute`, its `prefix`, the paths a router sends to the api, as a glob (`pattern`) and as a regular expression (`match`), and the `rewrite` that takes the prefix off |
| test fixture: sample values and the functions that build them, plain data with no `Effect` to run and no layer | `application/chat/__tests__/testing/chat.test-fixture.ts`; `packages/testing/clock.test-fixture.ts` | `chat`, `chatId`; `epoch` |
| test util: a function tests and test layers call (an assertion, a predicate, a builder of a value, a stream or an error, an effect on the e2e run's floci), building no layer and doubling no service | `application/chat/__tests__/testing/chat.test-util.ts`; `packages/aws/__tests__/testing/e2e/bucket.test-util.ts` | `holdCall`; `deleteBucket` |
| test fake: one service's stateful fake, returning its handle with its layer; a plain double is the `layerTest` static of its class | `application/chat/__tests__/testing/chat-assistant.test-fake.ts`; `packages/aws/queue/__tests__/testing/queue.test-fake.ts` | `recordChatAssistant()`; `recordMessages(…)` |
| test layer: a unit's real services over mocks and fakes, or a client on the e2e run's floci | `application/chat/__tests__/testing/chat.test-layer.ts`; `kernel/data/__tests__/testing/e2e/database.test-layer.ts` | `layerChatTest(…)`; `DatabaseClientTest` |
| test setup: an e2e run's vitest `globalSetup`, standing up what the run shares and providing its address | `runtime/__tests__/testing/e2e/e2e.test-setup.ts` | its default export |

**An app has one class and two hosts that mirror each other.** `apps/<app>/<app>.layer.ts`
holds `<App>App`: `layer`, what runs on every host, leaving open what only a host knows, and
`layerProcess`, that layer over the settings the stack writes (`AppEnv.<KEY>` of
`kernel/config`); `WorkerApp` also holds `pollProcess`, the worker's process run, its poll over
`layerProcess`. `apps/<app>/<app>.main.ts`, the process's entry, adds what a process's root owns:
the line that says where its settings come from (`AppEnv.logSource`), the api's Bun's server and
the launch, the worker's the scope and the runtime.
`runtime/apps/<app>.app.ts`, the Lambda's entry, provides `layer` over
Alchemy's bindings to the resources of `runtime/resources/` (`<App>AppLambda`). Each provides the
same tags through a static of the same class, the one a process reads by URL and the one a Lambda
reads by binding ([aws.md › The local stand-in](aws.md#the-local-stand-in)):

| Leaf | The process (`<App>App.layerProcess`, `WorkerApp.pollProcess`, `api.main.ts`) | The Lambda (`runtime/apps/<app>.app.ts`) |
|---|---|---|
| the queues' send (api) | `Queue.layerFromConfig(AppEnv.QUEUE_URLS)` | `Queue.layerFromBinding(AppQueues)` |
| the database's client | `DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL)` | `DatabaseClient.layerClientFromAurora(Database)` |
| the queues' receive (worker) | `MessageQueue.poll(AppQueueMessages, queueUrls)` over every group's handlers Layer (`AppQueueHandlers`), every queue | `MessageQueue.subscriber(AppQueueMessages, AppQueueHandlers)(message, { queue, layer })`, a Lambda per queue over its group's handlers Layer alone |
| the HTTP server (api) | `BunHttpServer.layerConfig({ port: AppEnv.PORT })` | the Function URL, `Http.Platform` |
| `SecureCookie` (api) | `false`: Vite serves http | by the stage's kind |

`runtime/templates/` holds the resources' templates, each a kind of resource named `<Tech><Kind>`
(`AuroraDatabase`), and `runtime/resources/` their instances, each named for its role in the app
(`Database`). `runtime/common/` holds what else knows no app: `EffectClass`, the templates' base,
`CurrentStage.pick`, the row of a table by the stage's kind, and `AppEnvResource`, whose statics
are the env file's resource (`File`, `provider`), the ports (`buildPorts`) and the record the
stack writes (`write`), its keys checked against `AppEnvKey`, as each key an app reads through
`AppEnv` is.

Every store folder of `kernel/data`, and every layer of a module, has an `index.ts` barrel, and
each module's own `index.ts` re-exports its layers. The
file suffixes and the naming verbs: [naming.md](../../.claude/rules/design/naming.md) and
[naming-symbols.md](../../.claude/rules/design/naming-symbols.md).

## Where tests live

What goes where, which support a test may import and what runs on what:
[tooling.md › Tests](tooling.md#tests). Why:
[Tests in their folders](decisions.md#tests-in-their-folders).

## A use case

Every use case lives in `application/use-cases/<module>/<verb>-<object>.use-case.ts`, whichever
modules it touches: an order over modules, holding the transaction their writes share. It composes
the modules' services and model rules and holds nothing else: a rule, a read or a write stays in its
module's models and services, and an order over one module's services, with their transaction and
their sends, is that module's `<Verb><Model>Service` ([composition.md › Where a change
goes](../../.claude/rules/design/composition.md#where-a-change-goes)), save the owner's `AskChatUseCase`,
which adds an entry's own steps to one service's call: the read of the chat `AskChatService.ask`
takes, and the event a new chat raises ([Use cases above the
modules](decisions.md#use-cases-above-the-modules)). When a flow becomes one and how it orders its
writes: [use-cases.md](../../.claude/rules/design/use-cases.md) and
[writes-and-sends.md](../../.claude/rules/design/writes-and-sends.md). One that spans modules has
the same shape as one that does not:

```ts
// application/use-cases/order/place-order.use-case.ts
export class PlaceOrderUseCase extends Context.Service<
  PlaceOrderUseCase,
  {
    /**
     * Places an active customer's order, its total reserved on the customer's credit; an inactive
     * customer fails `CustomerInactiveError`.
     */
    readonly place: (
      customerId: CustomerId,
      lines: OrderLines,
    ) => Effect.Effect<Order, CustomerInactiveError>
  }
>()('@app-template/application/use-cases/order/PlaceOrderUseCase', {
  make: Effect.gen(function* () {
    const customers = yield* CustomerService   // the customer module
    const orders = yield* OrderService         // the order module
    const transaction = yield* Transaction

    const place = Effect.fn('PlaceOrderUseCase.place')(function* (
      customerId: CustomerId,
      lines: OrderLines,
    ) {
      yield* customers.requireActive(customerId) // the customer's rule, called
      // the writes of both modules commit together or not at all
      return yield* Effect.gen(function* () {
        const order = yield* orders.place(customerId, lines)
        yield* customers.reserveCredit(customerId, order.total)
        return order
      }).pipe(transaction.run)
    })

    return { place }
  }),
}) {}
```

- **It is a service, its method's type its `Shape`'s.** A handler yields it and calls its method
  as it calls a domain service's, and what the handler hands the result to checks what it fails
  with: an endpoint's error list, or `handlers.handle` of `MessageQueue.handlers`, whose
  handler's `never` makes a queue's handler end every failure; its layers are statics on the class
  ([effect/layers.md](../../.claude/rules/effect/layers.md)), and the process provides them.
  Decision: [Use cases as services](decisions.md#use-cases-as-services).
- **A rule another module owns is called, never copied.** The order module may read the
  customer's row itself, but whether a customer may order is the customer module's rule, so the
  use case calls it. How to tell one rule from two that only look alike:
  [modules.md › Another module's rule copied](../../.claude/rules/design/modules.md#another-modules-rule-copied).
  Decision: [Records open, rules called](decisions.md#records-open-rules-called).
- **A module reacts to another's write only by an event.** A flow with an order or one
  transaction over modules runs synchronously in one use case; a job carries work its sender asks
  for and settles, and an event a fact any module's handler in the worker may listen to (a user's
  message, which the reply hears; a chat's first, which the title hears). Decision:
  [Use cases above the modules](decisions.md#use-cases-above-the-modules).

## Add a new entity

An entity is the data layer's record; its model is the module's. Follow the files of `chat` from the
data outward, write each test before its code and run `make check` after each step. `<entity>` is
the kebab name (`document`), `<Name>` the Pascal one of the data layer's names, `<Model>` the
model's. A new module starts with its entry ([Add a module](#add-a-module)), which the model's
imports need.

1. **The data.** `kernel/data/<store>/`, a store's folder (messages share `chat/`):
   `<entity>.table.ts` (the table), `<entity>.entity.ts` (`<Name>Entity` with its `Where` and
   `Set`), `<entity>.repository.ts` (`<Name>Repository` over `DatabaseClient`), and an `index.ts`, re-exported
   by `kernel/data/index.ts`; the table in `kernel/data/relations.ts` when a relational query
   reads or nests it ([database.md › Repositories](database.md#repositories)); the repository's
   layer is provided by the `layer` of the service that reads it
   ([layers.md](../../.claude/rules/effect/layers.md)); the one `init` migration regenerated
   ([database.md](database.md#migrations)). What a table and an entity may import and declare:
   [kernel/CLAUDE.md](../../kernel/CLAUDE.md).
   Ownership is a field of the `<Name>EntityWhere` the reads take, so a record of another owner
   reads as absent, never a check after the read. Test the repository on `DatabaseClientTest`, every
   guard the database adds included; the unit tests above it mock it
   ([tooling.md › Tests](tooling.md#tests)).
2. **The model.** `application/<module>/domain/`: `<entity>.util.ts` (its id), `<entity>.model.ts`
   (a `Model.Class`, its fields by `.claude/rules/drizzle/models.md`, its rules in a class per kind
   beside it, `<entity>-policy.ts`, which read no clock; a limit, a pattern or an enum's values
   declared on its side, never imported from its table, [Checks kept in the
   tables](decisions.md#checks-kept-in-the-tables); each stored value declared as its row holds it,
   so the model is its row's codec and needs no mapper, [database.md › Entities and
   models](database.md#entities-and-models); its errors in the same file, `ChatNotFoundError`
   (`Schema.TaggedError`), one that reaches the wire carrying its status,
   `{ httpApiStatus: <code> }`, [application/CLAUDE.md](../../application/CLAUDE.md)), each with
   its unit test.
3. **The service.** `application/<module>/services/<entity>.service.ts`: `<Model>Service` over the
   repository, coding its rows through `RowCodec` over the model (`RowCodec.decodeOne(<Model>)`,
   `RowCodec.makeInsert(<Model>)`), the one owner every handler goes through, tested over mocks of the
   repositories it calls, and
   provided by its `layerNoDeps` in the handler group that reads it, its repository among the
   api's leaves, `ApiLeavesLayer`
   ([decision](decisions.md#handler-groups-provide-their-services)). The layers' barrels re-export
   the new files. A purpose the service was not made for comes later as a service composed over it,
   never as an edit of it ([Composition: wrap or compose](decisions.md#composition-wrap-or-compose)).
4. **The flows.** An order over the module's services, their transaction or their sends is its
   `<Verb><Model>Service`; an order over modules is a [use case](#a-use-case); a queue
   message's handling is ended by its handler, which the worker runs.
   A message joins its module's `infrastructure/<module>-queue.messages.ts` and its list there
   ([aws.md › Adding a resource](aws.md#adding-a-resource)), its send
   ([database.md › The sends](database.md#the-sends)) and its handler in
   `apps/worker/queues/<module>/<message>.handler.ts`, entered by its class in
   `<Module>QueueHandlers`, the services it reads provided in the worker's layer; tsc asks for
   the handler, and the queue, its Lambda and its URL are derived.
5. **The boundary.** A group in `application/http-api/<entity>/<entity>.http.ts` over the
   domain's ids, models and errors, each error with the status its class carries, a wire shape
   only where it differs from the model, in `api-<entity>.model.ts` beside it
   ([application/CLAUDE.md](../../application/CLAUDE.md)), added to `Api`
   in `application/http-api/api.ts`, in the first `.add(…)` when its every endpoint needs a user,
   else in the second, with `.middleware(IdentityMiddleware)` on each endpoint that needs one,
   since the middleware reaches only the groups added before it; its
   handler in `apps/api/<entity>/<entity>.handler.ts`, with a mapper in
   `apps/api/<entity>/<entity>.mapper.ts` only where the wire adds a field, which the handler
   pipes on what it returns, the handler added to `ApiRoutesLayer`; then `make api-snapshot`. Test only
   what HTTP adds, on the api test layer; a new module's journey case goes in a file of its own on
   `StandTest`. A browser feature calls it from `apps/web/features/<entity>/` through the web's
   `ApiClient`, as `<group><Endpoint>`.

A new entity in existing workspaces usually needs no new dependency; an undeclared one fails
`make typecheck` with TS2307 ([tooling.md › Add a dependency](tooling.md#add-a-dependency)).

## Add a store's client

The data layer names the client it needs; an app's layer builds it on the settings it reads from
`Config`, or leaves it to the host where only the host knows it, as the database's pool, which a
Lambda's init builds over Alchemy's binding, one per invocation. Decision:
[Clients from the context](decisions.md#clients-from-the-context).

```ts
// kernel/data: the repository asks the context for the client
make: Effect.gen(function* () { const client = yield* <Client>; return { … } })
// a process: the app's layer over the settings the stack writes
static readonly layerProcess = <App>App.layer.pipe(Layer.provide(<Client>.layerClientFromUrl(AppEnv.<STORE>_URL)))
// a Lambda's init: the same layer over the binding's static, the resource passed from runtime/
<App>App.layer.pipe(Layer.provide(<Client>.layerClientFrom<Resource>(<Resource>)))
```

1. **The client** is a generic package (`packages/<store>`) or an Effect library; it takes its
   settings as options, or as `Config` values its caller names (`layerConfig`), never a key of
   its own.
2. **The data layer** takes its service from the context in the repository's `make`, and
   imports nothing of the rest of the kernel ([Dependency rules](#dependency-rules)).
3. **The settings** the app's `layerProcess` reads from `Config` where it builds the client, a
   value two places read a `Config` of `kernel/config`.
4. **A Lambda's entry provides the client** over Alchemy's binding to the store, the binding's
   layer a static of the client's class beside the process's (`DatabaseClient.layerClientFromAurora`
   over `RDS.Connect`, `Queue.layerFromBinding` over `SQS.SendMessage`), the resource
   declared in `runtime/` and passed as an argument: the binding grants the Lambda the store and
   hands it the address where it runs, and the client connects on an invocation's first call, as
   Alchemy's `SQL.PostgresLayer` does. The class imports Alchemy by a file's subpath
   (`@alchemy.run/aws/RDS/Connect`); an app imports none
   ([decision](decisions.md#one-class-per-client-every-hosts-layer)).
5. **The e2e harness,** in the part's e2e support ([tooling.md › Tests](tooling.md#tests)),
   provides a client of the test's own (a database, a bucket) the same way `DatabaseClientTest` and
   `layerS3BucketTest` do; `runtime/` declares the store on the stack ([aws.md](aws.md)).

## Add a module

A module is a folder `application/<module>/` of the `@app-template/application` workspace,
imported as `@app-template/application/<module>`; its contract, once another module needs it,
the folder `application/<module>/contract/`, behind an entry of its own.
Decision: [Modules by capability](decisions.md#modules-by-capability).

1. **The entry.** `application/<module>/index.ts` re-exports each layer's barrel, never the
   contract's, which re-exports domain files the domain's barrel already gives; in
   `application/package.json`, an `exports` entry `./<module>` and the alias `#<module>/*`, and
   once it has test support that support's entry and alias
   ([tooling.md › Tests](tooling.md#tests)), as chat's; once it sends queue messages,
   `./<module>/queue-messages` and its group in the app's lists
   ([aws.md › Adding a resource](aws.md#adding-a-resource)). The folder's one `tsconfig.json`
   project already includes it, and `bun install` links nothing new.
2. **No Biome override.** The overrides and the plugin already match a new module; a layer of a
   new name passes every ban but the plugin's
   ([Guards are configuration](decisions.md#guards-are-configuration)). One exception: a
   `<Verb><Model>Service` that sends its module's queue messages or asks its `.llm` file gets an
   override of its own, its path excluded from the services' override
   (`.misc/lint/biome.base.json`), as the chat's ask, reply and title services have.
3. **A contract** is a folder `contract/` with an `index.ts` that exports by name, from the
   module's `domain/` files, each id, model, error or group a wire shape reads that a reader
   outside the module takes, never `export *` nor `domain/index.ts`, exported as its own,
   `./<module>/contract` in `application/package.json`, the one path the other modules' `domain/`
   and the API contract may import; the `application/*/contract/**` override already covers it.
   Decision:
   [Module contracts](decisions.md#module-contracts).
4. **The workspaces that import it** declare `@app-template/application` in their `package.json`;
   the browser is none: the `apps/web/**` override and its manifest refuse the module with no
   edit.
5. **The docs.** The glossary gains the module's words; `decisions.md` a decision if the cut is
   one ([Decisions recorded in one page](decisions.md#decisions-recorded-in-one-page)).

## Boundary guards

Each import rule of [Dependency rules](#dependency-rules) is held once, by the guard that can see
it; what no guard sees, review refuses
([modules.md](../../.claude/rules/design/modules.md),
[module-imports.md](../../.claude/rules/design/module-imports.md), and
[handlers.md](../../.claude/rules/design/handlers.md) for a handler). Decision:
[Guards are configuration](decisions.md#guards-are-configuration).

| Guard | Catches | Reports |
|---|---|---|
| Biome `noRestrictedImports`, one `overrides` entry per layer in `.misc/lint/biome.base.json`, covering the layer's tests (the services' and the domain's tests: one each) | the ✗ of each row whose *Refused by* names its glob, by part and by imported name, test support aside in the tests; a layer that points outward inside a module; any workspace in an entry of `application/`; the decision named in the message | `make lint`, `pre-commit`, CI |
| the GritQL plugin `biome-imports.grit`, which reads the part (`application/<module>`, `kernel/<part>`, `packages/<package>`) and the ring (`apps/<app>`, `runtime`) from the file's path | another part's `#<part>/…`, `#kernel/<part>/…` or `#testing/<part>/…` file, in an import, an `export … from`, an `import()` in code or in a type, a `require()`, a `require.resolve()` or `import.meta.resolve()`, or a `vi` loader (`vi.mock`, `vi.importActual`, …), a template literal included; any relative path; the workspaces the rows whose *Refused by* names it refuse, even when the manifest declares them | the same |
| Biome `noImportCycles` | a cycle of value imports: two files, two modules, a kernel part and one that imports it, a module and its own entry | the same |
| the isolated linker with `tsc -b` | an import of a workspace the importer's `package.json` does not declare: the TS2307 cells of [Dependency rules](#dependency-rules) | TS2307 in `make typecheck` and at runtime |
| `composite` project references (`rootDir: "."`), one project per workspace | a path that reaches into an unreferenced workspace's files; a cycle of references between workspaces | TS6059 / TS6307 / TS6202 in `make typecheck` |

Why each rule sits with its guard, and what that costs:
[Guards are configuration](decisions.md#guards-are-configuration). Symptoms and fixes:
[tooling.md › Troubleshooting](tooling.md#troubleshooting).

`apps/web` imports only `packages/ui` and its generated client, which imports only `effect`,
so a server import reaches the browser only through `packages/ui` growing one, which no guard
sees: a check of what the browser's bundle holds is the web framework's work
([The API contract in the api](decisions.md#the-api-contract-in-the-api)).

### Known gaps

The import forms below break an import rule and pass every import guard, so only review refuses
them:

- **A type import inside an expression in web client code.** `export type X =
  import('@app-template/packages/db').Transaction` in `app/`, `features/` or
  `shared/` passes Biome's `noRestrictedImports`, which does not see `import()` inside a type,
  and `tsc -b`, because web declares `@app-template/packages` for `ui`. The type is erased, so
  nothing reaches the browser, but the client then depends on the shape of server code.
- **A namespace import of an entry.** `import * as Data from '@app-template/kernel/data'` where
  only its stores are allowed passes every ban by name (`importNamePattern` sees no name);
  `Data.<Name>` then reaches what the names were refused for.
- **A runtime module or third-party package in a module's `domain/`.** `node:crypto` or any npm
  package passes the domain guard, which bans only workspaces and `@effect/*`. `Bun.env` passes
  too; `make typecheck` refuses `Date.now`, `new Date`, `crypto.randomUUID`, `fetch` and
  `process.env` anywhere in `application/`.
- **A test's needs in a layer's source, a test file outside a layer.** A layer's override covers
  its tests, save the services' and the domain's, whose tests have one each, so `@effect/vitest`
  and a `/testing` entry pass in the source of every other layer too. A module's test support
  (`application/<module>/__tests__/testing/`) serves several layers and keeps no list, and the
  data layer's tests and e2e sit outside its override, so `@app-template/kernel/llm` passes
  there; `tsc -b` too, as the folder's manifest declares the kernel.
- **A specifier the plugin cannot read.** `biome-imports.grit` reads a literal in the forms
  [Boundary guards](#boundary-guards) lists; one built at runtime (`import(name)`, a string
  joined at runtime) or handed to another loader passes it. In `packages/` it then reaches any
  workspace the one manifest declares, elsewhere another part's file.
