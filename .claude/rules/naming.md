---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming and imports

## Files

`kebab-case`, `<name>.<role>.ts` with one suffix of the table, `<name>` singular like its folder; a
new suffix is a row added here first. A file whose role no row names is `<owner>-<what>.ts`, the
owner being its package's, kernel part's or app's name, or its sub-entry's (a folder with its own
`index.ts`; a model's, in a module; never a layer folder), unless its name as it stands already is
its owner's name or the kebab form of the one name it exports, or a name its tool writes or reads;
entries (`index.ts`, `main.ts`, a process's `layer.ts`), `<tool>.config.ts` and `*.generated.ts`
keep theirs. What each role holds and may import, with this app's files of each:
[architecture.md › Where things live](../../docs/knowledge/architecture.md#where-things-live).

| Suffix | Holds | Where |
|---|---|---|
| `.model` | a concept's schemas and the errors its rules fail with, a file per value they act on; its rules in `<model>-<kind>.ts`, one group each ([models.md](models.md)) · `api-<resource>.model.ts`: a resource's wire shapes · the errors a kernel part fails with | `domain/`, `scripts/<topic>/` · `application/http-api/<resource>/` · a kernel part, behind an entry of its own |
| `.util` | `<model>.util.ts`: the model's branded id and the utils its module shares, importing only `effect`, `packages/schema` and other utils | `domain/` |
| `.port` | a service the domain declares to reach outside, with the values it takes and returns | `domain/` |
| `.service` | `<model>.service.ts`, `<aspect>-<model>.service.ts` composed over it, `<operation>.service.ts` for one of no model | `services/`, `scripts/`; a package's or kernel part's takes its role's (`.client`, `.sender`) |
| `.use-case` | `<verb>-<object>.use-case.ts`: one use case | `application/use-cases/<module>/` |
| `.queue` · `.llm` | `<model>.queue.ts`: the queues' definitions, jobs, events, an `<Event>Queue` sender per queue listed in `<Model>Queues`, and `<Model>Queue`, their sends · `<model>-assistant.llm.ts`: the module's one `<Model>Assistant`, a method per output asked of a language model, its prompts the statics of `<Model>AssistantPrompt` | `infrastructure/` |
| `.table` · `.entity` · `.repository` | a table with any it alone owns (drizzle-kit reads `*/*.table.ts`) · `<Name>Entity`, its verbs' types and what its repository builds on ([repositories.md](repositories.md#a-deep-repository)) · one store's access | `kernel/data/<store>/` |
| `.client` | a client of one external system, or the layer that builds it | a package or its sub-entry, an app, `kernel/data`, a kernel part, `scripts/<topic>/` |
| `.sender` | the queue's send | `packages/aws/queue` |
| `.http` | a resource's `HttpApiGroup` | `application/http-api/<resource>/` |
| `.middleware` | `<name>.middleware.ts`: the definitions of the API contract's middlewares and the keys they provide | `application/http-api/<resource>/` |
| `.mapper` | a model's wire shape, where it differs | `apps/api/<resource>/` |
| `.handler` | a resource's handlers, of its endpoints, its jobs or the events it listens to · `<event>.handler.ts`: one event's handler, `<Event>Handler.handle` | `apps/api/<resource>/`, `apps/worker/<resource>/` · `apps/worker/<module>/handlers/` |
| `.stack` · `.resource` | `<name>.stack.ts`: an Alchemy stack, the composition root of its resources and Lambdas, which the scripts pass the CLI with `-c` · `<concern>.resource.ts`: the stack's declarations of one concern's resources, which its root yields, and the app contracts' layers over their bindings, `<Service>FromBindings` | `runtime/` · `runtime/resources/` |
| `.function` · `.init` · `.settings` · `.host` | `<name>.function.ts`: a Lambda, its class the file's default export, `export default class`, with its init, which provides the app's stores and clients, and its props; `<app>.function.ts`, in a folder of Lambdas, their registry, which the stack yields, with no default export · `<name>.init.ts`: the init and props several Lambdas share, or their factory · `<app>.settings.ts`: the settings an app reads, by their variables' names, and the `ConfigProvider` layer over them, which its process and its Lambdas take, importing no Lambda and no app · `<app>.host.ts`: an app run on the host as a process of its own, its entry, over leaves and settings read from its environment | `runtime/functions/`, `runtime/functions/<app>/` · `runtime/functions/<app>/` · `runtime/settings/` · `runtime/host/` |
| `.layer` | the layers of services another workspace declares (the API contract's middlewares), each `<Service>Layer` | an app |
| `.command` | `<command>.command.ts`: one subcommand of the scripts' CLI, its flags and its handler, named for the command (`<verb>-<object>`, or its verb alone), in the folder of what it acts on; what it reads, checks or calls, its topic's values, rules and services, takes the rows above (`<topic>.model.ts`, `<topic>-<kind>.ts`, `<topic>.service.ts`) beside it, and one several folders use is `scripts-<what>` at the root | `scripts/<topic>/` |
| `.test` · `.e2e` | a unit test · a test on the e2e run's floci, each named for its source | `__tests__/` · `__e2e__/`, `apps/e2e` |
| `.test-fixture` · `.test-util` | sample values, plain data · a helper, building no layer and doubling nothing | `__tests__/testing/` |
| `.test-fake` · `.test-layer` · `.test-setup` | one service's double · the layer a test provides · the e2e run's `globalSetup` | `__tests__/testing/`, `e2e/` for e2e support |

## Symbols

- Types are `PascalCase` `<Name><Role>`: `<Model><Problem>Error`, a port's `<Port><Problem>Error`,
  `<Model>Service` (`<Aspect><Model>Service` composed over it) or, for one operation of no model,
  that operation; the last grouping before a handler or use case is `<Verb><Model>Service`, its
  main method `<verb>`, the verb it names, any other named for its own act in the model's words.
- A domain service's method types an object it takes from its model: new or changed fields are a
  variant (`typeof Order.jsonCreate.Type`, `typeof Order.jsonUpdate.Type`), a where the model's one
  `<Model>Where`, which a method narrows in place (`SetRequired<OrderWhere, 'customerId'>`, a
  `Pick`). Only what neither gives is a type of its own, `<Model><Method>` with the argument's
  role when the method takes two (`OrderCreate`, `OrderUpdateWhere`).
- Functions are verb-first, and the verb marks the kind of work (whether a name passes:
  [name-and-body.md](name-and-body.md)):
  - `create<Thing>`: a factory that takes dependencies and assembles them, or a write that takes
    a new record's fields and stores it (a domain service's `create`, a use case's step over it);
  - `layer<Variant>`: a static building one variant of a service's `Layer`; a `Layer` that runs
    work is named for it;
  - `build` / `ensure`: a pure function that derives a value or guards an invariant; a pure
    transition, a static of `<Model>Move`, is named for the move, as a verb (`start`,
    `complete`, `fail`), which wins over this list;
  - `generate`: an impure function that makes a fresh value; `is` / `has`: a predicate;
  - `getOne` / `getMany`: a domain service's read over a `where`, returning the records or their
    `*NotFoundError`; `get<Payload>` a payload a record's store holds (its bytes), or its
    `*NotFoundError`; `delete<Payload>` that payload's removal, the record's left to its owner;
  - `list`: a domain service's read by the user alone, with no `where`, of the set a user browses;
  - `select<One|Many>` / `insert` / `update` / `delete`: a repository's; `update` never creates.
- A job is named `<Verb><Object>` in the glossary's words for the work it asks of its worker
  (`ShipOrder`), never after a method, its queue or one step of the work; its queue
  (`ship-order`), its `send<Job>` and the handler that ends it (`shipOrder`) take that name.
- An event is named `<Object><PastVerb>` for the fact its sender's commit made true
  (`OrderShipped`), never after a listener or the work one does; its queue (`order-shipped`) and
  its `send<Event>` and its handler (`OrderShippedHandler.handle`) take that name, the handler's
  id in its queue's `QueueWorker` named for its own work (`notifyCustomer`).
- Other constants are `camelCase`, `as const` for literal objects and arrays; a `Layer` constant
  is `PascalCase`, `<Service><Variant>` for a service declared elsewhere.
- A test-only layer ends in `Test`: a fake `<Service>Test`, a model's real services over fakes
  `<Model>Test` (`layer<Model>Test(…)`). A stateful fake `<verb><Thing>()` returns
  `{ <handle>, layer }`.
