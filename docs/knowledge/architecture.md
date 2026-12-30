# Architecture

How the code is cut and how to extend it: its shape, what may import what and the guard
that refuses the rest, which box a new piece of logic goes in by DDD's terms, where tests live,
the shape of a use case, and the checklists to add an entity, a database's, bucket's or queue's
client or a module. This page is written for a person and binds no agent: what binds lives in
each folder's `CLAUDE.md` and in `.claude/rules/`, each rule with its Purpose, the reason it
holds; the reason for a past choice is the `Decision:` paragraph of the commit that made it.

The owner's goal for the architecture: a flexible system, robust to change and to bugs, composed
for extension and decades of support, where coupling stays low and each kind of code has one box,
known imports and callers, and one way to extend it; domain-driven design written in Effect's
forms.

## The shape

`domain/` is the root of everything that knows this app, and the rest extends it: the modules'
flows, the API contract, the interfaces and the processes. The tools lie beneath it and beside it:
`packages/` knows no app; `application/core/kernel/`, the tables and the configured clients, knows
no model. An import goes down this picture, never up, and the two sides of `application/`, the
backend's `core/` and the interfaces' `ui/`, never import each other:

```text
              the backend                         the interfaces
process       apps/server   apps/workers          apps/web
                   │ queues/                       │
                   ▼                               ▼
application/  core/modules/ ──▶ core/kernel/      ui/headless/ ──▶ ui/modules/ ──▶ ui/kernel/
                   │                                                 │              │
contract           │     apps/server ──▶ api/rest ◀──────────────────┼──────────────┘
                   ▼                        │                        │
root          domain/ ◀─────────────────────┴────────────────────────┘
tools         packages/, beside it application/core/packages/ and application/ui/packages/
```

Two cuts cross here:

- **The horizontal one, by layer**, is the picture's rows, and the folders of the root follow it, by
  side and layer: a manifest or a `tsc` project can then refuse an import from below to above.
