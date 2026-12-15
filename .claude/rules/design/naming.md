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
- **Applicability:** entries (`index.ts`, `main.ts`, a module's `<module>/model.ts`, an app's
  `<app>.layer.ts` and `<app>.main.ts`), `<tool>.config.ts` and `*.generated.ts` keep theirs.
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
| `.model` | a concept's schemas and the errors its rules fail with, a file per value they act on; its rules in `<model>-<kind>.ts`, one group each ([model-rules.md](../drizzle/model-rules.md)) · `<folder>-api.model.ts`: an api folder's wire shapes · the errors a kernel part fails with | `domain/`, `scripts/<topic>/` · `apps/api/<folder>/` · a kernel part, behind an entry of its own |
| `.util` | `<model>.util.ts`: the model's branded id and the utils its module shares, importing only `effect`, `packages/schema` and other utils | `domain/` |
| `.port` | a service the domain declares to reach outside, with the values it takes and returns | `domain/` |
| `.service` | a module's service, named by [service-roles.md](service-roles.md#service-named-by-its-role); one its module's entry exports holds every condition as a model's predicate or `ensure`, a domain answer's tag or `Option`, or a setting, its input and output the model entry's types or the types its methods take, declared in its file · `<topic>.service.ts` in `scripts/` | `services/`, `scripts/`; a package's or kernel part's takes its role's (`.client`) |
| `.facade` | `<actor>-<model>.facade.ts`: `<Actor><Model>Facade`, an actor's reads and acts on one model of an aggregate, which its module's entry exports, until its services join into their `Controller` ([service-roles.md](service-roles.md#service-named-by-its-role)), its conditions an exported `.service`'s; no new one | `services/` |
| `.use-case` | `<verb>-<object>.use-case.ts`: one use case, `<Verb><Object>UseCase` | `application/use-cases/<module>/` |
| `.events` · `.queues` · `.llm` | `<module>.events.ts`: the module's events, each a `Schema.TaggedClass` of ids · `<module>.queues.ts`: their queues, each a class `<Message>Queue` (`MessageQueue.Class`) over its event · `<model>-assistant.llm.ts`: the module's one `<Model>Assistant`, a method per output asked of a language model, its prompts the statics of `<Model>AssistantPrompt` | `queues/` · `queues/` · `adapters/` |
| `.table` · `.entity` · `.repository` | a table with any it alone owns (drizzle-kit reads `*/*.table.ts`) · `<Name>Entity`, its verbs' types and what its repository builds on ([entities.md](../drizzle/entities.md)) · one table's or the bucket's access | `kernel/data/<topic>/` · `application/<module>/data/`, the module that writes the table, the bucket's in `kernel/data/file/` |
| `.client` | a client of one external system, or the layer that builds it | a package or its sub-entry, an app, `kernel/data`, a kernel part, a module's `adapters/`, `scripts/<topic>/` |
| `.http` | `<folder>.http.ts`: an api folder's `HttpApiGroup` · `api.http.ts`: the `Api` that joins the groups and middlewares | `apps/api/<folder>/`, a module's or a group of no module (`health/`); `request/` holds the api-wide `SchemaErrors` · `apps/api/` |
| `.middleware` | `<folder>.middleware.ts`: the definitions of the API contract's middlewares and the keys they provide | `apps/api/<folder>/` |
| `.mapper` | a model's wire shape, where it differs | `apps/api/<folder>/` |
| `.handler` | an api folder's handlers, of its group's endpoints · `<message>.handler.ts`: one queue message's handler, `<Message>Handler.handle` · `<work>.handler.ts`: the handler of the messages that ask the same work, `<Work>Handler.handle` | `apps/api/<folder>/` · `apps/worker/queues/<module>/` |
| `.stack` | `app.stack.ts`, `app.<kind>.stack.ts`: an Alchemy stack's root alone, the composition root of its resources and apps, which the scripts pass the CLI with `-c`; `app.stack.ts` runs `make app-start` and `make app-deploy` alike, `<kind>` names another (`e2e` for the e2e run) | `runtime/` |
| `.template` | `<tech>-<kind>.template.ts`: a template, a kind of resource named `<Tech><Kind>` for its technology and kind, a class factory an instance extends, `class <Name> extends <Template>(id, props) {}`, or one called for each element of a list, `<Template>(<element>)`, knowing no app | `runtime/templates/` |
| `.app` · `.resource` | `<app>.app.ts`: an app as the stack declares it, a Lambda (its class the `export default`, the file its entry) or the web's site, importing no other app's class · `<name>.resource.ts`: an instance, one of this app's resources as the stack declares it, a class on a template or Alchemy's own, named for its role in the app (`<Role>`, `<Role><Kind>`), the file its kebab form, its id this app's name, importing no app | `runtime/apps/` · `runtime/resources/` |
| `.layer` | `<folder>-middleware.layer.ts`: the layer of a middleware the API contract declares, `<Service>Layer` · `<app>.layer.ts`: the app's class `<App>App`, its `layer`, `layerProcess` and any `pollProcess`, and its services | an app |
| `.command` | `<command>.command.ts`: one subcommand of the scripts' CLI, its flags and its handler, named for the command (`<verb>-<object>`, or its verb alone), in the folder of what it acts on; what it reads, checks or calls, its topic's values, rules and services, takes the rows above (`<topic>.model.ts`, `<topic>-<kind>.ts`, `<topic>.service.ts`) beside it, and one several folders use is `scripts-<what>` at the root | `scripts/<topic>/` |
| `.test` · `.e2e` | a unit test · a test on the e2e run's floci, each named for its source | `__tests__/` · `__e2e__/`, `apps/e2e` |
| `.test-fixture` · `.test-util` | sample values, plain data · a helper, building no layer and doubling nothing | `__tests__/testing/` |
| `.test-fake` · `.test-layer` · `.test-setup` | a double a class holds no `layerTest` for: one service's stateful fake, a recorder of several repositories' calls, or a stateless double of several services or of one declared elsewhere ([naming-symbols.md](naming-symbols.md#test-layer-is-a-layer-test-static)) · the layer a test provides · the e2e run's `globalSetup` | `__tests__/testing/`, `e2e/` for e2e support |
