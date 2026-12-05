---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: files

Symbols: [naming-symbols.md](naming-symbols.md), [naming-messages.md](naming-messages.md). Whether a
name passes: [name-and-body.md](name-and-body.md).

## Files

### file-name-carries-its-role
- **Subject:** a file's name.
- **Requirement:** `kebab-case`, `<name>.<role>.ts` with one suffix of the table, `<name>`
  singular like its folder; a new suffix is a row added here first.
- **Applicability:** entries (`index.ts`, `main.ts`, a process's `layer.ts`), `<tool>.config.ts`
  and `*.generated.ts` keep theirs.
- **Purpose:** the suffix says what a file holds and may import, with this app's files of each:
  [architecture.md › Where things live](../../../docs/knowledge/architecture.md#where-things-live).

### file-without-a-role-names-its-owner
- **Subject:** a file whose role no row names.
- **Requirement:** `<owner>-<what>.ts`, the owner being its package's, kernel part's or app's
  name, or its sub-entry's (a folder with its own `index.ts`; a model's, in a module; never a
  layer folder).
- **Applicability:** not where its name as it stands already is its owner's name or the kebab
  form of the one name it exports, or a name its tool writes or reads.
- **Purpose:** a reader finds a file by what owns it, and no suffix is made for one file.

| Suffix | Holds | Where |
|---|---|---|
| `.model` | a concept's schemas and the errors its rules fail with, a file per value they act on; its rules in `<model>-<kind>.ts`, one group each ([model-rules.md](../drizzle/model-rules.md)) · `api-<resource>.model.ts`: a resource's wire shapes · the errors a kernel part fails with | `domain/`, `scripts/<topic>/` · `application/http-api/<resource>/` · a kernel part, behind an entry of its own |
| `.util` | `<model>.util.ts`: the model's branded id and the utils its module shares, importing only `effect`, `packages/schema` and other utils | `domain/` |
| `.port` | a service the domain declares to reach outside, with the values it takes and returns | `domain/` |
| `.service` | `<model>.service.ts`, `<aspect>-<model>.service.ts` composed over it, `<operation>.service.ts` for one of no model | `services/`, `scripts/`; a package's or kernel part's takes its role's (`.client`) |
| `.use-case` | `<verb>-<object>.use-case.ts`: one use case, `<Verb><Object>UseCase` | `application/use-cases/<module>/` |
| `.queue` · `.llm` | `<module>-event.queue.ts`: the module's events, each a `Schema.TaggedClass` of ids, their union `<Module>Event` and its `<Module>EventQueue` on `EventQueue`, their send; in `runtime/stack/`, `<module>.queue.ts`: the stack's queue of the module's events, `<Module>Queue` on `QueueWithDeadLetter`, and the binding layer over it, importing no app · `<model>-assistant.llm.ts`: the module's one `<Model>Assistant`, a method per output asked of a language model, its prompts the statics of `<Model>AssistantPrompt` | `infrastructure/`, `runtime/stack/` · `infrastructure/` |
| `.table` · `.entity` · `.repository` | a table with any it alone owns (drizzle-kit reads `*/*.table.ts`) · `<Name>Entity`, its verbs' types and what its repository builds on ([entities.md](../drizzle/entities.md)) · one store's access | `kernel/data/<store>/` |
| `.client` | a client of one external system, or the layer that builds it | a package or its sub-entry, an app, `kernel/data`, a kernel part, `scripts/<topic>/`, `runtime/stack/` |
| `.http` | a resource's `HttpApiGroup` | `application/http-api/<resource>/` |
| `.middleware` | `<name>.middleware.ts`: the definitions of the API contract's middlewares and the keys they provide | `application/http-api/<resource>/` |
| `.mapper` | a model's wire shape, where it differs | `apps/api/<resource>/` |
| `.handler` | a resource's handlers, of its endpoints, its jobs or the events it listens to · `<event>.handler.ts`: one event's handler, `<Event>Handler.handle` | `apps/api/<resource>/`, `apps/worker/<resource>/` · `apps/worker/<module>/handlers/` |
| `.stack` · `.resource` | `<name>.stack.ts`: an Alchemy stack, the composition root of its resources and Lambdas, which the scripts pass the CLI with `-c` · `<concern>.resource.ts`: the stack's declarations of one concern's resources, which its root yields, and the app contracts' layers over their bindings, `<Service><Variant>`, a function `layer<Service><Variant>` when it takes an argument | `runtime/` · `runtime/resources/` |
| `.prod` · `.dev` · `.settings` | `<app>.prod.ts`: an app as a deploy runs it: a Lambda, its class the file's default export, `export default class`, with its init, which provides the app's stores and clients, and its props, and the app as the stack yields it (`<App>`: its Lambda with what it reads); the web's, its site · `<app>.dev.ts`: an app as `make dev` runs it, a process of its own, its entry, over leaves and settings read from its environment, importing no Alchemy · `<app>.settings.ts`: the settings an app reads, by their variables' names, and the `ConfigProvider` layer over them, which its process and its Lambdas take, importing no Lambda and no app | `runtime/stack/` |
| `.secret` · `.bucket` | `<name>.secret.ts`: a setting kept as a secret, `<Name>` on `ConfigSecret` · `<name>.bucket.ts`: a bucket of the inventory, as the stack declares it | `runtime/stack/` |
| `.layer` | the layers of services another workspace declares (the API contract's middlewares), each `<Service>Layer` | an app |
| `.command` | `<command>.command.ts`: one subcommand of the scripts' CLI, its flags and its handler, named for the command (`<verb>-<object>`, or its verb alone), in the folder of what it acts on; what it reads, checks or calls, its topic's values, rules and services, takes the rows above (`<topic>.model.ts`, `<topic>-<kind>.ts`, `<topic>.service.ts`) beside it, and one several folders use is `scripts-<what>` at the root | `scripts/<topic>/` |
| `.test` · `.e2e` | a unit test · a test on the e2e run's floci, each named for its source | `__tests__/` · `__e2e__/`, `apps/e2e` |
| `.test-fixture` · `.test-util` | sample values, plain data · a helper, building no layer and doubling nothing | `__tests__/testing/` |
| `.test-fake` · `.test-layer` · `.test-setup` | a double a class holds no `layerTest` for: one service's stateful fake, or a stateless double of several services or of one declared elsewhere ([naming-symbols.md](naming-symbols.md#test-layer-is-a-layer-test-static)) · the layer a test provides · the e2e run's `globalSetup` | `__tests__/testing/`, `e2e/` for e2e support |