- **The vertical one, by module**, runs inside each layer: `chat` is a folder of the same name in
  `domain/core/`, `application/core/modules/core/`, `api/rest/`, `application/core/queues/`,
  `apps/server/` and the interfaces' folders; `git ls-files ':(glob)**/chat/**' ':!repos'` lists
  them, its tables in `application/core/kernel/data/` too (usage's are under `llm`).

Inside a module's folder the cut is by model in `domain/` and by kind of code elsewhere. What each
part holds:

- **The data**, `application/core/kernel/data`, the one source of truth over the database and the
  bucket: `DatabaseClient` over every table and relation, the migrations, and the bucket's
  repository in the data layer's own types; a table's repository lives in the module that writes it,
  in its `infra/data/`. It takes its clients from the context.
- **The domain**, `domain/`, which reads no other part but `packages/schema`, and which the behaviour,
  the API contract and the interfaces read, a process of the backend through them, the data not:
  each module's models, errors, pure rules and the utils they share, in a folder of its own,
  `domain/<type>/<module>/`, with one light entry, its `index.ts`
  ([domain/CLAUDE.md](../../domain/CLAUDE.md)).
- **The behaviour**, `application/core/modules/`: the modules, each in the folder of its subdomain
  type, `core/`, `supporting/` or `generic/` ([Subdomain types](#subdomain-types)), and, above them,
  a use case per flow over modules,
  `application/core/modules/use-cases/<verb>-<object>.use-case.ts`, none yet ([A use
  case](#a-use-case)). A module is cut as `chat` is, the layout a new module takes, over its folder
  of the same name in `domain/`: its `use-cases/` a class per command; its `controllers/` a class
  per actor, for the reads and the plain acts; its `services/` the classes with I/O of a role, each
  named for it; its `infra/` the repositories (`data/`), its events and a queue's class per event
  (`queues/`), the services over a client (`adapters/`, the chat's assistant) and its settings
  (`settings/`)
  ([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way));
  at its root, the module's public surface: `index.ts`, its entry, re-exporting the services another
  part calls
  ([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)).
- **The boundary**, which is no layer but what touches the world outside the process, wherever it
  sits: the kernel's
  settings and language model's client (`/config`, `/llm`), each module's
  `infra/queues/` and `infra/adapters/`, and the apps, thin entry points that assemble the layers
  and provide the clients, with `application/core/queues` beside them, the app's list of queues,
  each with its handler in `application/core/queues/<module>/`. What they serve and its callers read
  alike stands over the domain alone, in `api/`: the API contract, `api/rest`, the HTTP groups over
  the modules' models, ids and errors, each group in its module's folder, which the api serves from
  a folder of the same name
  ([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).
- **The interfaces' shared logic**, `application/ui/modules/` and over it
  `application/ui/headless/`, beside the backend, which it calls through `api/` alone: what any
  interface does with the api, the web today, cut as `application/core/modules/` is, in `core/`,
  `supporting/` and `generic/` modules, over `application/ui/kernel/`, the api's client the
  interfaces share, and beside `application/ui/packages/`, their settings and the look of every web.
  A module holds its models with their checks and the repositories that read them from the api's
  answers in `modules/`, which knows no `effect/ui`; its queries and commands, which are its use
  cases, a screen's state with no view and the texts that say it in `headless/`; an interface is its
  host, as a process is the backend's: it gives what the place it runs in has, adds its views and
  starts up. Of `application/core/` they take nothing, so no service and no table comes into the
  browser: the api they reach by its contract, and a module's ids, statuses, checks and policies
  they take from `domain/`, as the backend does
  ([application/ui/CLAUDE.md](../../application/ui/CLAUDE.md),
  [application/ui/modules/CLAUDE.md](../../application/ui/modules/CLAUDE.md),
  [application/ui/headless/CLAUDE.md](../../application/ui/headless/CLAUDE.md)).

`packages/*`, and `application/core/packages/*` for the backend alone, hold generic tools,
configured by their caller, that know no app. `runtime/` is the Alchemy stack: the database and the
queues, and the processes it runs over them ([aws.md](aws.md)). `scripts/` is the task layer, one
Effect CLI the `Makefile` calls, which runs Alchemy's CLI as a child process. What each part and
layer may import: [Dependency rules](#dependency-rules).

`application/core/` is one workspace, `@app-template/core`, and `application/ui/` another,
`@app-template/ui`: each folder in one, a layer, is a `tsconfig.json` project of its own, and each
module, a kernel part and a package in a layer is reached by its `index.ts`.
`domain/` is a workspace of its own, `@app-template/domain`, whose manifest lists `packages`,
`effect` and `type-fest`: a part of the kernel, a table, a service or a library in it is refused by
`tsc` (TS2307), and so are a global of Bun or Node and a `node:` module (TS2591, TS2868), as its
`tsconfig.json` loads no types of theirs; so is `api/`, `@app-template/api`, over `domain` and
`effect` alone. The `e2e/system` test app runs both app layers in one test process, starts no
process of its own, and nothing imports it.

## Dependency rules

Each row lists what its code may import (✓ allowed, ✗ refused), and the last column the guard
that refuses the row's ✗, each guard described in [Boundary guards](#boundary-guards):

| From ↓ / may import → | another module | a model entry | `use-cases` | `application/core/kernel/data` | rest of `application/core/kernel` | `packages/*` | Refused by |
|---|---|---|---|---|---|---|---|
| `domain/`, a module's folder | ✗ | ✓ | ✗ | ✗ | ✗ | `schema`; `testing` in its tests only | TS2307, a workspace but `packages`, and a library but `effect` and `type-fest` (a type of one of the root's tools, `import/no-restricted-paths`); TS2591 and TS2868, a global of Bun or Node and a `node:` module; `import/no-restricted-paths`, a package but `schema`, a file behind another module's entry and a module of a less stable type; review, an import of `bun` |
| a module's `services/`, `use-cases/` and `controllers/`, and its `infra/settings/` | ✗; another module's entry only | ✓ | ✗ | ✓, but `DatabaseClient` | `/llm/model` only, which loads no client | `schema`, `db`'s `DbTransaction` alone, and `config`'s `ConfigToggle` for a setting | `import/no-restricted-paths`, a file behind another module's entry and, but in `infra/settings/`, a part of the kernel but `/data` and `/llm/model`, and `aws/queue`; review, the rest of the ✗ |
| a module's `infra/queues/` and `infra/adapters/` | ✗, its own entry too | ✓ | ✗ | ✓ | ✓ | ✓ | `import/no-restricted-paths`, a file behind another module's entry; `import/no-cycle` on a cycle, else review |
| a module's `index.ts`, its entry | ✗; of its module only its services, use cases, controllers, settings and adapters (`infra/adapters/`), never a file of the domain or a queue | ✗ | ✗ | ✗ | ✗ | ✗ | `import/no-restricted-paths`, the kernel, a package, a file behind another module's entry and a module of a less stable type; review, the rest of the ✗ |
| `use-cases`, which the first use case creates | ✓, every layer; `/testing` in its tests only | ✓ | — | its tests only | `/llm/model`'s errors only | ✓ | review |
| `application/core/kernel/data` | ✗ | ✗ | ✗ | — | ✗ | ✓ | TS6307, a module, `use-cases`; `import/no-restricted-paths`, a part of the kernel, `domain/` |
| rest of `application/core/kernel` | ✗ | ✗ | ✗ | ✓, but in `/config` | ✓, the parts below it | ✓ | TS6307, a module, `use-cases`; `import/no-restricted-paths`, `domain/`, and any part in `/config`; in the others one above or beside: `import/no-cycle` on a cycle, else review |
| `packages/*`, `application/core/packages/*` | ✗ | ✗ | ✗ | ✗ | ✗ | ✓, the ones below it | TS2307, any workspace in `packages/*`; in `application/core/packages/*` TS6307, a folder above it, and `import/no-restricted-paths`, `domain/`; `import/no-restricted-paths`, a package above `schema` or `config`; `db` and `aws` in each other, or a package but `schema` in `testing`: `import/no-cycle` on a cycle, else review |
| `apps/server` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓; and the API contract, `application/core/queues` | TS2307, a module's files, another app and `runtime` |
| `api/`, the API contract | ✗ | ✓ | ✗ | ✗ | ✗ | ✗; no app | TS2307, any workspace but `domain`, and a library but `effect` (a type of one of the root's tools, `import/no-restricted-paths`); TS2591 and TS2868, a global of Bun or Node and a `node:` module; review, an import of `bun` and a module's model its entry re-exports |
| `application/core/queues`, the app's queues with their handlers | ✓, a module's entry and `/queues` | ✓ | ✗ | ✗ | `/config` only | `aws/queue` only; no app | TS2307, an app; review, the rest of the ✗ |
| `apps/workers` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓; and `application/core/queues` | TS2307, a module's files, another app and `runtime` |
| `application/ui/modules/` | ✗ | ✓, a module's ids, statuses and checks | ✗ | ✗, it has `application/ui/kernel` | ✗ | ✗; and the entries of `application/ui/kernel`, and in `infra/` the API contract | TS2307, any workspace but `domain`, `api` and `packages`; TS6307, `application/ui/headless` and `application/ui/packages`; `import/no-restricted-paths`, `packages/`, a file behind another module's entry; the rest of its zones in [Boundary guards](#boundary-guards); review, a Node or Bun built-in, another name of the domain's entry, and a name of `domain/` or of the contract re-exported |
| `application/ui/headless/` | ✗ | ✓, as in `application/ui/modules/` | ✗ | ✗, it has `application/ui/kernel` | ✗ | ✗; and the entries of `application/ui/modules` and `application/ui/kernel` | TS2307, any workspace but `domain`, `api` and `packages`; TS6307, `application/ui/packages`; `import/no-restricted-paths`, `api/`, `packages/`, in `core/` a file behind another module's entry, the order of its folders and the rest of its zones in [Boundary guards](#boundary-guards); review, a Node or Bun built-in and another name of the domain's entry |
| `application/ui/kernel/` | ✗ | ✗ | ✗ | ✗ | ✗ | ✗; and the API contract | TS2307, any workspace but `domain`, `api` and `packages`; TS6307, another folder of `application/ui`; `import/no-restricted-paths`, `domain/`, `packages/`, outside `bootstrap/web` a library but `effect`, `effect/ui` and `bootstrap/web` itself; review, a Node or Bun built-in |
| `application/ui/packages/` | ✗ | ✗ | ✗ | ✗ | ✗ | `config` only, never its `/writer` | TS2307, any workspace but `domain`, `api` and `packages`; TS6307, another folder of `application/ui`; `import/no-restricted-paths`, `domain/`, `api/`, a package but `config`, `config/writer`, `effect/ui` outside `web-kit`, and `config` and `web-kit` in each other; review, a Node or Bun built-in |
| `apps/web` | ✗ | ✓, as in `application/ui/modules/` | ✗ | ✗ | ✗ | ✗; and the entries of `application/ui/headless`, `application/ui/modules`, `application/ui/kernel` and `application/ui/packages` | `import/no-restricted-paths`, the order of its folders in [Boundary guards](#boundary-guards); TS2307, any other workspace, and a file behind an entry of those; review, another name of the domain's entry |
| `runtime`, the stack's static graph: `runtime/app.stack.ts`, `runtime/resources/`, `runtime/templates/`, `runtime/common/`, `runtime/apps/web.app.ts`, `runtime/apps/api-deadline.ts` | ✗ | ✗ | ✗ | `/migrations` only | `/config`: the settings | `config`; `aws/queue`; `application/core/queues` and the `/config` of `application/ui/packages/` alone | TS2307, an undeclared workspace and a subpath an entry's `exports` lack; `import/no-restricted-paths`, `application/core/modules` and of `application/ui` all but `packages/`; review, the rest of the ✗ |
| `runtime`, a Lambda's entry: `runtime/apps/server.app.ts`, `runtime/apps/workers.app.ts` | ✗ | ✗ | ✗ | `DatabaseClient` | `/config` | ✓; and `application/core/queues`, the entries of `apps/server` and `apps/workers`, their `layer.ts`, never another Lambda's class | the same; review, the kernel's names |
| `e2e/system` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓; and the API contract, its and the api's `./testing`, `application/core/queues` | the apps' `exports`, their `./testing` only |
| `scripts` | `usage`'s entry, lazily in the command that refreshes the prices alone | `usage`'s, for its types | ✗ | `DatabaseClient`, lazily in that command alone | `/config` only | ✓ | TS2307, any workspace but `domain`, `application/core` and `packages`; `import/no-restricted-paths`, `application/core/packages` and `application/core/queues`; review, the rest of the ✗ |

- **Inside a module** the layers point inward too, each over the domain: `infra/` imports none of the
  module's other folders, `services/` it, `use-cases/` those two, `controllers/` those and
  `use-cases/`; what each folder may take:
  [application/core/modules/CLAUDE.md](../../application/core/modules/CLAUDE.md). A module reaches
  its own files through `#<module>/…`, never its entry. In `domain/` a module takes another through
  that one's entry (`#<module>`), and in `application/core/modules/` its layers take the names of
  another module's entry or model entry; the zones of `import/no-restricted-paths` hold the order of
  the layers and both of these, but for a layer above taken through the module's own entry, which
  `import/no-cycle` refuses on a cycle of values and review otherwise
  ([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)).
- **The apps** never import each other or `runtime`; the api and the workers take
  `application/core/queues`:
  [dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way).
  `runtime`, where the apps run, imports the app's queues, the interfaces' settings
  (`application/ui/packages/`) and the apps' entries in its Lambdas' entries alone
  (`runtime/apps/<app>.app.ts`), which build on `<App>App.layer`, never `layerProcess`; the stack
  loads those files by `import()` in the Lambda shapes alone, so a save of an app's file re-plans
  nothing in `dev`. The processes' entries, `apps/<app>/<app>.main.ts`, it names by path and never
  imports. What a handler may call and import:
  [transport-stays-in-the-handler](../../.claude/rules/principles/flows.md#transport-stays-in-the-handler).
- **Alchemy below `runtime`** only by a file's subpath, inside a static of a client's class in
  `application/core/kernel` or `application/core/packages`, a resource as an argument; never in
  `application/core/modules`, by a lint zone, or an app, whose manifest declares none (TS2307); what
  may come in:
  [layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service).
- **The API contract's groups take the domain's schemas** through the modules' model entries, and
  the contract is read through its entry by the api, which serves it, and by
  `application/ui/kernel/api-client`, whose client is built from it, by a repository of
  `application/ui/modules/`, for its errors, and through its `/testing` by the e2e's client; the web
  takes it through `application/ui/kernel/` and `application/ui/modules/` alone. **A module's folder
  in `domain/` imports only `effect`, `packages/schema`, for the id schema, the tagged union of
  models and the field a variant never fills, and another module's entry** (and `type-fest` for
  types), never the kernel, as it declares its values itself
  ([one-source-per-fact](../../.claude/rules/principles/simplicity.md#one-source-per-fact)); neither
  it nor a module's `services/` import an `@effect/*` package
  ([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).
- **A dependency on a module's model entry counts as one on the module**, so two modules that
  import each other's entries form a cycle, refused by review where no tool sees it
  ([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).
- **A ✓ is permission, not a declaration.** The dependency must also be in the importer's
  `package.json`, or the isolated linker and `tsc -b` refuse it. A package imports only the
  packages below it.
- **The kernel's parts are ordered.** `/config` and `/data` are at the bottom, and `/data`
  imports no other part. `/llm` sits above them and imports `/config` through its entry.
  `bun lint`'s `import/no-cycle` refuses a cycle of parts, and its
  `import/no-restricted-paths` an import of another part in `/config` and in
  `application/core/kernel/data`'s source; review alone refuses `/llm` reaching a file behind
  `/config`'s entry, or a new part importing one beside it, the `/llm` entry say
  ([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).
- **Tests** and the support they may import: [tooling.md › Tests](tooling.md#tests).

## The context map

Which module takes which today: a map of what is, not a permission. A module may take any other
through its entry, its model entry (`@app-template/domain/<module>`) or, in its tests, `/testing`
([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)),
never in a cycle
([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).

Each edge is a relation of DDD's context map, in the words of
[glossary.md › Architecture language](glossary.md#architecture-language):

| Edge | Kind | What crosses it |
|---|---|---|
| `chat` → `usage` | open-host service | the metering of chat's model calls and, before a create, an ask or a retry, the checks of a user's limit and of the global budget, in usage's published language: an owner, a purpose, a model, each check's refusal (429) |
| `identity` → `user` | customer–supplier | `UserReader`, a user by its credential, and `RegisterUserUseCase`, a registration, shaped for identity's need |
| `chat` → `user`, `usage` → `user` | conformist | `UserId` alone, as user declares it |

Usage reads the kernel's language-model calls through an anti-corruption layer of its own:
`UserLlmUsageMeter` decodes each request's usage as the client gives it (`LlmRequestUsage`, a model
and a stop reason as strings) into usage's `LlmUsage`, so no word of the client reaches usage's
model.

The use cases will take any module ([A use case](#a-use-case)), and the app's list of queues,
`application/core/queues`, takes any module's `/queues`.

## Subdomain types

A module sits in the folder named by its subdomain type, DDD's core, supporting or generic
subdomain as the guide sorts them
([types of subdomains](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#types-of-subdomains)):
`core/`, `supporting/` or `generic/`, in `domain/` and in `application/core/modules/` alike. How a
new module's is picked: [Add a module](#add-a-module). Each part of what the app does, and its
subdomain type:

| Subdomain | Module | Subdomain type |
|---|---|---|
| A conversation: the ask, the reply and its Run, the context, the title | `chat` | core |
| A user's spend on the language model and its limit | `usage` | supporting |
| The price catalogue, read from the vendor's page | `usage` | supporting |
| The user directory | `user` | generic |
| Recognising a user by a credential | `identity` | generic |
| Language-model access, file storage | `application/core/kernel/llm`, `application/core/kernel/data/file` | generic |

The conversation is the product; the price catalogue is glue the app writes, so supporting, not
generic; recognising a user is generic, and the user directory goes with it. A subdomain and a
module need not be one to one: `usage` hosts both metering and the price catalogue, and
language-model access has no module, only a client in `application/core/kernel/llm` and a translator
in each module that calls it. A type is revisited when the product starts to compete on it (a plan
or tier sold on the limit moves `usage` toward core).

The subdomain type sets the stable direction of an import, held by `import/no-restricted-paths`: a
module depends on one of a type at least as stable as its own, generic, then supporting, then core
([depend-toward-stability](../../.claude/rules/principles/module-edges.md#depend-toward-stability)).
Whatever the direction, a module takes another only through its entry
([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)),
never in a cycle
([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).
A specifier names no subdomain type (`@app-template/domain/<module>`,
`@app-template/core/<module>`, `#<module>/…`): the `package.json` of `domain/` and of
`application/core/` maps it to the folder, so a module whose subdomain type changes moves
its folders and their lines there, those of `application/ui/` with them, and no import.

## Aggregates and building blocks

Which box a new piece of logic goes in, by DDD's terms as the Software Architecture Guild's guide
uses them ([domains](https://software-architecture-guild.com/guide/architecture/domains/),
[boundaries](https://software-architecture-guild.com/guide/architecture/boundaries/)), each word
defined in [glossary.md › Architecture language](glossary.md#architecture-language).

An aggregate is the records that must never disagree, even for a moment, and so commit together;
it is kept to what that invariant covers and holds any other stored record by its id
([other-aggregate-held-by-its-id](../../.claude/rules/principles/records.md#other-aggregate-held-by-its-id)).
A rule across
aggregates (a user's active Runs over all their chats, a user's spend over a period) is no
invariant of either: it is a check over a read before the flow, and a brief overshoot by a
concurrent flow is accepted ([database.md › Guards](database.md#guards)).

| Module | Records, an aggregate's root first | Its invariants | The one way in for its writes |
|---|---|---|---|
| `chat` | `Chat`, with `Message` and `Run` | one active Run per chat; a chat never created without its first message; a user message never stored without its Run; a Run `completed` only with its reply | `CreateChatUseCase` writes a new Chat with its Message and Run; `AskMessageUseCase`, `RetryMessageUseCase` and `ReplyToMessageUseCase` write Message and Run, a Run's move by its factory and `RunRepository.update`; `CancelRunUseCase` writes a Run's `cancelled`; `UserChatController`, `TitleChatUseCase` and the reply's cut the chat's own fields |
| `user` | `User`, with its credential | a user never stored without its credential | `RegisterUserUseCase` |
| `usage` | each `LlmUsage`, each `LlmPrice` | none across rows: a usage is appended alone | the meter, through `LlmUsageRepository.insert`; `RefreshLlmPriceUseCase` |

| DDD's block | Our unit | Its box |
|---|---|---|
| Value object | a brand, a struct, literals, an unstored `Schema.Class` | `<model>/<model>.model.ts` of the module's folder in `domain/`, an id in `<model>.util.ts` |
| Entity | a stored `Model.Class` | `<model>/<model>.model.ts` there |
| Aggregate | chat's models in the table above, each command's writes ordered by its use case | `domain/` and `use-cases/` |
| Domain service | a rule group, pure but for the id and times of a new record it answers: a combining group, which applies policies and calls factories, named in business words for what it lets be made or for the acts on one model it holds (`RunTransition`); or a group over several records or values that calls no factory, for the value made of them (`ChatCompactionBuilder`) | `<first-model>/` there |
| Repository | `<Name>Repository`, one kind of record, which takes and answers models | `infra/data/` |
| Factory | a static of `<Model>Factory`: a record, new or a copy with a field replaced, by an effect that generates the id and times it is not given (`ChatFactory.buildChat`), or by a pure function handed them (`UserFactory`, usage's); or a move, pure (`RunFactory.moveToStarted`); beside them the effect that generates the id and times alone (`RunFactory.generateFields`) | `domain/` |
| Application service | a use case for a command, a `Controller` for an actor's reads and plain acts, a service of a role | `use-cases/`, `controllers/`, `services/` |
| Domain event | `<Object><PastVerb>`, ids only, sent after the commit | `infra/queues/<module>.events.ts` |
| Read model | a `Schema.Class` a service's totals read builds | `domain/` |
| Anti-corruption layer | an adapter that calls out, or a service that decodes what a client hands over | `infra/adapters/`, `services/` |
| Setting | a `Context.Service` with `layerFromConfig` | `infra/settings/` |

Where the app departs from the guide, on purpose:

- **Rules sit in pure groups beside the model, not in its methods**, so a model is fields alone,
  which the guide calls anemic
  ([business-rule-is-pure](../../.claude/rules/principles/business-rules.md#business-rule-is-pure)).
- **A repository is one kind of record's access**, not a whole aggregate's: the use case of a
  command orders the writes of the aggregate's records, those that belong together in one
  transaction.
- **One data layer for every module**: every table in `application/core/kernel/data`, with foreign
  keys across modules; a module writes only its own records, each kind through its one repository,
  and may read any
  ([one-repository-per-record](../../.claude/rules/principles/records.md#one-repository-per-record)).
- **Only the domain is kept free of infrastructure, the flows are not**: a use case imports its
  repository, queue and adapter themselves, where Clean Architecture puts an interface of the inner
  circle between ([Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)).
  A test swaps them through Effect's context. The cost: a change of a client can reach a flow
  ([no-interface-before-a-second-implementation](../../.claude/rules/principles/module-edges.md#no-interface-before-a-second-implementation)).
- **Every module takes the core's form**, its layout and its rules, whatever its subdomain type:
  the type decides where to invest, not how a module is written.
- **A module of the backend stands in two folders**, `domain/<type>/<module>/` and
  `application/core/modules/<type>/<module>/`, where the guide keeps it in one, so that a manifest,
  not a lint rule, keeps the domain from the layers above it and an interface may read it. The cost:
  most changes of a model touch both.
- **The model entry exports the models themselves**, not shapes made for callers, and beside them
  the rule groups the module's flows call
  ([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)).
- **`kernel` is the platform, not DDD's shared kernel**
  ([domain-lives-in-modules](../../.claude/rules/principles/modules.md#domain-lives-in-modules)).
- **The HTTP layer sits outside the modules**: the API contract,
  `api/rest`, declares its groups over the modules' models.
- **One glossary for the app**, not one per module, as the modules share few words.

Two of the guide's diagrams contradict its text, so nothing here rests on them: the conformist is
drawn with a translating box as the anti-corruption layer is, and the "low coupling" picture keeps a
cycle between modules.

## Imports: `#<path>` vs `@app-template/`

Every import line says where its code lives:

```ts
import { readFileSync } from 'node:fs'                      // Bun and Node built-ins, `bun` too

import { drizzle } from 'drizzle-orm/node-postgres'         // other packages

import { Effect } from 'effect'                             // `effect` and `@effect/*`

import * as AWS from '@alchemy.run/aws'                     // Alchemy

import { UserChatController } from '@app-template/core/chat'  // another workspace's part

import { ChatHandler } from '#server/chat/chat.handler'        // this workspace
```

- **`@app-template/<workspace>/<path>`** reaches a part of another workspace through its `exports`,
  the path its folder's, less what only groups: `modules/`, `kernel/`, `packages/`, a subdomain type
  and the `web/` of `bootstrap/web/`. The parts of a workspace so share one set of names. Each entry
  is an `index.ts` barrel: the kernel one per part (`@app-template/core/data` →
  `application/core/kernel/data/index.ts`, every table and the bucket; its migrations folder alone,
  which the stack applies, behind `@app-template/core/data/migrations`), a package by its folder
  (`@app-template/core/db`), a package's sub-entry by its own (`@app-template/core/aws/queue`,
  `/aws/s3`), a module by its entry (`@app-template/core/<module>` →
  `application/core/modules/<type>/<module>/index.ts`, its exported services), its models by theirs
  (`@app-template/domain/<module>` → `domain/<type>/<module>/index.ts`), a module's queues by theirs
  (`@app-template/core/<module>/queues` →
  `application/core/modules/<type>/<module>/infra/queues/index.ts`, which loads no service, so the
  app's list of queues and the stack read them without the module's entry), each with its test
  support's entries ([tooling.md › Tests](tooling.md#tests)). An entry only re-exports what other
  parts import, never what loads code they do not run (a process's entry, the migration runner,
  Alchemy's test harness), so e2e support sits behind an entry of its own.
- **`#<part>/<path>`** reaches a file of the same part, through the `imports` map in its
  workspace's `package.json` (`"#chat/*": "./modules/core/chat/*.ts"`, `"#server/*": "./*.ts"`), and
  **`#<path>`** the entry of another part of the same workspace, by the path it has outside
  (`#chat`, `#data`), a line of its own there, where `exports` has no say: a kernel part, a
  package or a module reaches another through that one's entry, never its files. Each layer of a
  module keeps its name in the path (`#chat/services/…`). Relative `./` and `../` paths are banned,
  by `bun lint`'s `no-restricted-imports` and `no-restricted-syntax`. A bare `#/` prefix would be
  shorter, but the pinned Bun cannot resolve it.
- **Order** is the six groups above, separated by blank lines, as `[fmt.sortImports]` of
  `bunfig.toml` lists them. `make fmt` sorts them; `make lint` refuses another order.

## Where things live

Using the files of `chat` as the map; what each may import: [Dependency rules](#dependency-rules).

| What | File | Named |
|---|---|---|
| model with its errors, the codec of its own row | `domain/core/chat/chat/chat.model.ts`, `message/message.model.ts` | `Chat`, `Message` (`Model.Class`, [effect-model-variants](../../.claude/rules/data/models.md#effect-model-variants)) |
| a model's rules, a class of statics per kind ([business-rule-is-pure](../../.claude/rules/principles/business-rules.md#business-rule-is-pure)) | `domain/core/chat/run/run-policy.ts`, `run/run-factory.ts`, `message/message-factory.ts` | `RunPolicy`, `RunFactory`, `MessageFactory` |
| util: a model's branded id with its pure text steps and the values several models read, or a pure step its callers share that holds no rule, beside them; what it imports: [name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role) | `domain/core/chat/chat/chat.util.ts`, `message/message.util.ts` | `ChatId`, `MessageId`, `MessageString.isBlank` |
| a rule group over several records or values | `domain/core/chat/chat-llm/chat-compaction-builder.ts` | `ChatCompactionBuilder`, a chat's messages, its context and a usage made into the compaction they call for, statics with no layer |
| a service another module, an app or a script calls, named for its role ([name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role)) | `application/core/modules/core/chat/use-cases/reply-to-message.use-case.ts`, `controllers/user-chat-controller.ts` | `ReplyToMessageUseCase`, the workers' reply; `UserChatController`, a user's chats, their messages and Runs as their owner sees them |
| a module's events | `application/core/modules/core/chat/infra/queues/chat.events.ts` | the events, each a `Schema.TaggedClass` of ids (`UserMessageCreated`, `MessageRetried`, `ChatInitialized`) |
| a module's queues, one per event | `application/core/modules/core/chat/infra/queues/chat.queues.ts` | each a class on `MessageQueue.Class` over its event (`UserMessageCreatedQueue` on `user-message-created`, `MessageRetriedQueue` on `message-retried`, each 15 minutes' visibility; `ChatInitializedQueue` on `chat-initialized`, 2 minutes; 3 deliveries each), each the service of its send, which a service yields in its `make` and the api's root provides |
| a module's queue messages' handlers | `application/core/queues/chat/chat-initialized.handler.ts`, `reply-to-message.handler.ts` | `<Message>Handler.handle`, one message's handling ended in one tail, what it skips and logs, over the module's services through its entry; `ReplyToMessageHandler.handle`, the one handler of both reply messages, `UserMessageCreated` and `MessageRetried`, which ask the same work |
| the app's queues and their handlers | `application/core/queues/app.queues.ts` | `AppQueues = Queues.make(<Queue>, …).handle(…).provide(…)`, every module's queues, each read through its `/queues` entry, which the stack creates the queues, `QUEUE_URLS` and the workers' Lambdas from (`AppQueues.queues`) and the api sends to; `.handle(<Queue>, <handler>)` per queue and `.provide(…)` of the services they read, each by its `layer` ([unit-closes-over-its-own-dependencies](../../.claude/rules/principles/services.md#unit-closes-over-its-own-dependencies)), each queue handled once by tsc; the workers run each pair, a poll or a Lambda per queue |
| service over a client, the module's one assistant, a method per output it asks a language model for (a reply, a summary, a title), holding a language model per output with its request settings and taking each prompt whole from the domain's builder, with its `static layer` and no port in front | `application/core/modules/core/chat/infra/adapters/chat-assistant.llm.ts` | `ChatAssistant`, over the prompts of `ChatPromptBuilder` (`domain/core/chat/chat-llm/`), its reply returning the domain's message text and Run usage; each method piping the kernel's `LlmCall.retry` and `LlmCall.ask` and failing with its `LlmError` ([ai.md](ai.md)) |
| service over a client of an outside page, with the page's parse as a pure static beside it, its `static layer` leaving the `HttpClient` to the host | `application/core/modules/supporting/usage/infra/adapters/llm-price-page.client.ts` | `LlmPricePageClient.read`, the prices Anthropic's pricing page lists, `LlmPricePage.decode(markdown)`, which dies on a cell or a model it cannot read |
| tables, relations: a table with the values its checks declare and its `<Name>Columns`, where a repository types a read's row by it ([database.md](database.md)) ([invariant-held-by-the-database](../../.claude/rules/data/tables.md#invariant-held-by-the-database)) | `application/core/kernel/data/chat/run.table.ts`; `application/core/kernel/data/relations.ts` | `runs`, `RunColumns`, `relations` |
| repository, in the module that writes the table; the bucket's, with its entity, in the kernel | `application/core/modules/generic/user/infra/data/user.repository.ts`; `application/core/modules/supporting/usage/infra/data/llm-usage.repository.ts`; `application/core/modules/core/chat/infra/data/chat.repository.ts`; `application/core/kernel/data/file/file.repository.ts` | `UserRepository` over `DatabaseClient`; `ChatRepository`; `FileRepository` over `S3Bucket` |
| database client and migrations | `application/core/kernel/data/database.client.ts`, `application/core/kernel/data/data-migrations.ts` | `DatabaseClient`, over the `PgClient` in the context ([database.md](database.md)), with the client's layer for each host: `layerClientFromUrl(url)`, a process's pool for its life, and `layerClientFromAurora(aurora)`, a Lambda's `PgClient` and `SqlClient` over Alchemy's `RDS.Connect` to the cluster the effect declares, on the database its static `databaseName` names, checking the certificate as its static `ssl` decides, a pool per invocation |
| database tools any app could use | `application/core/packages/db/` | `DbTransaction`, with its doubles `DbTransaction.layerTest` and `layerTestAround(…)`, `DbClient` (the client's factory), `DbColumn` (the shared columns), `DbFilter`, `DbQuery` (a query's failure as its `SqlError`), `DbUpdate` (a repository's update of one record or a list) |
| a repository's where as Drizzle's filter; the orders a read sorts by | `application/core/kernel/data/data-where.ts`, `data-entity-order.ts` | `Where`, `EntityOrder` |
| the queues: a queue's class with its send, an app's list of queues and its handlers, and the hosts that run them | `application/core/packages/aws/queue/message-queue.ts`, `queues.ts`, `queue-poll.ts`, `sqs-event.ts` | `MessageQueue.Class<Self>()(name, { message, visibilityTimeout, maxReceiveCount })`, a queue's class: the `Context.Service` of its send; `MessageQueue.buildSend` and `buildConsume`, a queue's send over a host's and its run of a handler on a batch; `MessageQueue.layerClientFromConfig(config)`, the SQS client a process builds at the address, region and credentials its config reads (floci's `WORKAROUND` once); `Queues.make(<Queue>, …)`, an app's list: `classes`, the queues in the list's order, `decodeUrls` and the environment's URLs read by the list's names, the hosts' sends `layerSendFromUrls(urls)` and `layerSendFromBinding(declare)` (over Alchemy's `SQS.SendMessage`), and `handle`, which starts `QueueHandlers`, a list of pairs of a queue and its handler (`HandledQueue`): `handle`, `provide`, `map`, each pair, `fromConfig`, the pair a variable names, a pair's `poll(url)`, a process's long poll of its queue (`QueuePoll.poll`, each batch handed to its handler and deleted after), and its `consume(declare, leaves)`, a Lambda's, on Alchemy's event source, the services built once on its init's scope ([aws.md](aws.md#queues)) |
| codecs whose failed encode or decode is a defect; a model's row coding, a read's rows into the model and a variant's make with its row, whose refused make dies; the id format's schema; a tagged union of models; the field a variant of a stored union never fills, and the field an insert alone sets; a new record's id and times, and what an insert of a model takes | `packages/schema/` | `SchemaCodec`, `SchemaRowCodec`, `SchemaId.build`, `SchemaUnion.toTagged`, `SchemaField.Never`, `SchemaField.InsertOnly`, `SchemaModel.generateFields`, `InsertOf` |
| a model as an interface shows it | `application/ui/modules/core/chat/domain/message/message.model.ts` | `UiMessage` (`UserMessage.json.mapFields(…)`), as `ApiMessage` is what of it is sent |
| HTTP group | `api/rest/chat/chat.http.ts` | `ChatHttp` (`HttpApiGroup`) |
| a module's wire shapes; the request's | `api/rest/chat/chat-api.model.ts`; `api/rest/request/request-api.model.ts` | `ApiChat` (`Chat.json.mapFields(…)`), `ApiRun`, `ApiMessage`; `RequestIssue`, `RequestInvalidError` |
| the API contract: the groups assembled, the middlewares' definitions with the keys they provide; its entry, what the api and the interfaces' client read; the client its tests and the e2e send with | `api/rest/api.http.ts`, `api/rest/identity/identity.middleware.ts`, `api/rest/request/request.middleware.ts`; `api/rest/index.ts`; `api/rest/__tests__/testing/rest-api.test-layer.ts` | `Api`; `IdentityMiddleware`, which provides identity's `IdentityClaims` under the key `Identity`; `SchemaErrors`; `ApiClient`, `StrangerApiClient`, `layerApiClientTest` |
| a middleware's layer, in the api's folder named as the contract's that holds the definition | `apps/server/identity/identity-middleware.layer.ts`, `apps/server/request/request-middleware.layer.ts` | `IdentityMiddlewareLayer`, `SchemaErrorsLayer` |
| a module's service another module takes through its entry, one operation that hides the module's inner shape; here a kernel's generic tag extended with the module's owner type | `application/core/modules/supporting/usage/services/user-llm-usage-meter.ts` | `UserLlmUsageMeter`, `LlmUsageMeter.Class` over `UserLlmUsageOwner` (`{ userId, purpose }`), implemented by `LlmUsageMeter.make` over `LlmUsageRepository`, which the chat's use cases bill through |
| api handler | `apps/server/chat/chat.handler.ts` | `ChatHandler` (`HttpApiBuilder.group`) |
| a stack, the composition root, the file the scripts hand the CLI | `runtime/app.stack.ts`, `runtime/app.e2e.stack.ts` | the stack `app-template`, one file for `make app-start` and `make app-deploy`: its state store by the stage's kind (the tree's `.alchemy/` or AWS's), the database, a queue per queue of `AppQueues` (`SQSQueue`), then the apps by the shape (`appsByShape`): in `dev` the processes' `Command.Dev`s and `WebSite`, in `local` none, in `stack` and a deploy `workerFunctions`, `ApiFunction` and `WebSite` over the api's Function URL, and in `dev` and `local` `AppEnvResource.declare`, the processes' settings in `.alchemy/app.env`; the stack `app-template-e2e`, the e2e run's cluster, `E2eDatabase`, an `AuroraDatabase` of the app's database name with no migrations |
| a template, what knows no app and no module: a kind of resource, named `<Tech><Kind>`, a class factory whose instance is `class <Name> extends <Template>(id, props) {}`, the resource's Effect, its statics what a consumer connects with; the class it builds on | `runtime/templates/aurora-database.template.ts`, `sqs-queue.template.ts`, `lambda-worker.template.ts`; `runtime/common/effect-class.ts` | `SQSQueue(queue)`, a queue with its dead-letter queue, from the queue's class, which the stack and a binding call for each queue of `AppQueues`; `LambdaWorker(handled, { main, leaves, env })`, the Lambda `worker-<queue>` that runs a queue's handler on its event source, one message per invocation, its timeout a minute below the queue's visibility, called for each pair of a list of handlers, its queue's name in `WORKER_QUEUE` (`workerQueueKey`), by which its entry picks it; `AuroraDatabase(id, props)`, an Aurora cluster with its network and its master user's secret, the password an `Alchemy.Random` (`AuroraMasterUser.buildSecretString`), returning `url`, the master user's URL (`AuroraMasterUser.buildDatabaseUrl`), and `lambdaEnv`, what a Lambda that connects sets; its instance gives `capacity` and `ssl`, the certificate check, as effects (`runtime/resources/database.resource.ts`: by the stage's mode and kind), and its statics keep `databaseName`, `capacity` and `ssl`, which `DatabaseClient.layerClientFromAurora` reads; `EffectClass`, a class that is an Effect and holds statics, by `Effectable.Prototype`, as Alchemy's `Lambda.Function` class is |
| an instance, one of the app's resources, named for its role in the app (`<Role>`, `<Role><Kind>`): a class on a template or Alchemy's own resource, which the stack and the Lambdas' inits yield | `runtime/resources/database.resource.ts` | `Database`, the app's Postgres with its migrations, an `AuroraDatabase`, named apart from the kernel's `DatabaseClient`, which a Lambda's file imports beside it |
| what the stack does with the processes' settings | `runtime/common/app-env.ts` | `AppEnvResource`, the stack's statics over the fields it writes: `written`, the fields of `AppEnv.written` with the interfaces' of `UiEnv.schema`; `File`, Alchemy's resource of an `AppEnvFile`, a dotenv file `bun --env-file` reads, and `provider()`, which writes it through `ConfigWriter` of `packages/config/writer` on every apply over the platform's `FileSystem` and removes it on delete; `buildPorts(base)`, the api's port, the web's next, then the api's and the workers' inspectors (base + 2, + 3); `declare(sources)`, the record of every field but the operator's key, `ConfigFields.encode(AppEnvResource.written)` of a whole value in one `Output.mapEffect`, and the `File` that holds it in `.alchemy/app.env`, returning the record, the ports, the api's address and the path |
| an app as `make app-start MODE=stack` and a deploy run it: a Lambda, its class the file's default export and the file its entry, with its init over `<App>AppLambda`, `<App>App.layer` with its resources provided, and its limits; the web's site | `runtime/apps/server.app.ts`, `runtime/apps/workers.app.ts`, `runtime/apps/web.app.ts` | `ApiFunction`, a `Lambda.Function` serving `ServerAppLambda`, `ServerApp.layer` over the bindings, on its Function URL as a request root (`runAsRequestRoot`), its cookie `Secure` by the stage's kind; `workerFunctions`, a `LambdaWorker` per queue of `AppQueues`, each running its pair's handler (`AppQueues.map((handled) => LambdaWorker(handled, …))`) over `WorkersAppLambda`, `WorkersApp.layer` over the database's binding; the Lambdas share the file, whose default export builds the one of the queue `WORKER_QUEUE` names, as Alchemy's bootstrap imports a `main`'s default alone; `WebSite`, the web by the stage's kind: on a deploy an `AWS.Website.Router` sending `/api/*` to the api without the prefix and the web, an `AWS.Website.EffectUI` attached to it; on a tree's stage the same site as Vite's dev server, given the api's own address |
| what starts a web, for any web: its Vite config as one plugin, its page on the server and in the browser | `application/ui/kernel/bootstrap/web/web-plugin.util.ts`, `web-server.layer.ts`, `web-browser.layer.ts`, `vite-env.layer.ts` | `webPlugin`; `layerWebServer`, effect/ui's `layerHttp` over the web's `index.html`; `layerWebBrowser`, which hydrates what that rendered, on the browser's router; `ViteEnvLayer`, the settings Vite bakes in, which both give the root, so the server's render needs none in its environment |
| the web: Vite's config, the page's shell and the server entry of effect's Vite plugin | `apps/web/vite.config.ts`, `apps/web/index.html`, `apps/web/app/bootstrap/server.ts` | `webPlugin`, whose `HtmlServerVite.plugin` under `vite dev` serves the client's modules from the sources, reloads the page on a save and renders `/` through the server entry, `layerWebServer` of `Root` over `PagesRoute`, filled into the shell, and in `vite build` writes the client to `dist/client` and the entry's handler to `dist/server`; `reloadOnServerSave`, the reload on a save of a module only the server imports; a start or a build without `VITE_API_URL` fails, naming `make app-start MODE=local` |
| the settings the processes read, from `.alchemy/app.env` the stack writes and the tree's `.env` | `application/core/kernel/config/app-env.ts` | `AppEnv.schema`, the settings, each field named as its key, `AppEnv.written` those the stack writes, every field but the operator's `ANTHROPIC_API_KEY`; `AppEnv.config`, the `Config` an app reads per key (`AppEnv.config.DATABASE_URL`), and `AppEnv.awsClient`, the SQS client's settings; `AppEnv.logSource`, the line a process's entry logs first, the file it read (`APP_ENV_FILE`) or none; `appEnvFileName`, and `appEnvFilePath`, its path from the tree's root |
| the interfaces' settings, from the same file: the api's address, which Vite bakes into the page, and Vite's port | `application/ui/packages/config/ui-env.ts` | `UiEnv.schema`, its two fields, which the stack takes too, to write them, and `UiEnv.config`, the `Config` the web reads per key |
| a stage's kind and the settings the stack and the scripts read of the tree's `.env`; a deploy stage's host under `DOMAIN` | `application/core/kernel/config/config-stage.ts` | `AlchemyStage.schema`, the fields `STAGE`, `PORT_BASE`, `APP_MODE`, `DOMAIN`, each read by `AlchemyStage.config` and named in a message by `AlchemyStage.key`, a narrower record the scripts write declaring its own struct over them (`StageStartEnv`, `StageE2eEnv`, `TreeDotEnv`); `AlchemyStage.buildKind`: `deploy` for `prod` and a pull request's `pr-<n>`, `dev` for any other stage; `AlchemyStage.buildHostName`: the domain for `prod`, `<stage>.<domain>` for `pr-<n>` |
| the scripts' CLI: its root, which provides the services' layers over Bun's, and a file per subcommand with its flags and handler, which reads its input, calls a service and reports, in the folder of what it acts on | `scripts/main.ts`; `scripts/stage/start-app.command.ts`, `scripts/stage/deploy-app.command.ts` | the root command `scripts`; `start-app`, Alchemy's repair then its dev on a tree's stage in a `--mode`, and `deploy-app`, Alchemy's deploy of `prod` or `pr-<n>` |
| the scripts' values with their refusals, and their rules, a class of statics per kind, beside them in the folder of what they act on | `scripts/worktree/worktree.model.ts`, `worktree-policy.ts`, `worktree-setup.ts`, `worktree-state.ts`; `scripts/stage/stage.model.ts`, `stage-policy.ts`, `stage-command.ts` | `Worktree`, `StageName`, `WorktreePolicy`, `WorktreeSetup`, `WorktreeState`; `StageMissingError`, `StageKindError`; `StagePolicy`, which stage kind a command takes; `StageCommand`, the Alchemy commands each script runs on a stage |
| the scripts' services, which read, call the rules and run or write: a folder's beside its commands, one several folders share at the root, named `scripts-<what>` | `scripts/stage/stage.service.ts`, `scripts/stage/alchemy.client.ts`, `scripts/worktree/worktree.service.ts`; `scripts/scripts-program.service.ts` | `StageService`, the stage a script runs on, the flag's or the tree's `.env`'s, whose name Alchemy checks, and its `dev`, `deploy`, `reset` and `testE2e`; `AlchemyClient`, one command of Alchemy's CLI on a stage; `WorktreeService`, a worktree's set-up, the tree a removal may take, and its removal; `ProgramService`, a program run in the foreground, its exit code the script's, or read for its stdout |
| what a Lambda runs, its leaves built on the settings they read; an app as a process, its layer over the settings the stack writes to `.alchemy/app.env` | `apps/server/server.layer.ts`, `apps/workers/workers.layer.ts`; `apps/server/server.main.ts`, `apps/workers/workers.main.ts` | `ServerApp` and `WorkersApp`, each app's class: `layer`, the app over its services and the leaves alike on every host (the assistant over the runtime's `fetch`, `LOG_LEVEL`), leaving open what the host provides: the queues' sends, the database's client, the HTTP platform and `SecureCookie`; `layerProcess`, that layer and `WebCorsLayer`, the web's origin allowed with its cookie, over the settings the stack writes, which the api's process entry serves with Bun's server; `WorkersApp.pollQueues`, every queue's poll in a process, all at once, each at its URL in `AppQueueUrls`, which `apps/workers/workers.main.ts` runs over `layerProcess` built once, `AppQueueUrls.layerFromConfig` and the SQS client, in a scope; `ApiRoutesLayer`, the routes, each handler group over the services it reads, left open; `ApiServicesLayer`, those services by their `layer`; `ApiLeavesLayer`, the platform: the database's client and Bun's crypto; the workers' `WorkersApp.layer` the assistant and the database's client; the pool, the clients and the assistant left to the host, which the e2e stand builds on |
| the web's root, an `effect/ui` component the server renders and the browser hydrates, and the browser's entry; the component over the pages and the routes; the page of a route; a feature of the web, the views over the logics of the modules of `application/ui/headless/` it composes, whose queries and Commands run in the browser only | `apps/web/app/bootstrap/root.component.ts`, `apps/web/app/bootstrap/browser.ts`; `apps/web/pages/pages.component.ts`, `apps/web/pages/pages.route.ts`, `apps/web/pages/identity-gate.component.ts`, `apps/web/pages/api-client-notifier.component.ts`, `apps/web/pages/user-unknown-notifier.component.ts`; `apps/web/pages/home/home.page.ts`, `apps/web/pages/chat/chat.page.ts`; `apps/web/features/chat/chat.component.ts`, `apps/web/features/chat/ask-form.component.ts`, `apps/web/features/identity/identity-recognition.component.ts` | `Root`, which both entries draw and which provides `RootLayer` once over `Pages`, for every feature on a page; `Pages`, which draws the page of the open route and over it its notices; `IdentityGate`, which holds that page back until the api knows the user and says meanwhile what it waits for; `ApiClientNotifier`, which raises a notice as a request is lost, gone by itself; `UserUnknownNotifier`, which raises one that stays at any call refused with a 401; `PagesRoute`, a new chat at `/` and an open one at `/chats/:chatId`, which the server resolves and the browser hydrates with (`Router.props`); `HomePage`, the form that asks in a new chat, which it then opens; `ChatPage`, an open chat, with what stands in place of its messages; `Chat`, provided `{ server: false }`, over the `ListMessages` query; `AskForm`, provided the same way, over `CreateChat` and `AskMessage`; `IdentityRecognition`, provided the same way, which runs `RecogniseIdentity` as the page opens and draws the slot of the state it is in, each filled by `IdentityGate`: the page once the api knows the user |
| an interface's client of the api, built from the contract, `HttpClient` left open; the errors every call can end in beside its own, as the client raises them, one union; the codec by which a repository reads its model from an answer; what became of each request, an event (sent, succeeded, failed with its status) with its method and address, which the client publishes and whoever listens takes by `ApiClient.onRequest`, `onSucceed` and `onFail` | `application/ui/kernel/api-client/api.client.ts`; `api.model.ts`; `api-codec.ts`; `api-client-events.service.ts` | `ApiClient`; `ApiError`; `ApiCodec.decodeOne`, `ApiCodec.decodeMany`; `ApiClientEvent`, `ApiClientEvents` |
| what a module of the interfaces holds: in `application/ui/modules/` the repository over the api's client; in `application/ui/headless/` a read of the api, an act on it, the screen's state with no view, which each interface draws, what the user reads of them, and what a failed call means to them | `application/ui/modules/core/chat/infra/chat.repository.ts`; `application/ui/headless/core/chat/queries/list-messages.query.ts`, `application/ui/headless/core/chat/commands/ask-message.command.ts`; `application/ui/headless/core/chat/logic/chat.logic.ts`, `chat-screen.logic.ts`, `ask-form.logic.ts`, `application/ui/headless/generic/identity/logic/identity-recognition.logic.ts`; `application/ui/headless/core/chat/logic/chat-text.ts`, `application/ui/headless/generic/identity/logic/identity-text.ts`; `application/ui/headless/generic/api-failure/logic/api-failure.logic.ts` | `ChatRepository`, which answers the interface's own models; `ListMessages`, `AskMessage`; `ChatLogic`, which reads the messages again while a reply is to come, `ChatScreenPolicy`, `AskFormLogic`, `IdentityRecognitionLogic`; `ChatText`, `IdentityText`; `ApiFailure`, `ApiFailurePolicy` |
| the web as the host of `application/ui/modules/` and `application/ui/headless/`: what they leave open, closed over the browser, the api's one client, which calls the api at `VITE_API_URL`, the address the stack hands Vite, with the user's cookie | `apps/web/app/bootstrap/root.layer.ts` | `RootLayer` |
| the web's look: the design's tokens, the only colours, sizes and shadows a class names; a piece any feature draws, a view function that knows none, over a part of the kit where it has one | `application/ui/packages/web-kit/styles.css`, which `apps/web/styles.css` imports; `application/ui/packages/web-kit/page-frame.view.ts`, `centered-page.view.ts`, `card.view.ts`, `button.view.ts`, `icon.view.ts`, `spinner.view.ts`, `toasts.view.ts` | the `@theme` of Tailwind; `PageFrame`; `CenteredPage`; `Card`, `InlineAlert`; `Button`, `IconButton`; `Icon`; `Spinner`; `Toasts` |
| test fixture: sample values and the functions that build them, plain data with no `Effect` to run and no layer | `domain/core/chat/__tests__/testing/chat.test-fixture.ts`; `packages/testing/clock.test-fixture.ts` | `chat`, `chatId`; `epoch` |
| test util: a function tests and test layers call (an assertion, a predicate, a builder of a value, a stream or an error, an effect on the e2e run's floci), building no layer and doubling no service | `application/core/modules/core/chat/__tests__/testing/chat.test-util.ts`; `application/core/packages/aws/__tests__/testing/e2e/bucket.test-util.ts` | `holdCall`; `deleteBucket` |
| test fake: one service's stateful fake, returning its handle with its layer; a double that runs the work as it is, or holds the plain value a test hands it, is the `layerTest` static of its class | `application/core/modules/core/chat/__tests__/testing/chat-assistant.test-fake.ts`; `application/core/packages/aws/queue/__tests__/testing/queue.test-fake.ts` | `recordChatAssistant()`; `recordMessages(…)` |
| test layer: a unit's real services over mocks and fakes, or a client on the e2e run's floci | `application/core/modules/core/chat/__tests__/testing/chat.test-layer.ts`; `application/core/kernel/data/__tests__/testing/e2e/database.test-layer.ts` | `layerChatTest(…)`; `DatabaseClientTest` |
| test setup: an e2e run's vitest `globalSetup`, standing up what the run shares and providing its address | `runtime/__tests__/testing/e2e/e2e.test-setup.ts` | its default export |

**An app has one class and two hosts that mirror each other.** `apps/<app>/<app>.layer.ts`
holds `<App>App`: `layer`, what runs on every host, leaving open what only a host knows, and
`layerProcess`, that layer over the settings the stack writes (`AppEnv.config.<KEY>` of
`application/core/kernel/config`); `WorkersApp` also holds `pollQueues`, every queue's poll, each at
its URL in `AppQueueUrls`. `apps/<app>/<app>.main.ts`, the process's entry, adds what a process's
root owns: the line that says where its settings come from (`AppEnv.logSource`), the api's Bun's
server and the launch, the workers' poll of every queue over `layerProcess`, the scope and the
runtime. `runtime/apps/<app>.app.ts`, the Lambda's entry, provides `layer` over Alchemy's bindings
to the resources of `runtime/resources/` (`<App>AppLambda`). Each provides the same tags through a
static of the same class, the one a process reads by URL and the one a Lambda reads by binding
([aws.md › The local stand-in](aws.md#the-local-stand-in)):

| Leaf | The process (`<App>App.layerProcess`, `WorkersApp.pollQueues`, `server.main.ts`) | The Lambda (`runtime/apps/<app>.app.ts`) |
|---|---|---|
| the queues' send (api) | `AppQueues.queues.layerSendFromUrls(urls)`, the URLs from `AppQueueUrls.layerFromConfig`, `AppQueues.queues.decodeUrls(AppEnv.config.QUEUE_URLS)` | `AppQueues.queues.layerSendFromBinding((queue) => SQSQueue(queue))` |
| the database's client | `DatabaseClient.layerClientFromUrl(AppEnv.config.DATABASE_URL)` | `DatabaseClient.layerClientFromAurora(Database)` |
| the queues' receive (worker) | `handled.poll(url)` of each pair of `AppQueues.map`, every queue at once | `LambdaWorker(handled, …)` of each pair of `AppQueues.map`, a Lambda per queue, which runs `handled.consume((queue) => SQSQueue(queue), WorkersAppLambda)` |
| the HTTP server (api) | `BunHttpServer.layerConfig({ port: AppEnv.config.PORT })` | the Function URL, `Http.Platform` |
| `SecureCookie` (api) | `false`: Vite serves http | by the stage's kind |
| `WebCorsLayer` (api), the other origin whose calls may carry the cookie | merged with `ServerApp.layer`, the stack's `WEB_ORIGIN` | none: page and api share one on a deploy |

`runtime/templates/` holds the resources' templates, each a kind of resource named `<Tech><Kind>`
(`AuroraDatabase`), and `runtime/resources/` their instances, each named for its role in the app
(`Database`). `runtime/common/` holds what the rest of `runtime/` shares: `EffectClass`, the
templates' base, `CurrentStage.pick`, the row of a table by the stage's kind, and `projectName`,
which names both stacks. There too sits what the stack does for the apps it runs as processes:
`AppProcess.buildCommand`, the command of each, its inspector on the app's own port, and
`AppEnvResource`, whose statics are the env file's resource (`File`, `provider`), the ports
(`buildPorts`) and the record the stack writes (`declare`), a whole value of its `written`, which
a process reads through `AppEnv.config` and the web through `UiEnv.config`.

Which folder of its module in `domain/` a file sits in:
[files-sit-with-what-changes-with-them](../../.claude/rules/principles/modules.md#files-sit-with-what-changes-with-them).

Every topic folder of `application/core/kernel/data` (`chat/`, `file/`) has an `index.ts` barrel; a
module's layers have none, and its `index.ts` is its entry
([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)).
The file suffixes and the naming verbs:
[name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role) and
[verb-marks-the-kind-of-work](../../.claude/rules/principles/names.md#verb-marks-the-kind-of-work).

## Where tests live

What goes where, which support a test may import and what runs on what:
[tooling.md › Tests](tooling.md#tests). Why:
[test-support-lives-with-its-users](../../.claude/rules/tests/doubles.md#test-support-lives-with-its-users).

## A use case

A use case is one class that runs one command. A module's own sits in its `use-cases/`
(`<verb>-<object>.use-case.ts`): it reads what the command's checks judge, has the domain check it,
writes, in one transaction where the writes belong together, and sends the events; a plain act, one
statement with no rule but a making of its record that decides nothing else, needs none and is its
controller's
([command-runs-in-its-use-case](../../.claude/rules/principles/records.md#command-runs-in-its-use-case)).
A use case over modules sits above them,
`application/core/modules/use-cases/<verb>-<object>.use-case.ts`: an order of two modules' writes,
each module's call committing in its own transaction, none spanning two, every rule, read and write
staying in its module. None runs today, so the folder does not exist: the first creates it with its
export and alias in `application/core/package.json` (`./use-cases`, `#use-cases/*`). When a
flow becomes one and how it orders its writes:
[cross-module-flow-is-one-use-case](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case)
and
[flow-commits-whole-or-writes-nothing](../../.claude/rules/principles/writes.md#flow-commits-whole-or-writes-nothing).
One that spans modules has the same shape as one that does not:

```ts
// application/core/modules/use-cases/place-order.use-case.ts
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
>()('@app-template/application/core/modules/use-cases/PlaceOrderUseCase', {
  make: Effect.gen(function* () {
    const customers = yield* CustomerCredit    // the customer module, through its entry
    const orders = yield* OrderPlacement       // the order module, through its entry

    const place = Effect.fn('PlaceOrderUseCase.place')(function* (
      customerId: CustomerId,
      lines: OrderLines,
    ) {
      yield* customers.requireActive(customerId)              // the customer's rule, called
      const order = yield* orders.place(customerId, lines)    // commits in the order module
      yield* customers.reserveCredit(customerId, order.total) // commits in the customer module
      return order
    })

    return { place }
  }),
}) {}
```

- **It is a service, its method's type its `Shape`'s.** A handler yields it and calls its method as
  it calls a controller's, and what the handler hands the result to checks what it fails with:
  an endpoint's error list, or the queue's handler given to `.handle`, whose `never` error type
  makes it end every failure; its layers are statics on the class
  ([layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service)),
  and the process provides them. Rule:
  [service-only-for-what-the-context-gives](../../.claude/rules/principles/services.md#service-only-for-what-the-context-gives).
- **A rule another module owns is called, never copied.** The order module may read the
  customer's row itself, but whether a customer may order is the customer module's rule, so the
  use case calls it. How to tell one rule from two that only look alike:
  [one-source-per-fact](../../.claude/rules/principles/simplicity.md#one-source-per-fact).
  Rule: [method-applies-its-own-rules](../../.claude/rules/principles/records.md#method-applies-its-own-rules).
- **A module reacts to another's write only by an event.** A flow that orders modules' writes
  runs synchronously in one use case, each module's writes committing in that module's
  transaction, and a check another module answers before a flow is a call from the exported
  service that runs the flow; an
  event states a fact any module's handler in the workers may listen to (a user's message, which
  the reply hears; the first message of a chat created untitled, which the title hears). Rule:
  [cross-module-flow-is-one-use-case](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case).

## Add a new entity

An entity here is a stored record with its model. Follow the files of `chat` from the data outward,
write each test before its code and run `make check` after each step. `<entity>` is the kebab name
(`document`), `<Name>` the Pascal one of the data layer's names, `<Model>` the model's. A new module
starts with its entry ([Add a module](#add-a-module)), which the model's imports need.

1. **The data.** `application/core/kernel/data/<topic>/`, a topic's folder (messages share `chat/`):
   `<entity>.table.ts` (the table) and an `index.ts`, re-exported by
   `application/core/kernel/data/index.ts`; in the module that writes it,
   `application/core/modules/<type>/<module>/infra/data/`: `<entity>.repository.ts`
   (`<Name>Repository` over `DatabaseClient`, which takes and answers the model, coding its rows
   through `SchemaRowCodec`); the table in `application/core/kernel/data/relations.ts` when a
   relational query reads or nests it ([database.md › Repositories](database.md#repositories)); the
   repository's layer is provided by the `layer` of the service that reads it
   ([layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service));
   the one `init` migration regenerated ([database.md](database.md#migrations)). What a table may
   import and declare: [application/core/kernel/CLAUDE.md](../../application/core/kernel/CLAUDE.md).
   Ownership is a field of the `<Model>Where` the reads take, so a record of another owner reads as
   absent, never a check after the read. Test the repository on `DatabaseClientTest`, every guard
   the database adds included; the unit tests above it mock it ([tooling.md ›
   Tests](tooling.md#tests)).
2. **The model.** `domain/<type>/<module>/<entity>/`: `<entity>.util.ts` (its id),
   `<entity>.model.ts` (a `Model.Class`, its fields by `effect-model-variants`, its rules in a class
   per kind beside it, `<entity>-policy.ts` or `<entity>-factory.ts`, which read no clock but for
   a new record's id and times, in the factory; a limit, a pattern or an enum's values declared on
   its side, never imported from its table,
   [one-source-per-fact](../../.claude/rules/principles/simplicity.md#one-source-per-fact); each
   stored value declared as its row holds it, so the model is its row's codec and needs no mapper,
   [database.md › Entities and models](database.md#entities-and-models); its errors in the same
   file, `ChatNotFoundError` (`Schema.TaggedError`), one that reaches the wire carrying its status,
   `{ httpApiStatus: <code> }`, [domain/CLAUDE.md](../../domain/CLAUDE.md)), each with its
   unit test.
3. **The flows.** A command, one that a rule guards or that writes more than one record or sends an
   event, is a [use case](#a-use-case) over the repositories; a read and a plain act are methods of
   the actor's controller
   ([one-unit-per-actor-and-aggregate](../../.claude/rules/principles/flows.md#one-unit-per-actor-and-aggregate)).
   Each has unit tests over mocks of the repositories it calls, and is provided by its `layer`,
   which closes them, in the services the api's routes or the app's queues read (`ApiServicesLayer`,
   `AppQueues`)
   ([unit-closes-over-its-own-dependencies](../../.claude/rules/principles/services.md#unit-closes-over-its-own-dependencies)).
   Whether a behaviour wraps a unit, composes one or is a line of the operation:
   [wrap-or-compose-by-who-needs-it](../../.claude/rules/principles/units.md#wrap-or-compose-by-who-needs-it).
4. **The events.** A queue message's handling is ended by its handler, which the workers run. An
   event joins its module's `infra/queues/<module>.events.ts`, its queue
   `infra/queues/<module>.queues.ts`, both named in the folder's `index.ts`, and `AppQueues`
   ([aws.md › Adding a resource](aws.md#adding-a-resource)), its send ([database.md › The
   sends](database.md#the-sends)) and its handler in
   `application/core/queues/<module>/<message>.handler.ts`, given to its queue in `AppQueues`, the
   services it reads provided there by their `layer`; tsc asks for the handler, and the queue, its
   Lambda and its URL are derived.
5. **The boundary.** The endpoints in its module's group,
   `api/rest/<module>/<module>.http.ts`, a new module's group in a folder of its
   own, over the domain's ids, models and errors, each error with the status its class carries, a
   wire shape only where it differs from the model, in `<module>-api.model.ts` beside it
   ([its CLAUDE.md](../../api/rest/CLAUDE.md)), a new group added to `Api` in
   `api/rest/api.http.ts`, in the first `.add(…)` when its every endpoint needs a
   user, else in the second, with `.middleware(IdentityMiddleware)` on each endpoint that needs one,
   since the middleware reaches only the groups added before it; its handlers in
   `apps/server/<module>/<module>.handler.ts`, a field the wire alone has added in that file, piped
   on what the handler returns, the handler added to `ApiRoutesLayer`. Test
   only what HTTP adds, on the api test layer; a new module's journey case goes in a file of its own
   on `layerStandTest()`. An interface calls it through a query or a command of
   `application/ui/headless/<type>/<module>/`, over the repository of
   `application/ui/modules/<type>/<module>/`, which calls `ApiClient` as `api.<group>.<endpoint>()`;
   the view that shows it sits in `apps/web/features/<feature>/`.

A new entity in existing workspaces usually needs no new dependency; an undeclared one fails
`make typecheck` with TS2307 ([tooling.md › Add a dependency](tooling.md#add-a-dependency)).

## Add a database, bucket or queue client

The data layer names the client it needs; an app's layer builds it on the settings it reads from
`Config`, or leaves it to the host where only the host knows it, as the database's pool, which a
Lambda's init builds over Alchemy's binding, one per invocation. Rule:
[unit-closes-over-its-own-dependencies](../../.claude/rules/principles/services.md#unit-closes-over-its-own-dependencies).

```ts
// application/core/kernel/data: the repository asks the context for the client
make: Effect.gen(function* () { const client = yield* <Client>; return { … } })
// a process: the app's layer over the settings the stack writes
static readonly layerProcess =
<App>App.layer.pipe(Layer.provide(<Client>.layerClientFromUrl(AppEnv.<NAME>_URL)))
// a Lambda's init: the same layer over the binding's static, the resource passed from runtime/
<App>App.layer.pipe(Layer.provide(<Client>.layerClientFrom<Resource>(<Resource>)))
```

1. **The client** is a generic package (`application/core/packages/<client>`) or an Effect library;
   it takes its settings as options, or as `Config` values its caller names (`layerConfig`), never a
   key of its own but a secret only the operator knows, which its construction reads beside a
   variant that takes the value, for tests (`LlmClient.layerClientFromConfig`,
   `layerClientFromKey`).
2. **The data layer** takes its service from the context in the repository's `make`, and
   imports nothing of the rest of the kernel ([Dependency rules](#dependency-rules)).
3. **The settings** the app's `layerProcess` reads from `Config` where it builds the client, a
   value two places read a `Config` of `application/core/kernel/config`.
4. **A Lambda's entry provides the client** over Alchemy's binding to the database, bucket or queue,
   the binding's layer a static of the client's class beside the process's
   (`DatabaseClient.layerClientFromAurora` over `RDS.Connect`, `AppQueues.queues.layerSendFromBinding`
   over `SQS.SendMessage`), the resource declared in `runtime/` and passed as an argument: the
   binding grants the Lambda the resource and hands it the address where it runs, and the client
   connects on an invocation's first call, as Alchemy's `SQL.PostgresLayer` does. The class imports
   Alchemy by a file's subpath (`@alchemy.run/aws/RDS/Connect`); an app imports none
   ([layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service)).
5. **The e2e harness,** in the part's e2e support ([tooling.md › Tests](tooling.md#tests)),
   provides a client of the test's own (a database, a bucket) the same way `DatabaseClientTest` and
   `layerS3BucketTest` do; `runtime/` declares the database or bucket on the stack
   ([aws.md](aws.md)).

## Add a module

A module of the backend is two folders of one type and name: `domain/<type>/<module>/`, its models
and rules, imported as `@app-template/domain/<module>`, and
`application/core/modules/<type>/<module>/`, what it does with them, imported as
`@app-template/core/<module>`, with no subdomain type. Rule:
[domain-lives-in-modules](../../.claude/rules/principles/modules.md#domain-lives-in-modules).

1. **The subdomain type.** Ask the guide's lenses in order; the first yes decides
   ([comparing subdomains](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#comparing-subdomains)):
   1. Competitive advantage: do customers choose the product for it, where it "competes and
      differentiates"? → `core/`, built in-house with a rich domain model.
   2. Solved by the industry in a reusable way: could it be bought or adopted as open source
      (authentication, invoicing, storage)? → `generic/`, integrated behind a clear contract and
      kept replaceable.
   3. Otherwise, "necessary to deliver the service, but not the reason customers choose you" →
      `supporting/`, for which the guide's "good enough" is no lighter form here
      ([Aggregates and building blocks](#aggregates-and-building-blocks)).

   Complexity and volatility are signals, not tests: heavy rules and frequent change often point
   to core, CRUD and slow change to supporting. The sort "is not about 'important vs
   unimportant'" but where to invest. The answer is a row of the table in
   [Subdomain types](#subdomain-types).
2. **The entries.** `application/core/modules/<type>/<module>/index.ts`, its entry, re-exports by
   name the services another part calls, its use cases and controllers among them, with the types
   their methods take, from their files; `domain/<type>/<module>/index.ts`, its model entry,
   re-exports by name each id, model, error or rule group that a reader outside the folder takes; no
   barrel. In the `package.json` of `domain/` and of `application/core/`, an `exports` entry
   `./<module>` and the alias `#<module>/*`, each pointing at the folder, the alias `#<module>` too
   once another part of the workspace reads it, and once it has test support that support's entry
   and alias ([tooling.md › Tests](tooling.md#tests)), as chat's; once it sends queue messages,
   `./<module>/queues` (`infra/queues/index.ts`) and its queues in the app's list,
   `application/core/queues` ([aws.md › Adding a resource](aws.md#adding-a-resource)). Each folder's
   one `tsconfig.json` project already includes it, and `bun install` links nothing new.
3. **A lint line only beside a module of its type.** The zones of `bunfig.toml` take a new module by
   its folders, with no line ([Boundary guards](#boundary-guards)). Where its type already has a
   module, each of the two that the other may import adds a zone, as `user`'s: the other modules of
   the type its `target`, its files but an `index.ts` its `from`; until then review alone keeps one
   to the other's entries
   ([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)).
4. **The workspaces that import it** declare `@app-template/domain` and `@app-template/core`,
   whichever they read, in their `package.json`; the web and what the interfaces share declare
   `domain` alone, and their manifests refuse the module's flows (TS2307) with no edit.
5. **The docs.** The glossary gains the module's words.

## Boundary guards

Each import rule of [Dependency rules](#dependency-rules) is held once, by the guard that can see
it; what no guard sees, review refuses
([domain-lives-in-modules](../../.claude/rules/principles/modules.md#domain-lives-in-modules),
[dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way),
and
[transport-stays-in-the-handler](../../.claude/rules/principles/flows.md#transport-stays-in-the-handler)
for a handler).

| Guard | Catches | Reports |
|---|---|---|
| `bun lint` `no-restricted-imports` and `no-restricted-syntax`, in the `[lint.rules]` of `bunfig.toml` | a `./` or `../` path: in `import` and `export … from` (the first); in `import()`, a type's `import('…')`, `vi.mock` and its kin (the second) | `make lint`, `pre-commit`, CI |
| `bun lint` `no-restricted-imports` and `no-restricted-properties`, `@effect/ai-anthropic` | a client of the language model built outside `application/core/kernel/llm`: `AnthropicClient` of the package, a type import, `import *` and `export … from` too, the package's own paths `/AnthropicClient` and `/Generated`, and `Generated.make`; `LlmClient` and the two tests that ask its client say so by a disable | the same |
| `bun lint` `import/no-cycle` | a cycle of value imports: two files, two modules, a kernel part and one that imports it, a module and its own entry | the same |
| `bun lint` `import/no-restricted-paths`, a zone per line of a `CLAUDE.md` or a rule it holds | a file its folder may not import, by `import`, `import type`, `export … from`, `export *`, `import()` and `require()`: in `application/ui/` and the web, a package other than `packages/config`, and that one's `/writer`; in `application/ui/packages/`, in `web-kit` the settings and `packages/`, and in `config` `web-kit`; in `apps/web`, in a feature another feature, `app/` and a file of `pages/` but the route union, in `pages/` a file of `app/`, in both a file behind a feature's entry, in a feature's `.view` a `.component` of it, in the route union any part of the web, and in a `.page` and a feature effect/ui's kit, which they draw through `web-kit`; in a module, a file of a layer above, a part of the kernel, a package or a library its layer may not take, but what its row above leaves to review, a module of a less stable type, and a file behind another module's entry; in `application/core/` and `application/ui/`, a file behind an entry of a layer below; in `domain/` and `api/`, a library but `effect` and `type-fest`; in `application/ui/`, but in `kernel/bootstrap/`, and in `application/core/queues/` a library but `effect`; in a module of the backend a library but `effect`, `type-fest`, `drizzle-orm` and `@effect/ai-anthropic`; `drizzle-orm` in the kernel but `/data` and in `application/core/packages/` but `db`; an AWS client outside `application/core/packages/aws`; in both kernels and both sides' `packages/`, `domain/`; `api/` in `application/ui/headless/` and `application/ui/packages/`; the root's `packages/` in `application/ui/` but its `packages/`; in `runtime/` the backend's modules and of `application/ui/` all but its `packages/`; in `scripts/` `application/core/packages/` and `application/core/queues/`; in `domain/`, a package but `schema`, a module of a less stable type and a file behind another module's entry; in `application/core/kernel/`, another part in `/config` and in `/data` (whose tests take `/config`), a queue in `/data`, and in a table a file of the data layer but a table; in `packages/`, in `schema` and in `config` a package above it, `testing` in its tests aside; test support in production code, `use-cases` aside; in `application/ui/modules/`, a file behind another module's entry, the API contract in a module's folder but `infra/`, in `domain/` another folder of a module and a file of `application/ui/kernel/` but its models, in `infra/` and `services/` a layer above them; in `application/ui/headless/`, a file behind another module's entry, in `queries/` and `commands/` a layer above them, and any subfolder of effect/ui (a renderer, its kit, its test drivers); effect/ui in `application/ui/modules/`, in `application/ui/kernel/` but its `bootstrap/web/` and in `application/ui/packages/` but its `web-kit/`; `application/ui/kernel/bootstrap/web/` in `application/ui/modules/`, in `application/ui/headless/` and in the kernel's other parts, in a web's `app/`, `pages/`, `features/` and `kit/` and in the part itself its `webPlugin`, and there, `app/bootstrap/server.ts` aside, and in `vite.config.ts` its `layerWebServer`; and `/testing/e2e` in a unit test | the same |
| `bun lint` `better-tailwindcss/*`, on the `.ts` files of the web and of `web-kit` | a class Tailwind does not know from `apps/web/styles.css`, a colour, a text size, a font, a radius or a shadow written by hand (`bg-[#fff]`), two classes that set one property, a class name put together of parts; it reads the strings in a call of `.class` and in a constant named `…Look` or `…Looks`, and passes a class held by another name or returned by a function, one in a list joined inside `.class`, one set by `.attr('class', …)`, and two `.class` calls on one element that conflict | the same |
| `bun lint` `import/no-extraneous-dependencies` | a value import of one of the root's `devDependencies` that the importer's `package.json` does not list (any other package it does not list is TS2307), and of a workspace's own devDependency outside its tests and a tool's config | the same |
| the isolated linker with `tsc -b` | an import of a workspace the importer's `package.json` does not declare: the TS2307 cells of [Dependency rules](#dependency-rules) | TS2307 in `make typecheck` and at runtime |
| `composite` project references (`rootDir: "."`), one project per workspace, and per folder of `application/core/` and `application/ui/` | an import by `#` of a folder of the same workspace that the importer's does not reference, and a path into an unreferenced workspace's files; a cycle of references between workspaces | TS6059 / TS6307 / TS6202 in `make typecheck` |

Every guard is configuration of a tool the repo has, never test code of its own: a fitness test is
code to keep, and drifts, and a rule held once, by the one tool that can see it, stays read. Beside
them, `make typecheck` refuses `Date.now`, `new Date`, `crypto.randomUUID`, `fetch` and
`process.env` in every folder but tests, and in the tests of `domain/`, `application/core/modules/`,
`api/`, `application/core/queues/` and `application/ui/`, too.
Symptoms and fixes: [tooling.md › Troubleshooting](tooling.md#troubleshooting).

The page of `apps/web` is built, beside its own files, from `application/ui/headless/`,
`application/ui/modules/`, `application/ui/kernel/`, `application/ui/packages/`, the API contract,
the domain's modules that the contract and the interfaces take, `packages/schema` and
`packages/config`, which its settings are built with, and of the libraries from `effect` alone. The
manifests of `domain/`, `api/` and `application/ui/` refuse a
service, a table and the kernel there; a server import still reaches the browser through one of
those packages growing one, and no guard sees it: a check of what the browser's bundle holds is the
web framework's work. No zone sees a type written `import('…')` in an expression, an `import x =
require('…')`, typed or not, an `import()` of a template literal, a `vi.mock`, a Node or Bun
built-in, or which names an import takes (`DbTransaction` alone of `application/core/packages/db`);
an undeclared workspace or library resolves to no file, so TS2307 refuses it and no zone does, but
for what another folder of `application/core/` or `application/ui/` takes, as the one manifest
lists it (a zone refuses it, that same `import('…')` aside), and
for the root's `devDependencies`, which every workspace resolves and
`import/no-extraneous-dependencies` refuses in a value import, an `import type` of one passing but
in `domain/` and `api/`.
