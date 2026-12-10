# Design Patterns in app-template

A book about the patterns this codebase is built from: what each one is in its own catalog, where
our code uses it and how, which ones we left out on purpose, and which ones we should or could add,
and when.

## What this book is for

**Goal.** After reading it you can open any file in this repo and name the pattern it uses, say why
we chose it, and know what it costs. When you change the code, you can tell whether the change keeps
the pattern, breaks it, or calls for a new one.

**Who reads it.** A developer who knows TypeScript and the basics of Effect (`Effect.gen`,
`Context.Service`, `Layer`, `Schema`), but has not worked in this repo. You do not need to know the
pattern catalogs. Each pattern is explained before we look at our code.

**How it is built.** Every pattern has five parts:

1. **Problem**: what goes wrong without it.
2. **Pattern**: the idea in two sentences, with a link to its catalog.
3. **In our code**: a short real excerpt, with a link to the exact lines.
4. **Why it works here**: what in our situation makes it a good fit.
5. **Cost**: what we pay for it.

Each chapter ends with **Remember** (the 3 to 5 points to keep). Where the reader has to decide
something, the chapter also ends with **Questions**.

**What counts as "applied".** A pattern is applied only where the code does what the catalog
describes, and the book shows the lines. Where the code does part of it, the book says "partly" and
names the missing part. Claims we could not check are marked "unverified".

**Sources.** Six sources, each linked at its first use and listed in [Appendix
C](#appendix-c-sources):

| Short name | Source |
|---|---|
| EIP | Hohpe and Woolf, *Enterprise Integration Patterns* (2003), [enterpriseintegrationpatterns.com](https://www.enterpriseintegrationpatterns.com/) |
| GoF | Gamma, Helm, Johnson, Vlissides, *Design Patterns* (1994), explained at [refactoring.guru](https://refactoring.guru/design-patterns) |
| PoEAA | Fowler, *Patterns of Enterprise Application Architecture* (2002), [catalog](https://martinfowler.com/eaaCatalog/) |
| microservices.io | Richardson, [microservices.io/patterns](https://microservices.io/patterns/) |
| The talk | Harry Solovay, "Advanced Effect Design Patterns", Effect Miami #3, [video](https://youtu.be/_tSGby_q890) |
| The guide | Software Architecture Guild, [architecture guide](https://software-architecture-guild.com/guide/architecture/) (Part II) |

Plus Alistair Cockburn's [Hexagonal
Architecture](https://alistair.cockburn.us/hexagonal-architecture/) (Ports and Adapters) and Mark
Seemann's [Composition Root](https://blog.ploeh.dk/2011/07/28/CompositionRoot/).

## The words you need

The repo has its own glossary, [glossary.md](../knowledge/glossary.md). These are the words this
book uses most. Appendix A has the full list, with what each word is not.

- **Ring**: one of three circles of code: the data (`kernel/data`), the behaviour (`application/`),
  the boundary (apps, infrastructure, the kernel's clients). Imports point inward.
- **Module**: a capability of the app, such as `chat` or `identity`, a folder in `application/` with
  `domain/`, `services/`, `infrastructure/`, and, for chat, `queue-handlers/`.
- **Service**: an Effect `Context.Service`, a typed key plus the shape of what it provides. You get
  one with `yield* ChatService`.
- **Layer**: an Effect `Layer`, the value that builds a service from its dependencies. Our layers
  live as statics on the service's class (`ChatService.layer`).
- **Leaf**: a service that reaches outside the process, with none of ours below it: a repository,
  the assistant, the queue's sender (`RawQueue`), the transaction. Tests replace only leaves.
- **Host**: where an app runs. Each app runs on two hosts: as a **process** (Bun, on a developer's
  machine) or as a **Lambda** (AWS, or floci, the local AWS stand-in that a worktree's stage runs
  on).
- **Stack**: the Alchemy program that declares the cloud resources and the apps,
  [runtime/app.stack.ts](../../runtime/app.stack.ts). **Alchemy** is the infrastructure-as-code
  library we use; it is itself written in Effect.
- **Stage**: one copy of the stack: a worktree's own (kind `dev`, on floci) or `prod` and `pr-<n>`
  (kind `deploy`, on AWS).
- **Queue message**: a class that is both a schema and the name of its one SQS queue. In this repo
  every queue message is an **event** (a fact that happened, named `<Object><PastVerb>`, such as
  `UserMessageCreated`). The glossary also defines a **job** (work a sender asks for); the chat
  sends none today.
- **Run**: the record of the work of answering one user message. Its status moves `queued →
  generating → done | failed`.
- **Handler**: the code that ends one HTTP request (in `apps/api`) or one queue message (in a
  module's `queue-handlers/`).

## Map of the book

```mermaid
graph LR
  I["I. How the system is cut<br/>rings, ports and adapters,<br/>composition roots"]
  II["II. Design and architecture<br/>the guide's style, modules,<br/>data, decisions"]
  III["III. Messaging<br/>one chat message,<br/>api to worker, EIP"]
  IV["IV. Effect-native patterns<br/>the Effect Miami talk"]
  V["V. GoF and PoEAA<br/>in our code"]
  VI["VI. Not applied<br/>should, could, don't"]
  VII["VII. Other styles and practices<br/>if we applied them"]
  VIII["VIII. Implementing them<br/>with Effect and Alchemy"]
  I --> II --> III --> IV --> V --> VI --> VII --> VIII
```

- **[Part I. How the system is cut](#part-i-how-the-system-is-cut)**
  - [Chapter 1. Rings, ports and adapters](#chapter-1-rings-ports-and-adapters)
  - [Chapter 2. Composition roots: one app, two
    hosts](#chapter-2-composition-roots-one-app-two-hosts)
- **[Part II. Design and architecture](#part-ii-design-and-architecture)**
  - [Chapter 3. The architecture style: a modular
    monolith](#chapter-3-the-architecture-style-a-modular-monolith)
  - [Chapter 4. Modules, coupling and contracts](#chapter-4-modules-coupling-and-contracts)
  - [Chapter 5. Data and workflows](#chapter-5-data-and-workflows)
  - [Chapter 6. Domain design](#chapter-6-domain-design)
  - [Chapter 7. Characteristics and trade-offs](#chapter-7-characteristics-and-trade-offs)
  - [Chapter 8. Decisions and governance](#chapter-8-decisions-and-governance)
- **[Part III. Messaging](#part-iii-messaging)**
  - [Chapter 9. One chat message, end to end](#chapter-9-one-chat-message-end-to-end)
  - [Chapter 10. The message and its channel](#chapter-10-the-message-and-its-channel)
  - [Chapter 11. Sending: gateway, translator,
    adapter](#chapter-11-sending-gateway-translator-adapter)
  - [Chapter 12. Receiving: consumers and
    activators](#chapter-12-receiving-consumers-and-activators)
  - [Chapter 13. When delivery goes wrong](#chapter-13-when-delivery-goes-wrong)
- **[Part IV. Effect-native patterns](#part-iv-effect-native-patterns)**
  - [Chapter 14. Services and layers](#chapter-14-services-and-layers)
  - [Chapter 15. Effects that run elsewhere](#chapter-15-effects-that-run-elsewhere)
  - [Chapter 16. Errors, files and schemas](#chapter-16-errors-files-and-schemas)
  - [Chapter 17. Shared configuration](#chapter-17-shared-configuration)
  - [Chapter 18. Models and agents](#chapter-18-models-and-agents)
- **[Part V. GoF and PoEAA in our code](#part-v-gof-and-poeaa-in-our-code)**
  - [Chapter 19. Behaviour patterns: Strategy, Command,
    State](#chapter-19-behaviour-patterns-strategy-command-state)
  - [Chapter 20. Structure patterns: Adapter, Decorator,
    factories](#chapter-20-structure-patterns-adapter-decorator-factories)
  - [Chapter 21. Enterprise patterns: Service Layer, Repository, Gateway,
    Registry](#chapter-21-enterprise-patterns-service-layer-repository-gateway-registry)
- **[Part VI. Patterns not applied](#part-vi-patterns-not-applied)**
  - [Chapter 22. Should, could, don't: how we decide](#chapter-22-should-could-dont-how-we-decide)
  - [Chapter 23. Should apply, when the trigger
    appears](#chapter-23-should-apply-when-the-trigger-appears)
  - [Chapter 24. Could apply](#chapter-24-could-apply)
  - [Chapter 25. Don't apply](#chapter-25-dont-apply)
- **[Part VII. Other styles and practices, if we applied
  them](#part-vii-other-styles-and-practices-if-we-applied-them)**
  - [Chapter 26. Distributed styles](#chapter-26-distributed-styles)
  - [Chapter 27. The edge and the migration](#chapter-27-the-edge-and-the-migration)
  - [Chapter 28. The other monoliths](#chapter-28-the-other-monoliths)
  - [Chapter 29. Data, history and long flows](#chapter-29-data-history-and-long-flows)
  - [Chapter 30. Working across contexts and
    teams](#chapter-30-working-across-contexts-and-teams)
  - [Chapter 31. Quality attributes, one by one](#chapter-31-quality-attributes-one-by-one)
  - [Chapter 32. Documentation views](#chapter-32-documentation-views)
  - [Chapter 33. Validation and the architecture
    process](#chapter-33-validation-and-the-architecture-process)
- **[Part VIII. Implementing the patterns with Effect and
  Alchemy](#part-viii-implementing-the-patterns-with-effect-and-alchemy)**
  - [Chapter 34. The map](#chapter-34-the-map)
  - [Chapter 35. Styles](#chapter-35-styles)
  - [Chapter 36. Modularity and coupling](#chapter-36-modularity-and-coupling)
  - [Chapter 37. Data, transactions and messaging](#chapter-37-data-transactions-and-messaging)
  - [Chapter 38. Long flows: workflows, sagas and
    schedules](#chapter-38-long-flows-workflows-sagas-and-schedules)
  - [Chapter 39. Domain modelling](#chapter-39-domain-modelling)
  - [Chapter 40. Quality attributes](#chapter-40-quality-attributes)
  - [Chapter 41. Governance](#chapter-41-governance)
  - [Chapter 42. Which tool, for each should and
    could](#chapter-42-which-tool-for-each-should-and-could)
- **Appendices**: [A. Glossary](#appendix-a-glossary), [B. Pattern
  index](#appendix-b-pattern-index), [C. Sources](#appendix-c-sources)

**How to read it.** Part III is the heart of the book: read Chapter 9 first if you only have half an
hour. Part II gives the vocabulary above the patterns; Parts IV and V can be read in any order. Part
VI is for when you plan a change, and Part VII for when a larger move (another style, a split, a new
practice) is on the table. Part VIII says which Effect module and Alchemy resource would carry
each of them.

**Which code.** The book describes the code of the branch `refactor/pattern-audit`. Its excerpts
quote that code and its links name lines of it; a later change moves the lines, not the patterns.


---

# Part I. How the system is cut

This part gives you the shape of the whole: which code may know about which, and where the pieces
are put together. Every later pattern sits inside this shape.

![Part I: three rings and one root per host](patterns-book/figures/p1-overview.svg)

*Part I at a glance — Three rings with imports pointing inward, and one app layer whose open
leaves each host's root fills.*

## Chapter 1. Rings, ports and adapters

This chapter shows why the business code never knows whether it runs on a laptop or on AWS, and how
that follows from Ports and Adapters.

### The rings

**Problem.** Business rules that call SQS, Postgres or Anthropic directly cannot be tested without
them, and change every time the infrastructure changes. Our app runs the same code in three ways
(processes on floci, Lambdas on floci, Lambdas on AWS), so code tied to one host would be written
three times.

**Pattern.** Ports and Adapters (Cockburn's [Hexagonal
Architecture](https://alistair.cockburn.us/hexagonal-architecture/)) puts the application in the
middle and lets it talk to the outside only through **ports**, contracts the application owns.
**Adapters** at the boundary implement a port for one technology, so the same application runs with
a real database, a fake, or a different cloud.

**In our code.** The repo calls its version "the three rings" ([architecture.md › The three
rings](../knowledge/architecture.md#the-three-rings)). Every import points inward:

![The three rings, imports pointing inward](patterns-book/figures/01-rings.svg)

*Figure 1.1 — The three rings: the boundary, the behaviour and the data; an import outward is
refused by Biome and `tsc`.*

The guards are configuration, not hand-written tests: Biome overrides and `tsc` refuse an import
that points the wrong way ([architecture.md › Dependency
rules](../knowledge/architecture.md#dependency-rules)). A module's `domain/` imports only `effect`,
`packages/schema` and other modules' contracts; it cannot even read the clock
([application/CLAUDE.md](../../application/CLAUDE.md)).

### Ports: two meanings in this repo

Be careful with the word "port". The repo's glossary gives it a narrow meaning: a contract that a
module's `domain/` declares, in a `.port.ts` file. **No such file exists today** ([glossary.md ›
Port](../knowledge/glossary.md)), because of a rule: no port in front of one implementation
([effect-services.md](../../.claude/rules/effect/services.md)). The chat's assistant has one
implementation, so `ChatAssistant` is its own service with a layer, and a test provides another
layer of the same class.

In Cockburn's wider sense, though, ports are everywhere at the boundary of each app. They are the
services an app's layer **leaves open**: the leaves that differ by host. Look at the api's layer:

```ts
// apps/api/api.layer.ts:53-62
  /**
   * The api's routes over their services and the log level `LOG_LEVEL` names, read as it is
   * built. It leaves open the leaves that differ by host: the `RawQueue`, the
   * database's client, the HTTP platform, and `SecureCookie` where the page is served
   * over http.
   */
  static readonly layer = ApiRoutes.pipe(
    Layer.provide(ApiServices),
    Layer.provide(Layer.effect(References.MinimumLogLevel, logLevel)),
  )
```
([apps/api/api.layer.ts#L53-L62](../../apps/api/api.layer.ts#L53-L62))

`ApiServices`, above it, closes everything the services read that is the same on every host, the
chat's message queue included ([api.layer.ts#L39-L49](../../apps/api/api.layer.ts#L39-L49)):

```ts
// apps/api/api.layer.ts:46-49
).pipe(
  Layer.provide([BunCrypto.layer, ChatMessageQueue.layer]),
  Layer.provide(DatabaseClient.layer),
)
```

`ApiApp.layer` still needs `RawQueue`, `PgClient`, the HTTP platform and `SecureCookie`. Those four
are the api's ports in Cockburn's sense. Each host plugs in its adapters.

![ApiApp.layer: what it closes and leaves open](patterns-book/figures/01-open-leaves.svg)

*Figure 1.2 — What `ApiApp.layer` closes (the same on every host) and the four leaves it leaves
open, the api's ports.*

The clearest port is `RawQueue`. Its contract is one method:

```ts
// packages/aws/queue/raw-queue.ts:102-107
export class RawQueue extends Context.Service<
  RawQueue,
  {
    readonly send: (queue: string, body: string) => Effect.Effect<void, QueueError>
  }
>()('@app-template/packages/aws/queue/RawQueue') {
```
([raw-queue.ts#L102-L107](../../packages/aws/queue/raw-queue.ts#L102-L107))

It has three adapters in production code and one in tests:

| Adapter | Over | Used by |
|---|---|---|
| `RawQueue.layerSqs(queueUrls)` | the AWS SDK's SQS client, by queue URLs | the two below |
| `RawQueue.layerSqsConfig(AppEnv.QUEUE_URLS)` | `layerSqs`, URLs read from config | the api's process |
| `RawQueue.layerSqsBinding(AppMessageQueues)` | Alchemy's `SQS.SendMessage` binding | the api's Lambda |
| `layerQueueTest` / `recordMessages` | a `Ref` that records sends | unit tests ([queue.test-fake.ts#L13-L23](../../packages/aws/queue/__tests__/testing/queue.test-fake.ts#L13-L23)) |

![RawQueue: one port, one adapter per host](patterns-book/figures/01-rawqueue-port.svg)

*Figure 1.3 — `RawQueue` as a port: one method, an adapter per host and a fake for tests, each
over a different outside thing.*

**Why it works here.** We have a real second implementation for every leaf we leave open: the
process host and the Lambda host. So the port pays for itself; it is not speculative. And Effect
makes the port nearly free: the "interface" is the service's shape, and "plugging in an adapter" is
`Layer.provide`.

**Cost.** Each open leaf must be provided twice, once per host, and the two lists must stay in step.
The repo keeps a table of them ([architecture.md › Where things
live](../knowledge/architecture.md#where-things-live)) because the type system checks that each host
provides *something*, not that both hosts provide *the same thing in the same way*. A mismatch shows
only at run time on that host.

### The rule that keeps ports few

The repo adds a port only with a second implementation. The assistant shows the trade: no
`ChatAssistantPort` and `AnthropicChatAssistant`; one `ChatAssistant` class whose layer takes the
model names
([chat-assistant.llm.ts#L187](../../application/chat/infrastructure/chat-assistant.llm.ts#L187)).
The day a second provider arrives, Chapter 24 shows the change.

![A port in front of every outside system](patterns-book/figures/01-port-rule-a-generic.svg)

*Figure 1.4 — The textbook form: the application calls a port it owns; a production adapter and
a fake implement it.*

![Ours: one ChatAssistant class, a test layer](patterns-book/figures/01-port-rule-b-ours.svg)

*Figure 1.5 — Ours: one `ChatAssistant` class with a production layer and a test layer of the
same class; the port and its one adapter are not written until a second provider comes.*

```ts
// sketch: what the rule leaves out
// current: one class, one layer per use
ChatAssistant.layer({ replyModel: 'claude-sonnet-5-5', titleModel: 'claude-haiku-5-5' })
Layer.mock(ChatAssistant, { reply }) // in tests
// with a port for one provider: two more names, no new test seam
interface ChatAssistantPort { readonly reply: … }
class AnthropicChatAssistant implements ChatAssistantPort { … }
```

**Why it works.** A port with one adapter doubles the files a reader opens and the names they must
learn, and buys nothing a test layer of the same class does not already give ([decisions.md › A
module's layers](../knowledge/decisions.md#a-modules-layers)).

### Remember

- Imports point inward: boundary → behaviour → data. Biome and `tsc` refuse the rest.
- In Cockburn's sense, an app's ports are the leaves its `layer` leaves open; each host provides the
  adapters.
- In the glossary's sense, a port is a `.port.ts` file in a module's `domain/`, and there is none
  today: a port arrives with its second implementation.
- `RawQueue` is the model port: one method, an adapter per host, a fake for tests.

## Chapter 2. Composition roots: one app, two hosts

This chapter shows where the pieces are put together, and why each app has exactly one place that
knows its host.

**Problem.** If every service picked its own dependencies, a change of host (process to Lambda)
would touch every service. If the wiring is spread across files, nobody can see what an app is made
of.

**Pattern.** A [Composition Root](https://blog.ploeh.dk/2011/07/28/CompositionRoot/) (Mark Seemann)
is the one place, close to the entry point, where the object graph is assembled. Code below it only
declares what it needs; it never builds its own dependencies.

**In our code.** Each app has one class with two static layers, and each host has one entry file:

![Two roots fill the same four open leaves](patterns-book/figures/02-composition-roots.svg)

*Figure 2.1 — The api's two composition roots: each provides an adapter for every leaf
`ApiApp.layer` leaves open.*

The process side:

```ts
// apps/api/api.layer.ts:71-78
  static readonly layerProcess = ApiApp.layer.pipe(
    Layer.provide([
      RawQueue.layerSqsConfig(AppEnv.QUEUE_URLS),
      DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL),
      Layer.succeed(SecureCookie, false),
    ]),
    Layer.provide(RawQueue.layerSqsClient),
  )
```
([api.layer.ts#L68-L75](../../apps/api/api.layer.ts#L71-L78))

The Lambda side, in `runtime/`:

```ts
// runtime/apps/api.app.ts:29-36
const ApiAppLambda = ApiApp.layer.pipe(
  Layer.provide([
    RawQueue.layerSqsBinding(AppMessageQueues),
    DatabaseClient.layerClientFromAurora(Database),
    Http.Platform,
    SecureCookieByStage,
  ]),
)
```
([api.app.ts#L35-L42](../../runtime/apps/api.app.ts#L29-L36))

The process entry is five lines of real work:

```ts
// apps/api/api.main.ts:14-21
Effect.gen(function* () {
  yield* AppEnv.logSource
  return yield* ApiApp.layerProcess.pipe(
    HttpRouter.serve,
    Layer.provide(BunHttpServer.layerConfig({ port: AppEnv.PORT })),
    Layer.launch,
  )
}).pipe(BunRuntime.runMain)
```
([api.main.ts#L14-L21](../../apps/api/api.main.ts#L14-L21))

The worker follows the same shape: `WorkerApp.layer`, `WorkerApp.layerProcess`, and two ways to
receive (`pollProcess` for the process, `subscribe` for a Lambda)
([worker.layer.ts#L39-L74](../../apps/worker/worker.layer.ts#L39-L74)).

![The worker: one layer, a process and a Lambda](patterns-book/figures/02-worker-roots.svg)

*Figure 2.2 — The worker has the same shape: one layer, a process root that polls every queue
and a Lambda root per queue message.*

**There is a third root: the stack.** [runtime/app.stack.ts](../../runtime/app.stack.ts) is the
composition root of the infrastructure. It declares the resources once, then picks how to run the
apps by the stage's shape (`appsByShape`, Chapter 19). The `runtime/` workspace is the only one that
imports both the apps' layers and Alchemy's resources; the apps never import `runtime`
([decisions.md › Independent apps](../knowledge/decisions.md#independent-apps)).

![The stack root imports apps; apps never import it](patterns-book/figures/02-stack-root.svg)

*Figure 2.3 — The stack is the third root: `runtime/` imports the apps' layers and Alchemy's
resources; an app never imports `runtime/`.*

**Why it works here.** Effect's `Layer` type keeps the root honest: a layer whose requirements are
not all provided does not typecheck at the root. The repo measured this: putting `layerProcess` into
a Lambda entry fails with TS2379, because `layerProcess` reads settings the stack owns
([docs/research/alchemy-native-apps.md › The apps'
classes](alchemy-native-apps.md#the-apps-classes)).

**Cost.** Two files per app know its leaves (`<app>.layer.ts` and `runtime/apps/<app>.app.ts`). A
reader who wants "what does the api run with on a Lambda" must look in `runtime/`, not in
`apps/api/`.

`ApiServices` carries everything the services read except the host's leaves, the chat's message
queue included. The e2e stand and the api's test server build on `ApiServices`, so none of the roots
provides the queue's send a second time (commit `b90f9c9910`, "Send the chat's messages in
ApiServices").

### Remember

- One app, one class: `<App>App.layer` for every host, `<App>App.layerProcess` for a process.
- A Lambda's root is in `runtime/apps/<app>.app.ts`; it provides the same leaves through Alchemy's
  bindings.
- `runtime/app.stack.ts` is the infrastructure's root: resources once, apps by shape.
- `tsc` checks that a root provides every leaf; only the table in architecture.md checks that both
  hosts provide the same ones.


---

# Part II. Design and architecture

This part sets our code beside the Software Architecture Guild's [architecture
guide](https://software-architecture-guild.com/guide/architecture/), the source the repo's own
decisions already cite (`decisions.md` names it "the guide" in its opening paragraph). It gives the
reader the vocabulary above the patterns of Parts III to VI: which architecture style this is, how
modules, coupling and data ownership are judged, how domain design maps onto the code, and how
decisions are recorded and guarded.

![Part II overview: our modular monolith](patterns-book/figures/p2-overview.svg)

*Part II at a glance — Three processes over modules and one data layer; the four places we depart
from the guide are numbered in magenta.*

Each topic has the same pieces as Part IV:

1. **From the guide**: a short passage copied as it is from the guide's page (its Markdown source,
   which renders as the page shows it), with the page and section linked, and one or two sentences
   on what it shows. The guide's examples are written in prose; its diagrams are images, which the
   book links rather than copies.
2. **In our code**: where the code or the repo's docs do the same, names mapped one to one; or
   **where we depart**, when the repo records a decision against the guide; or **If we applied it**,
   a before → after with a should/could/don't label by the rule of Chapter 22.

The guide's site is built from a public repository under the MIT license ([Appendix
C](#appendix-c-sources)). Topics of the guide that do not bear on this codebase are listed at the
end of Chapter 8 with the reason, and Part VII treats each one in full.

```mermaid
graph LR
  style["Ch 3. Style:<br/>modular monolith"] --> mod["Ch 4. Modules,<br/>coupling, contracts"]
  mod --> data["Ch 5. Data<br/>and workflows"]
  mod --> dom["Ch 6. Domain design"]
  data --> qa["Ch 7. Characteristics<br/>and trade-offs"]
  dom --> qa
  qa --> gov["Ch 8. Decisions<br/>and governance"]
```

## Chapter 3. The architecture style: a modular monolith

This chapter names the style this codebase follows, shows where it keeps the guide's rules and where
it departs from them on purpose, and links the two neighbouring styles the guide describes that our
code also borrows from.

### Modular monolith

**From the guide.** One deployable, split into modules aligned to the domain, each owning its
behaviour and data behind a contract:

> A modular monolith is one deployable application split into real modules aligned to the domain.
> Each module owns its behavior and data, backed by a clear contract. You get the speed and
> simplicity of a monolith with the order and evolvability of services—without the tax of
> distributed systems.

*From the guide:* [Modular Monolith › Definition](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/#definition)

The guide's example is an e-commerce system:

> In an e-commerce system, *Ordering* processes orders and determines state transitions; *Catalog*
> handles product queries; *Billing* authorizes and settles payments. Ordering does not write to
> Billing’s tables, and Catalog does not reach into Ordering’s entities. Ordering exposes
> `placeOrder()` and emits `OrderPlaced`; Billing listens to `OrderPlaced` to charge, then emits
> `PaymentAuthorized`; Ordering reacts to update order status. Internals remain hidden;
> collaboration occurs through contracts and events.

*From the guide:* [Modular Monolith › Example](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/#example)

**In our code.** Three processes (`api`, `worker`, `web`) share one codebase and one database, and
the behaviour is cut into modules by capability:

```md
<!-- docs/knowledge/architecture.md:15-29 -->
Every dependency points inward, from the boundary to the behaviour to the data:

- **The data**, `kernel/data`, the one source of truth over every store: `DatabaseClient` over every
  table and relation, the migrations, and a repository per store in the data layer's own types, the
  bucket's objects among them. It takes its clients from the context.
- **The behaviour**, `application/`: the modules and above them every use case in
  `application/use-cases/<module>/`. A module's `domain/` holds its models, pure rules and the utils
  they share, errors and the ports that reach outside; its `services/` the domain services, each
  model's `<Model>Service` over the data layer's repositories and the services composed over it; its
  `infrastructure/` everything of it that connects to the environment, the adapters of its ports,
  the services a use case or the chat's worker services call over a client (the chat's
  assistant) and its queues' definitions ([A module's layers](decisions.md#a-modules-layers)); its
  `contract/`, once another module needs one, an entry of its own that re-exports what other
  modules may take of its `domain/`. Beside the modules, `application/http-api` holds the API
  contract, the HTTP groups over the modules' models, ids and errors.
```
([architecture.md#L15-L29](../../docs/knowledge/architecture.md#L15-L29))

The names map as: the guide's *Ordering*, *Catalog*, *Billing* ↔ our `chat`, `identity`, `user`
([decisions.md › Modules by capability](../knowledge/decisions.md#modules-by-capability));
`placeOrder()` ↔ `AskChatUseCase.ask`; `OrderPlaced` ↔ `UserMessageCreated`; the module's contract ↔
`application/<module>/contract/` (Chapter 4). One difference of shape: the guide's monolith is one
deployable, ours is three processes over one database, each deployed alone (Chapter 2), which the
guide would call a step toward
[service-based](https://software-architecture-guild.com/guide/architecture/styles/service-based/).

![The guide's modular monolith beside ours](patterns-book/figures/03-modular-monolith.svg)

*Figure 3.1 — The guide's one deployable, each module writing its own tables, beside ours: three
processes over modules and one data layer, the four departures numbered.*

**Where we depart.** The repo lists its departures from this page in one place:

```md
<!-- docs/knowledge/decisions.md:21-25 -->
**Where the app departs from the guide, on purpose:** one data layer for every module
([The data at the centre](#the-data-at-the-centre)), every module writing any record
([Records open, rules called](#records-open-rules-called)), the HTTP layer outside the modules
([HTTP outside the modules](#http-outside-the-modules)) and a transaction across modules
([Use cases above the modules](#use-cases-above-the-modules)).
```
([decisions.md#L21-L25](../../docs/knowledge/decisions.md#L21-L25))

Each is a recorded decision with its cost: one data layer (Chapter 5), every module writing any
record (Chapter 4), a transaction across modules (Chapter 5), and HTTP outside the modules.

**Why it works here.** One team, one database and three small modules: the guide's own "Where It
Fits" is "teams that want fast development, clear ownership, and lower operational overhead compared
to microservices". The departures buy simpler flows at the cost of a harder extraction, which the
decisions name as their "Revisit when".

### Layered monolith

**From the guide.** Horizontal layers with a strict direction of calls:

> The rule set is simple: Presentation → Application → Domain → Persistence. Lower layers never call
> up. If inversion is required—for example, Domain needs to notify Application—use events or
> interfaces owned by the caller. Keep layers closed to avoid shortcut couplings. When a narrow
> exception makes sense (for instance, a read-only projection that bypasses Application to reduce
> latency), record it with an ADR, cover it with tests, and observe it in production. Exceptions
> should stay exceptional.

*From the guide:* [Layered Monolith › Dependency Rules](https://software-architecture-guild.com/guide/architecture/styles/layered-monolith/#dependency-rules)

**In our code.** Each module is layered inside (`domain/`, `services/`, `infrastructure/`), and the
three rings are layers at the scale of the repo; both are refused by Biome and `tsc` when a call
goes up (Chapter 1, [architecture.md › Dependency
rules](../knowledge/architecture.md#dependency-rules)). The names map as: Presentation ↔ `apps/api`
handlers and `application/http-api`; Application ↔ use cases and `<Verb><Model>Service`; Domain ↔ a
module's `domain/`; Persistence ↔ `kernel/data`. The guide's "record it with an ADR" for an
exception ↔ a decision in `decisions.md` naming the admitted import (the ask service's admission of
its `*.messages` file,
[decisions.md › Jobs as queue messages](../knowledge/decisions.md#jobs-as-queue-messages), "Cost").

![The guide's four layers mapped onto ours](patterns-book/figures/03-layered.svg)

*Figure 3.2 — The guide's four layers mapped one to one onto ours; calls and imports go down only,
and an upward import is refused by Biome and `tsc`.*

### Event-driven

**From the guide.** Events announce facts; commands direct a receiver. The guide's warning list:

> * **“Events are just messages.”** Messages direct a receiver (“do X”); events announce a fact (“X
>   happened”). Be explicit about which one you use.
> * **Shared database coupling.** Let events carry state; do not read each other’s tables as a
>   shortcut.
> * **Over-generic events.** Events that mean everything mean nothing. Prefer clear, domain-named
>   facts with stable, versioned schemas.
> * **Chatty chains.** Cascades of tiny synchronous calls between consumers recreate tight coupling
>   and latency problems.
> * **No dead-letter path.** Poison events will appear; handle them deliberately.

*From the guide:* [Event-Driven › Misconceptions & Anti-Patterns](https://software-architecture-guild.com/guide/architecture/styles/event-driven/#misconceptions--anti-patterns)

**In our code.** Part III is this style at the scale of one feature: events named as facts
(`UserMessageCreated`), idempotent consumers, a dead-letter queue per queue (Chapter 13). Two of the
guide's rules we keep only in part: "emit events via an outbox" (we send after the commit, the
Transactional Outbox of Chapter 23), and "Messages direct a receiver … events announce a fact. Be
explicit about which one you use" (the reply's two events behave as commands, Chapter 10).

- **Outcome.** For the half not applied here, the explicit name (the outbox half is in Chapter 23):
  if `UserMessageCreated` and `MessageRetried` were named as the commands they act as
  (`ReplyToMessage`, a new name), the name would say that the api depends on a worker answering, and
  nobody would take the reply's message for one that is safe to drop or add a second listener to a
  job by mistake.
- **Cost.** A renamed class renames its tag on the wire, so messages in flight under the old tag
  stop decoding and are dead-lettered after three deliveries, and a renamed queue is a new queue
  ([decisions.md › Jobs as queue messages](../knowledge/decisions.md#jobs-as-queue-messages),
  "Cost"); the owner chose event names in that decision, which would be rewritten; the sender would
  then name its receiver, which an event name avoids.
- **Check.** The trigger is a plan that adds a listener to `UserMessageCreated` or `MessageRetried`
  (each hears every user message or retry); paid off if no review finding treats the reply's message
  as droppable.

![Events versus commands, and the warnings we keep](patterns-book/figures/03-event-driven.svg)

*Figure 3.3 — Events announce, commands direct: `ChatInitialized` is a true event,
`UserMessageCreated` is named as one but acts as a command; below, the guide's warnings we keep and
keep in part.*

### Remember

- The style is a modular monolith: modules by capability, contracts between them, one database.
- The repo departs from the guide on purpose in four places, each a decision with its cost.
- Inside a module the layers are the guide's layered monolith; between processes, its event-driven
  style.

## Chapter 4. Modules, coupling and contracts

This chapter gives the guide's tools for judging a boundary (data ownership, deep modules,
coupling's dimensions, contracts, sharing) and shows each one at work on our modules.

### Data ownership: one writer, many readers

**From the guide.**

> Data boundaries are component boundaries:
>
> * Each important dataset should have a single owning component that writes it.
> * Other components consume via APIs, events, or read models—not by writing to the same tables.
> * Local caches and replicated read models are fine as long as there is one authoritative writer.
>
> Shared write models are a direct attack on modularity. They force tightly coupled deployments,
> complicated migrations, and “who owns this?” confusion.

*From the guide:* [What is Component? › Data Ownership: One Writer, Many Readers](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/#data-ownership-one-writer-many-readers)

**Where we depart.** Any module may write any record through the data layer's repositories; what
stays single is the *rule*, which is called, never copied:

```md
<!-- docs/knowledge/decisions.md:533-537 -->
### Records open, rules called

A module reads and writes any record through the data layer's repositories; a rule another
module owns is called through a use case, never copied, unless it is a rule of its own that only
looks alike. The test: if the owner changes the rule, must this module change too? Yes, one rule,
```
([decisions.md#L533-L537](../../docs/knowledge/decisions.md#L533-L537))

The names map as: the guide's owning component ↔ the module whose rule guards the write (called
through a use case); the guide's "APIs, events, or read models" ↔ our repositories, open to every
module. The decision cites the guide's page and lists its cost: "a module may write another module's
records past that module's rules … and no tool stops it" ([decisions.md › Records open, rules
called](../knowledge/decisions.md#records-open-rules-called)). Inside a module, the guide's rule
holds: each model's `<Model>Service` owns its records for every caller above it
([.claude/rules/design/layering.md](../../.claude/rules/design/layering.md)).

- **Outcome.** Each table would have one writing module. Today `identity` writes `users`
  (`IdentityService` imports `UserRepository`), while `user` has a model and no service; with one
  writer, a write past another module's rule would fail `make check` instead of waiting for review,
  and `chat` could leave with its own tables.
- **Cost.** A guard per module (a Biome override or a GritQL rule refusing another module's
  repositories in its `services/`), a new `UserService` (new) for the writes `identity` makes, and
  two decisions rewritten, "Records open, rules called" and "The data at the centre"; a flow that
  needs another module's records calls that module's service.
- **Check.** `git grep -n Repository -- 'application/*/services'` lists each module importing only
  its own tables' repositories; the trigger is a review finding of a write past another module's
  rule, the cost the decision says "no tool stops".

![One writer, versus records open and rules called](patterns-book/figures/04-data-ownership.svg)

*Figure 4.1 — The guide's one writer per dataset beside ours: every module may write any record
through `kernel/data`'s repositories, and nothing stops a write past `recognise`.*

### Deep and shallow modules

**From the guide.**

> * **Deep modules** provide a small interface that stands in for a lot of internal work. They
>   reduce the number of concepts callers must juggle.
> * **Shallow modules** wrap implementation details one-for-one. They add names, not abstraction.
>
> A shallow “UserUtils” module that just forwards calls to lower-level libraries is not modularity;
> it is clutter. A deep “PricingEngine” that hides a maze of rules behind a few clear operations is
> modularity paying off.

*From the guide:* [What is Modularity? › Deep vs Shallow Modules](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/#deep-vs-shallow-modules)

**In our code.** Two rules apply it. A repository is deep: one method per verb over a typed `where`,
not a method per question:

```ts
// .claude/rules/drizzle/repositories.md:25-32
// shallow: one method per question, answers the caller must decode
selectActiveByOwner(ownerId): Effect<Option<ActiveOrder>>
existsByOwner(ownerId): Effect<boolean>
update(set, id): Effect<boolean>
// deep: the question is data typed from the entity, a write that misses is a defect
selectOne(where: OrderEntityWhere): Effect<Option<OrderEntity>>
selectMany(where: OrderEntityWhere): Effect<ReadonlyArray<OrderEntity>>
update(set: OrderEntitySet, where: OrderEntityWhere): Effect<void>
```
([repositories.md#L25-L32](../../.claude/rules/drizzle/repositories.md#L25-L32))

And a unit that only forwards is deleted:

```md
<!-- .claude/rules/design/minimal.md:18-24 -->
### deletion-test
- **Subject:** whether a unit earns its place.
- **Requirement:** delete the unit in thought. Its purpose reappears in a caller, however few its
  callers and however short its body → it earns its place. Nothing reappears, and it owns nothing
  its callers go through (a model's records, a seam) → a pass-through: delete it, its callers
  taking the unit below.
- **Purpose:** the test weighs the purpose, which a caller count or a body's length cannot.
```
([minimal.md#L18-L24](../../.claude/rules/design/minimal.md#L18-L24))

The names map as: the guide's shallow "UserUtils" ↔ our pass-through; its deep "PricingEngine" ↔ a
`<Verb><Model>Service` such as `ReplyChatService`, one method over a whole flow.

![Shallow and deep repositories, and the deletion test](patterns-book/figures/04-deep-shallow.svg)

*Figure 4.2 — A shallow interface grows a method per question, a deep one takes the question as a
typed `where`; the `deletion-test` removes a unit whose purpose reappears nowhere.*

### Coupling: strength, distance, volatility

**From the guide.** Three rules of thumb from the binary lens:

> `STABILITY = NOT (VOLATILITY AND STRENGTH)`

*From the guide:* [Balancing Coupling › Stability: Volatility vs Strength](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#stability-volatility-vs-strength)

> `CHANGES COST = VOLATILITY AND DISTANCE`

*From the guide:* [Balancing Coupling › Change Cost: Volatility vs Distance](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#change-cost-volatility-vs-distance)

> *Contrast between strength and distance tends toward modularity; sameness tends toward
> complexity.*

*From the guide:* [Balancing Coupling › Modularity vs Complexity: Strength vs Distance](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#modularity-vs-complexity-strength-vs-distance)

**In our code.** The queue messages are the case of high distance (two processes) kept at low
strength: a message carries ids only, so a change to a model's fields does not reach the worker
(Chapter 10). The use cases are the opposite: high strength (one transaction over modules) at low
distance (one process). The decision on use cases cites the guide's dimensions page for exactly this
("Async messaging does not magically reduce coupling strength", [decisions.md › Use cases above the
modules](../knowledge/decisions.md#use-cases-above-the-modules)).

![Coupling strength against distance](patterns-book/figures/04-coupling-balance.svg)

*Figure 4.3 — Strength against distance: use cases are strong but close, queue messages distant but
weak; the strong-and-distant corner, a full row on the queue, is the one we avoid.*

### Contracts and stamp coupling

**From the guide.**

> Stamp coupling occurs when a consumer receives a whole structure and relies on its internal layout
> rather than the specific data it actually needs.
>
> **Typical examples**:
>
> * Returning an entire “Customer” object when the consumer only needs an ID and display name.
> * Emitting a full database row as an event payload.
> * Passing on DTOs that mirror internal classes instead of purpose-built messages.

*From the guide:* [Contracts › What is Stamp Coupling?](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/#what-is-stamp-coupling)

**In our code.** A module's contract exports by name only what another module takes, never the whole
domain:

```ts
// application/chat/contract/index.ts:1-7
export { Chat, ChatBusyError, ChatNotFoundError, ChatTitle } from '#chat/domain/chat.model'
export { ChatId } from '#chat/domain/chat.util'
export { ChatState } from '#chat/domain/chat-state'
export { Message, MessageNotFoundError } from '#chat/domain/message.model'
export { MessageId } from '#chat/domain/message.util'
export { Run, RunNotFoundError, RunNotRetryableError } from '#chat/domain/run.model'
export { RunId } from '#chat/domain/run.util'
```
([index.ts#L1-L7](../../application/chat/contract/index.ts#L1-L7))

And the wire never carries a model whole: the API contract serves `<Model>.json`, which drops
`Model.Sensitive` fields, with `.mapFields(…)` where the wire adds a field
([application/CLAUDE.md](../../application/CLAUDE.md)); a queue message carries ids, not a row
(Chapter 10). The names map as: the guide's "Emitting a full database row as an event payload" ↔
what `UserMessageCreated` avoids; "DTOs that mirror internal classes" ↔ what `ApiChat`
(`Chat.json.mapFields(…)`) avoids. The decision on module contracts cites the guide's "design
contracts around use cases, not around internal entity models" ([decisions.md › Module
contracts](../knowledge/decisions.md#module-contracts)).

![What crosses a boundary: variants, ids, names](patterns-book/figures/04-stamp-coupling.svg)

*Figure 4.4 — The wire never carries a model whole: `Chat.json` drops `context` and `run`, `ApiChat`
adds `state`; an event carries ids, not the row; a contract exports by name.*

### Sharing and the shared kernel

**From the guide.**

> A Shared Kernel means two contexts share a small, identical slice of the model:
>
> * The shared part might be an authorization model, core identifiers, or a tiny set of value
>   objects.
> * It’s implemented as a shared library, a mono-repo module, or another “single source” artifact.
>
> Rules of survival:
>
> * Keep the kernel tiny. The more you share, the more fragile everything becomes.
> * Run integration tests for every kernel change against all dependent contexts.
> * Use it when the coordination cost is lower than duplication, and usually only between teams that
>   already behave like a partnership.

*From the guide:* [Integration of Bounded Contexts › Shared Kernel](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#shared-kernel)

**In our code.** `packages/*` are shared libraries that know no app, and `kernel/` holds the app's
shared tools and data; the decision on it cites the guide's "Keep the kernel tiny" ([decisions.md ›
One kernel](../knowledge/decisions.md#one-kernel)). The names map as: the guide's "core identifiers"
in a shared kernel ↔ `user`'s contract (`UserId`), which `chat` imports; the guide's "integration
tests for every kernel change" ↔ `make check`, which runs every workspace's tests on each change, as
all live in one repository. One departure: `kernel/data` shares the whole data layer, not a tiny
slice (Chapter 5).

![The guide's shared kernel beside what we share](patterns-book/figures/04-shared-kernel.svg)

*Figure 4.5 — The guide's tiny shared slice beside ours: `chat` imports `user`'s `UserId`, every
module shares `packages/*` and `kernel/`, and `kernel/data` shares the whole data layer.*

### Remember

- One rule, one owner; records are open to every module (a recorded departure).
- Deep units over typed questions; a pass-through is deleted.
- Low strength across distance (ids-only messages), high strength only close by (use cases).
- Contracts export by name; the wire never carries a model or a row whole.

## Chapter 5. Data and workflows

This chapter gives the guide's view of where a transaction ends and how a flow crosses modules, and
maps it onto our use cases, events and the two patterns Part VI weighs (outbox, publish-subscribe).

### Transactions local to a module

**From the guide.**

> A module is the authority for its data and owns its write model. Multiple modules may share a
> physical database, but not each other’s tables or write models; schema segments map to modules.
> Transactions are local to a module; cross-module workflows coordinate with events or explicit
> orchestration through public APIs. Reading models and local caches within a module helps avoid
> cross-module “N+1” calls.

*From the guide:* [Modular Monolith › Data & Transactions](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/#data--transactions)

**Where we depart.** One data layer holds every table, and a use case holds one transaction over the
modules it orders:

```md
<!-- docs/knowledge/decisions.md:68-72 -->
Every use case lives in `application/use-cases/<module>/`, above the modules: synchronous, one
transaction whatever modules it touches; no facades between modules. A module may send an event, a
fact its commit made true, as a queue message, and any module's handler in the worker may listen to
it ([Jobs as queue messages](#jobs-as-queue-messages)); a flow that needs an order or one
transaction over modules is still a use case. A use case is an order over modules, holding the
```
([decisions.md#L68-L72](../../docs/knowledge/decisions.md#L68-L72))

The names map as: the guide's "explicit orchestration through public APIs" ↔ a use case calling
modules' services; "cross-module workflows coordinate with events" ↔ our events, kept for reactions
only. The decisions give the cost: "a shared transaction makes a module harder to extract", and "a
module can be extracted only with its stores carved out of the data layer" ([decisions.md › Use
cases above the modules](../knowledge/decisions.md#use-cases-above-the-modules), [› The data at the
centre](../knowledge/decisions.md#the-data-at-the-centre)).

- **Outcome.** Little changes today: `git grep -in transaction -- application/use-cases` finds
  nothing, as `AskChatUseCase.ask` holds no transaction and the message and its Run commit inside
  `AskChatService` in `chat`. Applied as a rule, it would keep `chat` extractable without first
  splitting a shared transaction.
- **Cost.** A flow that later needs all-or-nothing over two modules would need an event and a
  compensation (a saga, Chapter 25) or one module instead of two; "Use cases above the modules" is
  rewritten; presumably only review could hold the rule, as a transaction is a call, not an import.
- **Check.** `git grep -in transaction -- application/use-cases` stays empty; the trigger is a plan
  to extract a module, the cost "The data at the centre" names.

![Where a transaction ends: module or use case](patterns-book/figures/05-transactions.svg)

*Figure 5.1 — The guide keeps a transaction inside its module; ours spans every module a use case
orders, through the one data layer, and events follow the commit.*

### Orchestration and choreography

**From the guide.**

> In an orchestrated workflow:
>
> * A client calls the orchestrator with a business request.
> * The orchestrator invokes domain services in the correct order.
> * It tracks which steps were completed and which failed.
> * It decides how to recover: retry, compensate, or mark the workflow failed.
>
> For example, an order-orchestration service might:
>
> * Create an order record.
> * Call payment to charge the card.
> * Call fulfillment to reserve stock and schedule shipping.
> * Trigger email notifications.
>
> The orchestrator owns the workflow state: it knows where each order is in the process and why.

*From the guide:* [Managing Distributed Workflows › How Orchestration Works](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/#how-orchestration-works)

> In a choreographed workflow:
>
> * One service handles the initial request and emits an event.
> * Other services subscribe to that event and react, doing their part and emitting further events.
> * The chain continues until the business process is complete.
>
> For example:
>
> * Ticket service creates a ticket and emits `TicketCreated`.
> * Assignment service consumes `TicketCreated`, finds an expert, and emits `TicketAssigned`.
> * Notification service consumes `TicketAssigned`, sends a message to the customer, and emits
>   `NotificationSent`.
>
> There is no single place that “knows the whole story.” Each service only knows its part.

*From the guide:* [Managing Distributed Workflows › How Choreography Works](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/#how-choreography-works)

**In our code.** Both, at two scales:

![Orchestration, then choreography](patterns-book/figures/05-orchestration-choreography.svg)

*Figure 5.2 — Orchestration in the api, where `AskChatUseCase.ask` calls in order; choreography
across processes, where each event's queue delivers it to one handler and the chain ends there.*

The names map as: the guide's orchestrator ↔ `AskChatUseCase` (its steps in order, one transaction,
[ask-chat.use-case.ts#L31-L43](../../application/use-cases/chat/ask-chat.use-case.ts#L31-L43)); the
guide's `TicketCreated` → `TicketAssigned` chain ↔ `UserMessageCreated` heard by the reply,
`ChatInitialized` by the title. Our chains are one step long: no handler emits a further event. The
guide's "who owns the workflow state" ↔ the Run, whose status is the reply's state (Chapter 13). The
guide's sagas, local transactions with compensations, are not needed with one database (Chapter 25).

### The outbox

**From the guide.**

> As soon as you integrate via events, you hit the **dual-write problem**:
>
> > How do I update my database and publish an event without losing one or the other?
>
> The Outbox pattern solves this:
>
> * When you change an aggregate, you also store the new domain events in an outbox table or field
>   in the same transaction.
> * A relay process reads unpublished events from the outbox, publishes them to the message bus, and
>   marks them as sent.
> * Consumers are designed to handle duplicate events (at-least-once delivery).
>
> Result:
>
> * Either both state and events are committed, or neither is.
> * If publishing fails, you retry from the outbox instead of losing events.
>
> Without an outbox, every event-driven integration is sitting on a subtle race condition.

*From the guide:* [Integration of Bounded Contexts › Making messaging reliable: Outbox](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#making-messaging-reliable-outbox)

![The dual-write problem and the guide's outbox](patterns-book/figures/05-outbox-a-generic.svg)

*Figure 5.3 — The guide's dual-write problem and its outbox, in neutral names: the event becomes a
row of the same transaction, and a relay publishes it. Our version is in Chapter 23.*

**If we applied it.** Our send follows the commit, and the race the guide names is the recorded gap
of Chapter 13: a process that dies between the two leaves a Run `queued`. The before → after and the
label (should, when the trigger appears) are in Chapter 23, "Transactional Outbox".

### Publish-subscribe or point-to-point: the guide's trade-off

**From the guide.** A worked example that is our decision almost word for word:

> With a single topic:
>
> * The producer publishes once; all consumers subscribe.
> * Adding a new consumer is easy—just add a subscription.
> * All consumers share the same payload and retention settings.
>
> Trade-offs:
>
> * Extensibility: ✓ – cheap to add new consumers.
> * Contract governance: ✗ – one schema to keep all consumers happy.
> * Security/PII: ✗ – every consumer sees all fields unless you add extra mechanisms.
> * Operational tuning: ✗ – retention, partitioning, and throughput are shared.
>
> This style is great when you expect many similar consumers and relatively uniform data needs.
>
> ### Point-to-Point Queues
>
> With separate queues per consumer:
>
> * The producer sends messages to each consumer’s queue.
> * Each queue can have its own schema, retention, and throughput settings.
> * You can restrict payload fields per consumer.
>
> Trade-offs:
>
> * Extensibility: ✗ – adding a consumer requires explicit wiring and maybe new payload shaping.
> * Contract governance: ✓ – schemas can be tailored per consumer.
> * Security/PII: ✓ – least-privilege becomes much easier.
> * Operational tuning: ✓ – you can scale and monitor consumers independently.
>
> This style shines when security, compliance, and per-consumer SLAs matter more than plug-and-play
> onboarding.

*From the guide:* [Trade off analysis › Worked Example: Messaging Style for Fan-Out](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/#worked-example-messaging-style-for-fan-out)

**In our code.** We chose point-to-point: one queue per message class, each with its own visibility,
retry count and dead-letter queue (Chapter 10, "Datatype Channel"). The guide's "Operational tuning:
✓" ↔ replies at 15 minutes, titles at 2; its "Extensibility: ✗" ↔ the cost our decision records,
that a second listener runs inside the one handler. Chapter 23 shows the fan-out (a topic with a
queue per listener) for the day a second listener comes: it keeps each listener's own queue, so it
keeps the "✓" of both columns at the price of a topic.

![Fan-out trade-off: topic, queues, or both](patterns-book/figures/05-fanout-matrix.svg)

*Figure 5.4 — The guide's fan-out trade-off as a matrix: a single topic, our point-to-point queues
(replies at 15 minutes, titles at 2), and Chapter 23's topic with a queue per listener.*

### Remember

- Our transactions span modules inside a use case, a recorded departure from "local to a module".
- Orchestration in one process (use cases), choreography across processes (events), one step each.
- The guide's outbox closes the gap Chapter 13 names; Chapter 23 weighs it.
- Point-to-point was chosen for per-queue tuning; fan-out comes with a second listener.

## Chapter 6. Domain design

This chapter maps the guide's Domain-Driven Design pages onto the chat module: the language, the
kinds of subdomain, the building blocks, and the translation at the edge of the model.

### Ubiquitous language

**From the guide.**

> Simple rule: one meaning per term, one term per meaning. If you cannot say which one you mean,
> your model is already in trouble.

*From the guide:* [Modeling Business Domain › One meaning per term, one term per meaning](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/#one-meaning-per-term-one-term-per-meaning)

**In our code.** The glossary is the language, and a naming rule holds code to it:

```md
<!-- .claude/rules/design/name-and-body.md:27-30 -->
2. **One word per concept, one concept per word.** Before a new name, grep the unit for its
   synonyms and for the word's other uses. One verb for two acts in one flow is a pun; one act
   under two words, across a method, its model's function, its errors and its tests, a synonym. A
   word of the [glossary](../../../docs/knowledge/glossary.md) means only what its entry says.
```
([name-and-body.md#L27-L30](../../.claude/rules/design/name-and-body.md#L27-L30))

The names map as: the guide's "ambiguous terms" ↔ the glossary's "Not …" lines (a *Run* is not the
verb *run*); its "synonymous terms" ↔ the glossary's *Avoid* lists (an *Event* avoids "notification,
signal, message", [glossary.md › Queues](../knowledge/glossary.md#queues)).

![One word per concept, one concept per word](patterns-book/figures/06-ubiquitous-language.svg)

*Figure 6.1 — One word per concept: Run and Event each mean one thing, their synonyms are banned
(Avoid), and the verb run names another concept (Not).*

### Core, supporting and generic subdomains

**From the guide.**

> Generic subdomains are complicated problems that many companies share: identity, logging, payment
> gateways, basic accounting, and email delivery.
>
> They usually:
>
> * Have mature commercial products or open-source solutions.
> * Change slowly relative to your core.
> * Don’t differentiate yourself, as long as they are “good enough” and reliable.
>
> Here, your goal is to buy, integrate, and configure, not to innovate. You focus on stability,
> security, and cost.

*From the guide:* [What is the business domain? › Generic subdomains](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#generic-subdomains)

**If we applied it.** The repo does not classify its modules this way. By the guide's definitions,
`chat` (the conversation, its Runs and context) is core; `identity`, the recognising of a user by a
secret cookie, is generic, "identity" being the guide's first example. The guide's advice for a
generic subdomain is to "buy, integrate, and configure". Labelling the modules would add one line
per module to architecture.md; replacing `identity` with a product would remove a module and its
decisions. **Label: could**, with the trigger that `identity` must grow (OAuth, which [decisions.md
› Modules by capability](../knowledge/decisions.md#modules-by-capability) already names as its next
change).

- **Outcome.** A reader of architecture.md would know where effort goes: `chat` (Runs, context,
  replies) is built here; `identity` (a user recognised by a secret cookie, 143 lines outside its
  tests in `application/identity/`) is kept small and, once OAuth comes, integrated rather than
  grown.
- **Cost.** One line per module now; replacing `identity` with a product later removes a module and
  its `users` writes, and adds a vendor, its tokens checked in the api, and a decision to rewrite
  (Modules by capability).
- **Check.** The trigger is OAuth planned (decisions.md › Modules by capability names it); paid off
  if that change is planned as an integration of a product, not as new code in
  `application/identity/`.

![The guide's three kinds of subdomain](patterns-book/figures/06-subdomains-a-generic.svg)

*Figure 6.2 — The pattern: core, supporting and generic subdomains, from what sets the product apart
to what is bought and configured; the strategy lines are DDD's usual terms, not the guide's words.*

![Our modules labelled by kind, if we applied it](patterns-book/figures/06-subdomains-b-ours.svg)

*Figure 6.3 — If we applied it: `chat` labelled core and `identity` generic, one line each; once
`identity` must grow (OAuth), a product would replace it.*

Today → with the labels (sketch):

```md
<!-- docs/knowledge/architecture.md (sketch) -->
- `chat`: core subdomain, built here.
- `identity`: generic subdomain; with OAuth, integrate a product instead of growing it.
```

### Aggregates, domain events and repositories

**From the guide.**

> * An `Order` aggregate might contain an `Order` root entity and a collection of `OrderLine`
>   entities.
> * Invariant: total must equal the sum of lines, and you cannot add lines after the order is
>   shipped.
> * All changes go through methods on `Order` (like `addLine`, `ship`, `applyDiscount`), not by
>   poking at lines from outside.

*From the guide:* [Domain Model Building Blocks › Aggregates: enforcing invariants and consistency](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/#aggregates-enforcing-invariants-and-consistency)

> * They work with aggregates, not random rows: `add(order)`, `findById(orderId)`, `remove(order)`.
> * Methods should be named in the ubiquitous language (`findOverdueInvoicesFor(customerId)`), not
>   generic query builders.

*From the guide:* [Domain Model Building Blocks › Repositories: accessing aggregates with intent](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/#repositories-accessing-aggregates-with-intent)

**In our code.** The Run is the clearest aggregate-like unit: its status moves through one table of
allowed moves, and every move goes through a `RunMove` static, never by setting the field from
outside:

```ts
// application/chat/domain/run-move.ts:39-53
/** A Run's status moves, each returning the Run it makes, named for the move, not the status. */
export class RunMove {
  static readonly start = Effect.fn('RunMove.start')((run: RunFields) => move(run, 'generating'))

  /** Ends a Run with the reply `replyId` names, at its `usage`. */
  static readonly complete = Effect.fn('RunMove.complete')(
    (run: RunFields, replyId: MessageId, usage: RunUsage) =>
      move(run, 'done', { assistantMessageId: Option.some(replyId), usage: Option.some(usage) }),
  )

  /** Fails a Run with the full text of `cause`, its nested causes included. */
  static readonly fail = Effect.fn('RunMove.fail')((run: RunFields, cause: Cause.Cause<unknown>) =>
    move(run, 'failed', { failure: Option.some({ cause: Cause.pretty(cause) }) }),
  )
}
```
([run-move.ts#L39-L53](../../application/chat/domain/run-move.ts#L39-L53))

The names map as: the guide's `Order.ship` ↔ `RunMove.complete`; "you cannot add lines after the
order is shipped" ↔ `done` and `failed` allowing no move; "Reference other aggregates by ID" ↔ a Run
naming its chat and message by id. The guide's domain events ("past-tense messages … the minimal
data needed") ↔ our queue messages. **Where we depart**, twice: our models hold no members (rules
are statics of a class beside the model,
[.claude/rules/drizzle/models.md](../../.claude/rules/drizzle/models.md)), and our repositories take
a typed `where`, which is the guide's "generic query builder" in a typed form, rather than a method
named per question (Chapter 4, "Deep and shallow modules").

- **Outcome.** For the two departures: a Run would carry its moves as members
  (`run.complete(replyId, usage)`) and `RunRepository` would name each question
  (`findActiveFor(where)`), so the invariant and the query would read in the domain's words at the
  call.
- **Cost.** It breaks two rules, models hold no members
  ([.claude/rules/drizzle/models.md](../../.claude/rules/drizzle/models.md)) and a repository takes
  a typed `where` ([repositories.md](../../.claude/rules/drizzle/repositories.md)); every
  `Model.Class` and repository changes, and a repository grows a method per question, the shallow
  form of Chapter 4.
- **Check.** Presumably worth it only if the same question is rebuilt as a `where` in several
  services; `git grep -n activeRunStatuses -- application` shows one such question, used in
  `reply-chat.service.ts` and `run-state.ts` today.

![An aggregate: Order beside Run and RunMove](patterns-book/figures/06-aggregate.svg)

*Figure 6.4 — The guide's `Order` changes only through its methods; our Run changes only through
`RunMove`'s statics, checked by `moveRunRules`, and no caller sets `status` itself.*

### Anti-corruption layer

**From the guide.**

> An Anti-corruption Layer is how a downstream context says “no” politely:
>
> * You wrap the upstream API in a translation layer.
> * The ACL converts the upstream model into your own concepts and language.
> * Your domain model stays clean; only the translator knows about upstream weirdness.

*From the guide:* [Integration of Bounded Contexts › Anti-corruption Layer](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#anti-corruption-layer)

![ChatAssistant as the anti-corruption layer](patterns-book/figures/06-acl.svg)

*Figure 6.5 — `ChatAssistant` as the anti-corruption layer: the provider's `generateText` result is
mapped and decoded into `AssistantReply`, so only the translator knows the provider's shape.*

**In our code.** `ChatAssistant` translates Anthropic's response into the chat's own shape, and no
other code sees the provider's types:

```ts
// application/chat/infrastructure/chat-assistant.llm.ts:70-85
/**
 * What a reply's call returns. Decoding drops the U+0000 a message's `text` refuses, as a reply
 * is not refused for it.
 */
export class AssistantReply extends Schema.Class<AssistantReply>('AssistantReply')({
  text: Schema.String.pipe(
    Schema.decodeTo(
      Message.fields.text,
      SchemaTransformation.transform({
        decode: (text) => Str.replaceAll(text, '\u0000', ''),
        encode: (text) => text,
      }),
    ),
  ),
  usage: RunUsage,
}) {}
```
([chat-assistant.llm.ts#L70-L85](../../application/chat/infrastructure/chat-assistant.llm.ts#L70-L85))

The names map as: the upstream model ↔ the provider's `generateText` result (its usage counts, its
`response-metadata` part); the translator ↔ `ChatAssistant.reply`'s mapping and `AssistantReply`'s
decode; "your own concepts" ↔ `RunUsage` and a message's text. This is also Part V's Gateway
(Chapter 21) seen from the domain's side.

### Remember

- The glossary is the ubiquitous language; `name-and-body.md` holds code to one word per concept.
- By the guide's kinds, `chat` is core and `identity` generic; the repo does not label them (could).
- A Run behaves as an aggregate through `RunMove`; models hold no members (a departure).
- `ChatAssistant` is the anti-corruption layer in front of the language model.

## Chapter 7. Characteristics and trade-offs

This chapter gives the guide's way of stating what the system must do well, and shows where the repo
records its trade-offs and where it does not state its qualities yet.

### Quality attribute scenarios

**From the guide.**

> Use **quality attribute scenarios**—concrete, testable statements that remove ambiguity. A
> scenario names the trigger (stimulus) and its context (environment) and states the required
> response in measurable terms. For example: “Under peak traffic (environment), when a node fails
> (stimulus), the system restores service within five seconds with no data loss (response).”
> Scenarios can describe runtime behavior, anticipated growth and change, or exploratory “what-if”
> situations that surface hidden risks.

*From the guide:* [What is an Architecture Characteristic? › How to Specify Them](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/#how-to-specify-them)

![A quality attribute scenario, generic](patterns-book/figures/07-quality-scenario-a-generic.svg)

*Figure 7.1 — The pattern: a stimulus, its environment and a response in measurable terms, in the
guide's own example.*

![Our reliability scenario, if we applied it](patterns-book/figures/07-quality-scenario-b-ours.svg)

*Figure 7.2 — If we applied it: the prose of the decision on a Run's job becomes a scenario whose
response is a number a test can check, a retry accepted within the queue's 15 minutes.*

**If we applied it.** The repo states its qualities inside decisions, as prose. Before, from the
decision on a Run's job:

```md
<!-- docs/knowledge/decisions.md:2078-2081 -->
- **Why:** the start runs whole and the handler sits on all that follows it, so no failure or
  interrupt of the reply leaves the Run started for the next delivery, and the reply reads as if
  nothing failed. A race of two deliveries is decided by the guard in the write, with no lock in
  the process ([Guards in the write, no lock](#guards-in-the-write-no-lock)).
```
([decisions.md#L2078-L2081](../../docs/knowledge/decisions.md#L2078-L2081))

After, the same intent as a scenario (sketch; 15 minutes is the reply queue's visibility):

```md
- **Scenario (reliability):** when a worker dies while it replies (stimulus), under normal load
  (environment), the Run is failed and its chat accepts a retry within the queue's visibility,
  15 minutes (response), and no reply is lost or written twice.
```

**Label: could.** The decisions already hold the facts; scenarios would give each a measurable
response and a place to test it. Trigger: a quality the team must report on (an SLA, an on-call
target).

- **Outcome.** The reply's reliability (a dead worker's Run failed and retryable within the reply
  queue's 15 minutes) and its speed would each carry a number in `decisions.md` that a test or an
  alarm can hold, instead of prose a reviewer reads.
- **Cost.** A scenario line in each decision that names a quality, and someone to choose the
  numbers; a number nothing measures is a promise nothing checks, so each scenario wants a dynamic
  check (Chapter 8) or an alarm.
- **Check.** The trigger is a target the team must report on (an SLA, an on-call target); paid off
  when each scenario names the test or metric that measures it, such as `make test-e2e` for the
  reply's flow.

### Trade-off analysis

**From the guide.**

> Every interesting architecture decision is a trade-off. You never get scalability, simplicity,
> flexibility, and cost all maximized at once—you pick what to sacrifice. Trade-off analysis is the
> discipline of making those sacrifices *explicit*: naming the options, rating them on the
> dimensions that matter, and recording why you chose one path over another.

*From the guide:* [Trade off analysis › introduction](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/)

**In our code.** Every decision has a **Rejected** field (the options not chosen and why) and a
**Cost** field (what the chosen option sacrifices):

```md
<!-- docs/knowledge/decisions.md:10-11 -->
Each decision has seven fields: **Why**, **Sources**, **Rejected**, **Cost**, **Guarded by**, **If
reversed** and **Revisit when**. The guide is the Software Architecture Guild's
```
([decisions.md#L10-L11](../../docs/knowledge/decisions.md#L10-L11))

The names map as: the guide's "naming the options" ↔ **Rejected**; "rating them on the dimensions
that matter" ↔ **Cost** in prose (no matrix); "recording why" ↔ **Why**. The guide's matrix form
(options as columns, dimensions as rows, ✓ and ✗) is not used; Chapter 5 shows one of its matrices
next to our choice.

- **Outcome.** A decision that rates several options on the same dimensions (point-to-point against
  a topic, Chapter 5) would show the comparison at a glance, and a reader would see which dimension
  decided it.
- **Cost.** A table per such decision in `decisions.md`, kept in step with the **Rejected** and
  **Cost** prose; ✓ and ✗ cells drop the conditions the prose states.
- **Check.** Presumably worth it for a decision whose **Rejected** names three or more options; paid
  off if reviews of such a decision stop asking "why not X" for an option the matrix already rates.

![A trade-off matrix beside our decision fields](patterns-book/figures/07-trade-off.svg)

*Figure 7.3 — The guide's matrix beside our fields: **Rejected** names the options, **Cost** rates
the chosen one in prose, **Why** records the choice.*

### Remember

- Qualities live in decisions as prose; scenarios with measurable responses would make them testable
  (could).
- Every decision records its rejected options and its cost: the guide's trade-off analysis, without
  the matrix.

## Chapter 8. Decisions and governance

This chapter maps the guide's decision records and fitness functions onto `decisions.md` and the
repo's guards, and lists the guide's topics that do not bear on this codebase.

### Architecture decision records

**From the guide.**

> * **Title** – A short, descriptive name (for example, “ADR-007: Event-Driven Integration Between
>   Billing and Orders”).
> * **Status** – Current state of the decision (proposed, accepted, deprecated, superseded).
> * **Context** – The background: problem, constraints, risks, and any relevant technical or
>   business drivers.
> * **Decision** – The choice you made, clearly and concretely stated.
> * **Consequences** – The expected impact, both positive and negative, including trade-offs and
>   follow-up work.
> * **Governance** – How the decision will be enforced and verified (reviews, tests, checks).
> * **Notes / Alternatives** – Options considered and why they were rejected, plus any
>   implementation notes.
>
> This structure forces you to think through not just “what” but “why”, “so what”, and “how we keep
> it true”.

*From the guide:* [Architectural Decisions Records › Typical structure of an ADR](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/#typical-structure-of-an-adr)

**In our code.** `decisions.md` is the log: one decision per `###` entry, seven fields each.

| The guide's field | Our field |
|---|---|
| Title | the entry's `###` heading (`### Records open, rules called`) |
| Status | none; an entry not yet merged opens with "**On `<branch>`, not merged.**" |
| Context | the entry's first paragraph and **Why** |
| Decision | the entry's first paragraph |
| Consequences | **Cost**, **If reversed** |
| Governance | **Guarded by** |
| Notes / Alternatives | **Rejected**, **Sources** |
| (none) | **Revisit when** |

![A decisions.md entry read as an ADR](patterns-book/figures/08-adr-anatomy.svg)

*Figure 8.1 — An entry of `decisions.md` read as an ADR: each field tagged with the guide's field it
plays; Status has no field, and Revisit when has no counterpart in the guide.*

**Where we depart.** The guide's "A `/adrs` directory … incremental numbers" ↔ one page, by the
repo's rule: an ADR folder under `docs/` is banned, and a decision changed is rewritten in place,
its history in `git log` and its ticket ([decisions.md › Decisions recorded in one
page](../knowledge/decisions.md#decisions-recorded-in-one-page)). So there is no "superseded"
status: the page holds only what binds today.

- **Outcome.** A file per decision with a Status would keep a superseded decision readable beside
  the one that replaced it, so a reader sees why a decision changed without `git log`.
- **Cost.** A folder of ADR files, which the repo's CLAUDE.md bans by name; every link to `decisions.md#…`
  rewritten; and two places to read for what binds today.
- **Check.** The trigger is a question about a replaced decision that `git log -p --
  docs/knowledge/decisions.md` cannot answer quickly; presumably rare while one team writes the
  decisions.

### Fitness functions and conformance checks

**From the guide.**

> Fitness functions are executable checks that evaluate a specific characteristic against
> thresholds. They operationalize architecture by encoding expectations directly in pipelines or
> runtime checks (for example, page load time under simulated peak, or scaling behavior as users
> increase). Static fitness functions assess properties at rest (like code structure), while dynamic
> ones observe runtime or under load (like latency SLO conformance).

*From the guide:* [Measuring and Governing › Fitness Functions](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/#fitness-functions)

> Once you have models, you can encode architectural rules as machine-checkable constraints. For
> example:
>
> * “Classes in the UI package must not depend on repository classes.”
> * “Service A must not access database B.”
> * “All outbound HTTP calls from this component must go through a specific gateway library.”
>
> Static conformance tools can run these checks on every build, turning architecture rules into
> living tests rather than static documents.

*From the guide:* [Architecture Reconstruction and Conformance › Rule-Based Conformance Checking](https://software-architecture-guild.com/guide/architecture/validation/architecture-reconstruction-and-conformance/#rule-based-conformance-checking)

![Fitness functions inside make check](patterns-book/figures/08-fitness-toolchain.svg)

*Figure 8.2 — Our static fitness functions are gates of `make check`: `tsc -b` with the isolated
linker and `MessageQueue.handlers`' types, and Biome's GritQL plugin, whose message names its
decision.*

**In our code.** The static fitness functions are tool configuration, run by `make check`: Biome's
GritQL plugin, the isolated linker, `tsc -b`, and types such as `MessageQueue.handlers`' `missing`.
One rule of the plugin:

```grit
// .misc/lint/biome-imports.grit:45-59
  specifier($source) where {
    $filename <: ring($ring),
    $ring <: or {
      "apps/api",
      "apps/worker",
      "apps/web"
    },
    $source <: r"['\"`]@app-template/([a-z0-9-]+).*['\"`]"($workspace),
    not $workspace <: or {
      "application",
      "kernel",
      "packages"
    },
    register_diagnostic(span=$source, message="an app imports no other app and no runtime, whatever its manifest declares: only @app-template/{application,kernel,packages}/… (decisions.md › Independent apps)")
  },
```
([biome-imports.grit#L45-L59](../../.misc/lint/biome-imports.grit#L45-L59))

The names map as: the guide's "Classes in the UI package must not depend on repository classes" ↔
`apps/web` importing nothing but `packages/ui`; "Service A must not access database B" ↔
`kernel/data`'s client refused in a module's `services/`; "living tests" ↔ a Biome diagnostic that
names its decision. **Where we depart:** the guide's modular-monolith page says "Enforce rules with
architectural tests … in the CI"; the repo writes no architecture test code, only configuration, and
leaves to review what no tool sees ([decisions.md › Guards are
configuration](../knowledge/decisions.md#guards-are-configuration)).

- **Outcome.** For the departure, architecture tests in CI: a rule no configuration sees would fail
  the build, such as a `queue.send` inside `transaction.run`, which only
  `.claude/rules/design/writes-and-sends.md` and review hold today (decisions.md › Jobs as queue
  messages, "Cost"), or the blocks of `module-imports.md` and `handlers.md`.
- **Cost.** Test code to keep, which "Guards are configuration" rejects ("a fitness test is code to
  keep, and drifts"), and a parser or graph tool the repo lacks (dependency-cruiser was rejected for
  that); the decision is rewritten.
- **Check.** The trigger is a breach of a review-only rule that reached `main`; count such findings
  in the reviewer's Rules pass reports, and a test pays off when `make check` refuses the next one.

![A dynamic fitness function, generic](patterns-book/figures/08-dynamic-fitness-a-generic.svg)

*Figure 8.3 — The pattern: drive the system, measure a runtime property, and fail the build when it
breaks its threshold.*

![Our e2e reply, measured, if we applied it](patterns-book/figures/08-dynamic-fitness-b-ours.svg)

*Figure 8.4 — If we applied it: the e2e run that awaits a reply would measure it and fail past a
budget, a number a quality scenario (Chapter 7) would set.*

**If we applied dynamic fitness functions.** None runs today. The e2e run waits for a reply with
`Effect.timeout('15 seconds')` (`apps/e2e/api/chat.e2e.ts`), but that is an upper bound on waiting,
not a budget, and its assistant is scripted, so it measures no real model. A fitness function would
land there (sketch):

```ts
// apps/e2e/api/chat.e2e.ts (sketch): a reply within its budget, measured, not just awaited
expect(Duration.toMillis(elapsed)).toBeLessThan(30_000)
```

**Label: could**, with a quality scenario to measure against (Chapter 7).

- **Outcome.** For the dynamic function: a slow reply flow (api, SQS, worker, Postgres) would fail
  `make test-e2e` against a budget. Today `apps/e2e/api/chat.e2e.ts` already polls a Run with
  `Effect.timeout('15 seconds')`, a ceiling that fails only a stalled flow, not a slow one.
- **Cost.** A budget to choose and keep; the e2e's assistant is scripted (`scriptedAnswers` in
  `apps/e2e/testing/stand.test-layer.ts`), so it measures our code and floci, not the model; a tight
  budget may fail on a slow CI runner.
- **Check.** Paid off when a regression in the reply's flow fails CI's `make test-e2e` job before
  review; the trigger is a quality scenario with a number (Chapter 7).

### What does not bear on us

| Guide topic | Why not here | Treated in |
|---|---|---|
| [Microservices](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/), [space-based](https://software-architecture-guild.com/guide/architecture/styles/space-based/), [orchestration-driven](https://software-architecture-guild.com/guide/architecture/styles/orchestration-driven/) styles | One team, one database; no service fleet or in-memory grid | [Chapter 26](#chapter-26-distributed-styles) |
| [Microkernel](https://software-architecture-guild.com/guide/architecture/styles/microkernel-monolith/), [pipeline](https://software-architecture-guild.com/guide/architecture/styles/pipeline-monolith/) monoliths | No plugins and no staged data flow | [Chapter 28](#chapter-28-the-other-monoliths) |
| [Managing analytical data](https://software-architecture-guild.com/guide/architecture/boundaries/managing-analytical-data/), data mesh | No analytics store; the Run's usage is the only measure kept | [Chapter 29](#chapter-29-data-history-and-long-flows) |
| Sidecars and service mesh ([sharing](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/)) | No service-to-service network | [Chapter 27](#chapter-27-the-edge-and-the-migration) |
| CQRS and event sourcing ([bounded contexts](https://software-architecture-guild.com/guide/architecture/domains/bounded-contexts/), [building blocks](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/)) | Reads and writes share one model per record; state is current rows | [Chapter 29](#chapter-29-data-history-and-long-flows) |
| [Integration patterns](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) between teams (partnership, conformist, open-host) | One team owns every module | [Chapter 30](#chapter-30-working-across-contexts-and-teams) |
| [Discovering domains](https://software-architecture-guild.com/guide/architecture/domains/discovering-domains-and-contexts/), EventStorming, [domains evolution](https://software-architecture-guild.com/guide/architecture/domains/domains-evolution/) | Practices for workshops, not code; the owner settles the domain | [Chapter 30](#chapter-30-working-across-contexts-and-teams) |
| [Availability](https://software-architecture-guild.com/guide/architecture/characteristics/availability/), [usability](https://software-architecture-guild.com/guide/architecture/characteristics/usability/), [interoperability](https://software-architecture-guild.com/guide/architecture/characteristics/interoperability/) | No stated target yet; see "Quality attribute scenarios" (Chapter 7) | [Chapter 31](#chapter-31-quality-attributes-one-by-one) |
| [Economic analysis](https://software-architecture-guild.com/guide/architecture/validation/economic-analysis/), [risk analysis](https://software-architecture-guild.com/guide/architecture/validation/risk-analysis/), [evaluation](https://software-architecture-guild.com/guide/architecture/validation/architecture-evaluation/), [metrics](https://software-architecture-guild.com/guide/architecture/validation/architecture-metrics/) | Organisation-level practices; the decisions' Cost and Revisit when carry what the repo needs | [Chapter 33](#chapter-33-validation-and-the-architecture-process) |
| [Documentation](https://software-architecture-guild.com/guide/architecture/documentation/overview-documenting-architecture/) views, [diagramming](https://software-architecture-guild.com/guide/architecture/documentation/diagraming-and-presenting/), [architectural description](https://software-architecture-guild.com/guide/architecture/documentation/architectural-description/) | The repo's docs are `docs/knowledge/`, one owner per fact, with Mermaid diagrams | [Chapter 32](#chapter-32-documentation-views) |
| [Architecture process](https://software-architecture-guild.com/guide/architecture/fundamentals/architecture-process/), [sample architecture](https://software-architecture-guild.com/guide/architecture/fundamentals/sample-architecture/) (katas) | The repo's process is its lab ([sdd.md](../knowledge/sdd.md)) | [Chapter 33](#chapter-33-validation-and-the-architecture-process) |

### Remember

- `decisions.md` is the ADR log: one entry per decision, seven fields, rewritten in place.
- The fitness functions are configuration (Biome, the linker, `tsc`), not architecture tests.
- No dynamic fitness function runs yet; one waits for a stated quality target (could).

---

# Part III. Messaging

This part follows one chat message from a client to the assistant's reply, and names every
[Enterprise Integration Pattern](https://www.enterpriseintegrationpatterns.com/) (EIP) it passes
through. It is the part of the code where patterns are densest, and the part where a wrong change
loses a user's reply.

![Part III: one message and the patterns it passes](patterns-book/figures/p3-overview.svg)

*Part III at a glance — One chat message from a client to the reply, with the eight
patterns it passes and the dead-letter branch.*

## Chapter 9. One chat message, end to end

This chapter gives you the whole journey in one picture, so the next four chapters have a map.

The user types "Hello" in a chat. The api must store the message, answer at once, and let the worker
ask the language model, which can take minutes. A queue sits between them.

![One chat message end to end, steps 1 to 13](patterns-book/figures/09-journey.svg)

*Figure 9.1 — One chat message end to end; the step numbers are the ones the table below uses.
Blue marks the message's path.*

The patterns on the way, in the order a message meets them:

| Step | What happens | Pattern (EIP unless marked) | Chapter |
|---|---|---|---|
| 4 | message and Run commit together, before any send | (send after commit; Transactional Outbox *not* applied) | 7, 17 |
| 5 | `UserMessageCreated`, a class of ids | Message, Event Message | 4 |
| 5 | the service calls `send`, not SQS | Messaging Gateway | 5 |
| 5–6 | class ↔ JSON body | Message Translator | 5 |
| 6 | `RawQueue` over SQS or Alchemy's binding | Channel Adapter | 5 |
| 6 | one queue per message class, one consumer group | Point-to-Point, Datatype Channel | 4 |
| 8 | Lambda invoked by SQS, or a loop of long polls | Event-Driven / Polling Consumer | 6 |
| 8 | many Lambdas or fibers take from one queue | Competing Consumers | 6 |
| 9 | consumer decodes, calls the handler | Service Activator | 6 |
| 10 | a second delivery finds the Run already started or done | Idempotent Receiver | 7 |
| — | after 3 failed deliveries the message moves aside | Dead Letter Channel | 7 |

And the patterns it does **not** meet: no Publish-Subscribe Channel (one listener per message), no
Request-Reply (a client reads the Run through the api, no reply message), no Transactional Outbox
(the send follows the commit directly). Part VI says which of these we should add.

### Remember

- The api stores, sends and answers `202`; the worker answers the user later, through the Run.
- One message class, one SQS queue, one handler.
- A client learns the outcome through the api by reading the Run, not from a reply message.

## Chapter 10. The message and its channel

This chapter explains what travels on the queue and why each kind of message gets its own queue.

### Message, Event Message and Command Message

**Problem.** Two processes share no memory. The api must hand the worker enough to do the work, in a
form both can read, without sharing objects or a call stack.

**Pattern.** A
[Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/Message.html) is a packet
of data with a header and a body, sent on a channel. EIP names its intent: a [Command
Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CommandMessage.html) asks
the receiver to do something; an [Event
Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventMessage.html) tells
listeners that something happened.

**In our code.** A queue message is a class built by `QueueMessage`:

```ts
// application/chat/infrastructure/chat-queue.messages.ts:9-23
/** The ids every chat message carries: its chat, the chat's user and the message it is about. */
const ids = { chatId: ChatId, userId: UserId, messageId: MessageId }

/**
 * How a reply's queue delivers: its visibility is Lambda's ceiling, as a reply may take minutes,
 * and a message the reply failed three times waits in the dead-letter queue.
 */
const replyDelivery = { visibilityTimeout: Duration.minutes(15), maxReceiveCount: 3 }

/** The user's message `messageId` was stored in the chat `chatId`, of the user `userId`. */
export class UserMessageCreated extends QueueMessage<UserMessageCreated>()(
  'UserMessageCreated',
  ids,
  { name: 'user-message-created', ...replyDelivery },
) {}
```
([chat-queue.messages.ts#L9-L23](../../application/chat/infrastructure/chat-queue.messages.ts#L9-L23))

Three things to notice:

1. **The body is ids only.** No user text. The text stays in Postgres; the message only points at
   it. This keeps the user's words out of SQS and out of logs, where message fields are written
   (`QueueMessage`'s doc says so,
   [queue-message.ts#L27](../../packages/aws/queue/queue-message.ts#L27)). EIP calls this a [Claim
   Check](https://www.enterpriseintegrationpatterns.com/patterns/messaging/StoreInLibrary.html):
   store the payload, send a reference. The repo's reasons match the pattern's: the text in the
   event would put the user's words in a second store and in logs, and tie the ask's length limit to
   SQS's message size ([decisions.md › Jobs as queue
   messages](../knowledge/decisions.md#jobs-as-queue-messages), "Rejected").
2. **The class names its queue and its delivery.** `name`, `visibilityTimeout`, `maxReceiveCount`
   live on the class as the static `queue`. Search for the class and you find its senders, its
   handler and its queue.
3. **It is named as an event.** `UserMessageCreated` says what happened, not what to do.

![Ids travel on SQS; the text stays in Postgres](patterns-book/figures/10-claim-check.svg)

*Figure 10.1 — Claim Check: the text stays in Postgres, the queue carries ids, the worker reads
the text back by id.*

That third point needs care. By EIP's test, `UserMessageCreated` behaves partly like a command: if
nobody handles it, the Run stays `queued` forever, and the sender settles a refused send by failing
the Run. The repo knows this. Its own decision says the test for a job is "Unheard, does the system
break, and does the sender settle a refused send?", and that the owner made the reply's two messages
events anyway, accepting the cost ([decisions.md › Jobs as queue
messages](../knowledge/decisions.md#jobs-as-queue-messages)). `ChatInitialized` (the title) is a
pure event: unheard, the chat stays untitled, and its refused send is ignored
([ask-chat.use-case.ts#L40-L41](../../application/use-cases/chat/ask-chat.use-case.ts#L40-L41)).

![The job test on the two chat events](patterns-book/figures/10-event-or-command.svg)

*Figure 10.2 — The repo's job test applied to both chat events: `UserMessageCreated` behaves as a
command, `ChatInitialized` is a true event.*

**Why it works here.** An event name keeps the sender ignorant of who listens. The api says "a
message was created"; the worker decides that this means "reply". When a second listener comes
(Chapter 23), the sender does not change.

**Cost.** The name promises more freedom than the sender has: the api still depends on someone
replying. A reader who trusts the name ("just an event, safe to drop") would be wrong.

### Point-to-Point Channel

**Problem.** A reply must be written once. If every worker received every message, every worker
would answer.

**Pattern.** A [Point-to-Point
Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PointToPointChannel.html)
delivers each message to exactly one of its receivers. Several receivers may listen, but only one
gets a given message.

![One receiver per delivery; the message hides](patterns-book/figures/10-point-to-point.svg)

*Figure 10.3 — Point-to-Point on SQS: one receiver takes `m1`, the others do not see it while it
is hidden, and a delete removes it.*

**In our code.** Every queue is an SQS standard queue, which is point-to-point by nature: a receive
hides the message from other receivers for the visibility timeout, and a delete removes it. Our
template declares it:

```ts
// runtime/templates/sqs-queue.template.ts:24-37
export const SQSQueue = <const Id extends string>(id: Id, delivery: QueueDelivery) => {
  const queue = Effect.gen(function* () {
    const deadLetter = yield* SQS.Queue(ResourceName.buildDeadLetter(id), {})
    return yield* SQS.Queue(id, {
      visibilityTimeout: delivery.visibilityTimeout,
      redrivePolicy: {
        deadLetterTargetArn: deadLetter.queueArn,
        maxReceiveCount: delivery.maxReceiveCount,
      },
    })
  })

  return EffectClass(`SQSQueue<${id}>`, queue, { delivery })
}
```
([sqs-queue.template.ts#L24-L37](../../runtime/templates/sqs-queue.template.ts#L24-L37))

**Why it works here.** Each message has exactly one listener today, so one-of-many delivery is what
we want.

**Cost.** SQS standard queues deliver *at least* once, not exactly once. "Exactly one receiver"
holds per delivery, but a message can be delivered twice. Chapter 13 shows how the handlers survive
that.

### Datatype Channel

**Problem.** If one queue carries several kinds of message, the receiver must look inside each one
to know what it is, and every kind shares one visibility timeout, one retry count and one
dead-letter queue. A slow reply and a quick title would be tuned as one.

**Pattern.** A [Datatype
Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DatatypeChannel.html)
carries one type of data only. The receiver knows the type from the channel alone.

**In our code.** "One message, one queue" is enforced by the type system. `MessageQueue.of` refuses
a list in which two classes name the same queue:

```ts
// packages/aws/queue/message-queue.ts:69-73
/** `messages` as given when no two share a queue, else with the shared names named. */
type OneQueueEach<L extends ReadonlyArray<QueueMessageClass>> = L &
  ([Repeated<QueueNames<L>>] extends [never]
    ? unknown
    : { readonly sharedQueue: Repeated<QueueNames<L>> })
```
([message-queue.ts#L58-L62](../../packages/aws/queue/message-queue.ts#L69-L73))

If you list two classes on `chat-events`, `tsc` asks for a property `sharedQueue` that names the
shared queue. And each queue gets its own delivery settings: replies 15 minutes, titles 2 minutes
([chat-queue.messages.ts#L35-L39](../../application/chat/infrastructure/chat-queue.messages.ts#L35-L39)).

**Why it works here.** The repo tried the other way first: one queue per module, events told apart
by `_tag`. It was rejected because every event shared one visibility, throughput and dead-letter
queue ([decisions.md › Jobs as queue messages](../knowledge/decisions.md#jobs-as-queue-messages),
"Rejected"). With one type per channel, the consumer decodes with one schema and no dispatch on a
tag.

![One queue per module vs one queue per class](patterns-book/figures/10-datatype-channel.svg)

*Figure 10.4 — Datatype Channel: the rejected queue per module beside ours, a queue per class
with its own settings.*

**Cost.** Each message costs a queue, a dead-letter queue, a Lambda, an event source mapping and its
IAM statements. For the chat that is three of each. Renaming a queue makes a new queue and loses
what the old one held.

### Remember

- A queue message is a `Schema.TaggedClass` of ids, with its queue as a static.
- `UserMessageCreated` is named as an event but its sender needs it heard; `ChatInitialized` is a
  true event.
- Every queue is point-to-point (one receiver per delivery) and carries one type (one class).
- `tsc` refuses two classes on one queue.

## Chapter 11. Sending: gateway, translator, adapter

This chapter shows the three layers a send passes through, and why a domain service never sees SQS.

![The layers of a send and the value at each](patterns-book/figures/11-send-layers.svg)

*Figure 11.1 — The layers a send passes through, and the value each hands to the next.*

### Messaging Gateway

**Problem.** If services call the SQS client, every service knows about queue URLs, request shapes,
encoding and SQS errors, and none can be tested without SQS.

**Pattern.** A [Messaging
Gateway](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingGateway.html)
wraps the messaging system behind a domain-shaped interface. The application calls a method; the
gateway builds and sends the message.

**In our code.** A module gets its gateway from `MessageQueue.of`:

```ts
// application/chat/infrastructure/chat-queue.messages.ts:41-45
/** The chat's messages, each on its own queue: the one list the stack and the worker derive from. */
export const ChatQueueMessages = [UserMessageCreated, MessageRetried, ChatInitialized] as const

/** The service that sends the chat's messages, each to its own queue. */
export const ChatMessageQueue = MessageQueue.of(ChatQueueMessages)
```
([chat-queue.messages.ts#L41-L45](../../application/chat/infrastructure/chat-queue.messages.ts#L41-L45))

The service sees one method, typed to the chat's messages alone:

```ts
// application/chat/services/ask-chat.service.ts:89-93
      const event = new UserMessageCreated({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
      })
      const sent = yield* queue.send(event).pipe(failRunOnRefusal(run))
```
([ask-chat.service.ts#L89-L93](../../application/chat/services/ask-chat.service.ts#L89-L93))

`send` takes `UserMessageCreated | MessageRetried | ChatInitialized`, nothing else. It logs a
refused send under the queue's name and the message's ids
([message-queue.ts#L153-L162](../../packages/aws/queue/message-queue.ts#L164-L173)).

![The gateway in production and in tests](patterns-book/figures/11-gateway.svg)

*Figure 11.2 — Messaging Gateway: one typed method for the services; `recordMessages` swaps it in
tests.*

**Why it works here.** The chat's services stay in the chat's words. Tests swap the gateway with
`recordMessages(ChatMessageQueue)` and assert on the messages sent, with no SQS.

**Cost.** The gateway's service key is built from the queue names
(`MessageQueue<user-message-created,message-retried,chat-initialized>`), so two modules never share
one; but renaming a queue changes the key too.

### Message Translator

**Problem.** A queue carries strings. The app speaks branded ids and classes. Something must turn
one into the other in both directions, and must refuse a body that does not fit.

**Pattern.** A [Message
Translator](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageTranslator.html)
converts a message from one format to another, so sender and receiver need not share a format.

**In our code.** One line derives both directions from the class:

```ts
// packages/aws/queue/message-queue.ts:102-104
/** The codec of a message's body: its class's JSON form, as a string. */
const buildCodec = (message: QueueMessageClass) =>
  Schema.fromJsonString(Schema.toCodecJson(message))
```
([message-queue.ts#L91-L93](../../packages/aws/queue/message-queue.ts#L102-L104))

The sender encodes with it ([#L157](../../packages/aws/queue/message-queue.ts#L157)); the consumer
decodes with it ([#L108](../../packages/aws/queue/message-queue.ts#L108)). A body that fails to
decode is logged and reported as failed, so it is not lost.

![One codec, both directions; a rename strands](patterns-book/figures/11-translator.svg)

*Figure 11.3 — Message Translator: one codec per class, both directions; renaming the class
strands the messages in flight.*

There is a second translator, less visible. The process's poll loop receives messages in the SDK's
`ReceiveMessage` shape, but the consumer expects the Lambda event's `SqsEvent` shape. The loop
translates one into the other before calling the same `consume`:

```ts
// packages/aws/queue/raw-queue.ts:214-220
    const handleBatch = Effect.fnUntraced(function* (Messages: ReadonlyArray<ReceivedMessage>) {
      const event = yield* decodeEvent({
        Records: Arr.map(Messages, (message) => ({
          messageId: message.MessageId,
          body: message.Body,
        })),
      }).pipe(Effect.orDie)
```
([raw-queue.ts#L214-L220](../../packages/aws/queue/raw-queue.ts#L214-L220))

So both hosts feed the consumer one canonical shape. (EIP's
[Normalizer](https://www.enterpriseintegrationpatterns.com/patterns/messaging/Normalizer.html)
routes several formats to translators that produce one; we have two sources and one target, a small
instance of the same idea.)

![Two receive shapes, one SqsEvent](patterns-book/figures/11-normalizer.svg)

*Figure 11.4 — Two receive shapes, one `SqsEvent`: the poll loop translates, so one `consume`
serves both hosts.*

**Why it works here.** The schema is the single source of the format. A field added to the class is
added to the wire, the encoder and the decoder in one edit.

**Cost.** The `_tag` travels on the wire. Renaming a class strands messages in flight under the old
tag: they no longer decode and go to the dead-letter queue after three deliveries ([decisions.md ›
Jobs as queue messages](../knowledge/decisions.md#jobs-as-queue-messages), "Cost").

### Channel Adapter

**Problem.** The same send must work over the AWS SDK (a process, given URLs) and over Alchemy's
binding (a Lambda, given the resource, which also grants IAM rights). The app should not care.

**Pattern.** A [Channel
Adapter](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ChannelAdapter.html)
connects an application to a messaging system, so the application can send and receive without
knowing the system's API.

**In our code.** `RawQueue`'s layers are channel adapters (they are also GoF adapters, Chapter 20).
The Lambda's binds each queue by its resource:

```ts
// packages/aws/queue/raw-queue.ts:150-167
  static readonly layerSqsBinding = <R>(
    queues: Record.ReadonlyRecord<string, Effect.Effect<SqsQueue, never, R>>,
  ) =>
    Layer.effect(
      RawQueue,
      Effect.gen(function* () {
        const sendMessages = yield* Effect.all(Record.map(queues, (queue) => SendMessage(queue)))

        const send = (queue: string, MessageBody: string) =>
          Record.get(sendMessages, queue).pipe(
            Effect.fromOption(() => `no queue bound under the name ${queue}`),
            Effect.flatMap((sendMessage) => sendMessage({ MessageBody })),
            Effect.asVoid,
            Effect.mapError((cause) => new QueueError({ cause })),
          )
        return { send }
      }),
    ).pipe(Layer.provide(SendMessageHttp))
```
([raw-queue.ts#L150-L167](../../packages/aws/queue/raw-queue.ts#L150-L167))

The process's ([#L122-L136](../../packages/aws/queue/raw-queue.ts#L122-L136)) has the same shape
over `SQSService` and a record of URLs.

![The channel adapter on each host](patterns-book/figures/11-channel-adapter.svg)

*Figure 11.5 — Channel Adapter per host: what the binding does at deploy and where it runs, what
the process reads at start and per send.*

**Why it works here.** The binding does two jobs at once in Alchemy: it reads the queue's URL where
the Lambda runs and grants `sqs:SendMessage` at deploy. Putting it behind `RawQueue` keeps that
power without leaking Alchemy into `application/`, which may not import it.

**Cost.** Names are strings at this level. Nothing ties the names an app sends to the record of
bound queues at compile time; a missing one fails at run time with a `QueueError` (the doc comment
says so, [#L143-L149](../../packages/aws/queue/raw-queue.ts#L143-L149)).

### Remember

- Services call `<Module>MessageQueue.send`, a Messaging Gateway typed to the module's messages.
- One `Schema` codec, derived from the class, translates both ways.
- The poll loop translates SQS's receive shape into the Lambda event's, so one consumer serves both
  hosts.
- `RawQueue`'s layers are the channel adapters; names are strings below the gateway.

## Chapter 12. Receiving: consumers and activators

This chapter shows how a message gets from SQS into a handler on each host, and why the handler
never sees SQS either.

![Receiving on two hosts, one consume](patterns-book/figures/12-receive-hosts.svg)

*Figure 12.1 — Receiving on two hosts: both feed one `consume`, the Service Activator, which runs
the handler and reports failures.*

### Polling Consumer and Event-Driven Consumer

**Problem.** Someone must take messages off the queue. On AWS, Lambda can be invoked by SQS. A Bun
process on a laptop has no such trigger.

**Pattern.** A [Polling
Consumer](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PollingConsumer.html)
asks the channel for messages when it is ready. An [Event-Driven
Consumer](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventDrivenConsumer.html)
is called by the messaging system when a message arrives.

**In our code.** Both, one per host, behind the same `consume`:

- **Event-driven, on a Lambda**: `RawQueue.subscribe` hands `consume` to Alchemy's
  `consumeQueueMessages`, which sets up the SQS event source mapping
  ([raw-queue.ts#L175-L179](../../packages/aws/queue/raw-queue.ts#L175-L179)). The function
  `MessageQueue.subscriber(consumers)` returns asks for one message per invocation, because a Lambda
  timeout retries its whole batch
  ([message-queue.ts#L246-L269](../../packages/aws/queue/message-queue.ts#L246-L269)).
- **Polling, in a process**: `RawQueue.poll` runs long polls of 1 s, keeps up to 10 batches in
  flight, hides each batch again every 10 s while it runs, and deletes what succeeded
  ([raw-queue.ts#L192-L272](../../packages/aws/queue/raw-queue.ts#L192-L272)).

![Who starts the receive on each host](patterns-book/figures/12-consumers.svg)

*Figure 12.2 — Who starts the receive: SQS invokes the Lambda; the process asks SQS.*

The re-hide is worth a look, because it solves a problem only the polling host has:

```ts
// packages/aws/queue/raw-queue.ts:221-227
      const keepHidden = hide(Messages, visibilitySeconds).pipe(
        Effect.ignore,
        Effect.delay(rehideEvery),
        Effect.forever,
      )

      const { batchItemFailures } = yield* consume(event).pipe(Effect.raceFirst(keepHidden))
```
([raw-queue.ts#L221-L227](../../packages/aws/queue/raw-queue.ts#L221-L227))

A process under `bun --watch` dies on every save without running finalizers. With a short visibility
(30 s) that is renewed while the work runs, a message from a killed process comes back within 30 s
instead of the queue's 15 minutes
([raw-queue.ts#L80-L87](../../packages/aws/queue/raw-queue.ts#L80-L87)).

![Re-hiding a batch every 10 s](patterns-book/figures/12-rehide-timeline.svg)

*Figure 12.3 — Visibility on the polling host: a batch re-hidden every 10 s comes back within 30
s of a kill, not after 15 minutes.*

**Why it works here.** The worker's handlers do not know which consumer runs them. The process host
makes local work fast (a save restarts in about 360 ms, measured in [alchemy-native-apps.md › The
apps' classes](alchemy-native-apps.md#the-apps-classes)); the Lambda host is what production runs.

**Cost.** We own about 80 lines of polling code that Lambda users never need, and its behaviour
(delete after success, hand back failures) must match the event source mapping's by hand. Chapter 24
discusses replacing it with Alchemy's own process-side event source.

### Competing Consumers

**Problem.** One reply can take minutes. If one consumer handled one message at a time, a second
user would wait behind the first.

**Pattern.** [Competing
Consumers](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CompetingConsumers.html)
are several consumers on one point-to-point channel. Each message goes to one of them, so they share
the load.

**In our code.** On AWS, the platform does it: SQS invokes as many concurrent Lambda instances as
the queue needs (Lambda's SQS scaling; our code sets no limit). In a process, the poll loop is a
small pool of competing fibers: up to `batchesInFlight = 10` batches at once
([raw-queue.ts#L72-L78](../../packages/aws/queue/raw-queue.ts#L72-L78)).

![Lambdas and 10 batches compete for messages](patterns-book/figures/12-competing-consumers.svg)

*Figure 12.4 — Competing Consumers on each host, and the race they open on one Run.*

**Why it works here.** The work of each message is independent: one Run per user message.

**Cost.** Competing consumers can race on one record. Two deliveries of the same message can run at
the same instant on two Lambdas. The write guard on the Run's status decides the race (Chapter 13).

### Service Activator

**Problem.** The handler that replies is ordinary business code. If it decoded SQS records and built
batch responses itself, every handler would repeat that plumbing, and a bug there would lose
messages.

**Pattern.** A [Service
Activator](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingAdapter.html)
connects a messaging channel to a service that knows nothing of messaging. It receives the message,
extracts the request, calls the service, and handles the outcome.

**In our code.** `MessageQueue.on` pairs a class with a handler; `buildConsumer` is the activator:

```ts
// packages/aws/queue/message-queue.ts:106-132
const buildConsumer = <R>({ message, handle }: QueueMessageHandler<QueueMessageClass, R>) => {
  const decode = Schema.decodeEffect(buildCodec(message))

  // A defect becomes a failure, so its record is reported as a failed handler's is.
  const run = (record: SqsEvent['Records'][number]) =>
    decode(record.body).pipe(
      Effect.tapError((error) =>
        Effect.logError('queue message does not decode', Cause.fail(error)),
      ),
      Effect.flatMap((body) =>
        handle(body).pipe(
          Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
          Effect.sandbox,
        ),
      ),
      Effect.mapError(() => ({ itemIdentifier: record.messageId })),
      Effect.annotateLogs({ queueMessageId: record.messageId }),
    )

  const consume = (event: SqsEvent) =>
    Effect.partition(event.Records, (record) => run(record), { concurrency: 'unbounded' }).pipe(
      Effect.map(([, batchItemFailures]) => ({ batchItemFailures })),
      Effect.annotateLogs({ queue: message.queue.name }),
    )
  return { message, consume } satisfies QueueMessageConsumer<R>
}
```
([message-queue.ts#L95-L121](../../packages/aws/queue/message-queue.ts#L106-L132))

![Every record ends listed or deleted](patterns-book/figures/12-service-activator.svg)

*Figure 12.5 — Service Activator: each record's outcome; every failure becomes an
`itemIdentifier`, so `consume` never fails.*

The handler it activates is plain domain code over a service:

```ts
// application/chat/queue-handlers/chat-queue.handlers.ts:13-17
export const ChatQueueHandlers = [
  MessageQueue.on(UserMessageCreated, UserMessageCreatedHandler.handle),
  MessageQueue.on(MessageRetried, MessageRetriedHandler.handle),
  MessageQueue.on(ChatInitialized, ChatInitializedHandler.handle),
] as const
```
([chat-queue.handlers.ts#L13-L17](../../application/chat/queue-handlers/chat-queue.handlers.ts#L13-L17))

And the app joins every module's handlers once, checked by `tsc`:

```ts
// application/queue-handlers.ts:11
export const AppQueueHandlers = MessageQueue.handlers(AppQueueMessages, [...ChatQueueHandlers])
```
([queue-handlers.ts#L11](../../application/queue-handlers.ts#L11))

`MessageQueue.handlers` refuses, at compile time, a listed message with no handler (`missing`), a
handler for an unlisted message (`unlisted`) and a message handled twice (`repeated`)
([message-queue.ts#L69-L86](../../packages/aws/queue/message-queue.ts#L80-L97)).

**Why it works here.** The consumer's type is `Effect<SqsBatchResponse, never, R>`: the `never`
means every failure has become a reported record. A handler cannot forget to report.

**Cost.** The partial-batch response is SQS-specific. A move to another broker means a new consumer
shape (the handlers would not change).

### Message Dispatcher (partly)

**Pattern.** A [Message
Dispatcher](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageDispatcher.html)
is one consumer on a channel that hands each message to one of several performers.

**In our code, partly.** `AppQueueHandlers` is a `Map` from queue name to consumer, and each host
picks from it: a Lambda per queue chooses its consumer by `WORKER_QUEUE`
([worker.app.ts#L65-L69](../../runtime/apps/worker.app.ts#L65-L69)), and the process polls every
queue with its own consumer
([message-queue.ts#L206-L225](../../packages/aws/queue/message-queue.ts#L217-L236)). Inside the poll
loop, batches go to up to 10 fibers. But the choice is by *channel*, never by message content: each
channel carries one type, so there is nothing to dispatch on. That is why EIP's [Content-Based
Router](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ContentBasedRouter.html)
has no place here (Chapter 25).

![A map by queue name, not by content](patterns-book/figures/12-dispatcher.svg)

*Figure 12.6 — Message Dispatcher, partly: a map from queue name to consumer, read by channel,
never by content.*

The Lambda side binds the handlers first, then the queue and the layer.
`MessageQueue.subscriber(consumers)` takes the consumers and returns the subscribe function, its
`layer` typed by the services those handlers read
([message-queue.ts#L246-L269](../../packages/aws/queue/message-queue.ts#L246-L269)). The worker
binds it once:

```ts
// apps/worker/worker.layer.ts:73
  static readonly subscribe = MessageQueue.subscriber(AppQueueHandlers)
```
([worker.layer.ts#L73](../../apps/worker/worker.layer.ts#L73))

Each worker Lambda then calls `WorkerApp.subscribe(message, { queue, layer: WorkerAppLambda })`
([worker.app.ts#L51](../../runtime/apps/worker.app.ts#L51)).

### Remember

- Lambda: event-driven consumer, one message per invocation. Process: polling consumer, 10 batches
  in flight, re-hidden every 10 s.
- Both hosts call the same `consume`, which never fails: every failure becomes a `batchItemFailures`
  entry.
- Handlers are plain domain code; `MessageQueue.on` and `buildConsumer` activate them.
- `tsc` makes sure each listed message has exactly one handler.
- `WorkerApp.subscribe` is `MessageQueue.subscriber(AppQueueHandlers)`: the handlers are bound
  first, so the Lambda's `layer` is checked against what they read.

## Chapter 13. When delivery goes wrong

This chapter shows what happens when a message is delivered twice, never handled, or cannot be read,
and which patterns keep the user's reply safe.

### Idempotent Receiver

**Problem.** SQS standard queues deliver at least once. A Lambda can time out after writing. Two
deliveries of one message can run at the same instant. If the handler ran its work twice, the user
would get two replies, or one reply would overwrite the other.

**Pattern.** An [Idempotent
Receiver](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html)
can safely receive the same message several times. EIP gives two ways: remember the ids of messages
already handled and drop duplicates, or make the operation itself idempotent. microservices.io's
[Idempotent
Consumer](https://microservices.io/patterns/communication-style/idempotent-consumer.html) is the
same idea, with the processed-ids table as its main form.

**In our code.** We use the second way: the record's status decides, and no table of handled message
ids exists. The reply starts only a Run that is still `queued`, and the write that starts it is
guarded:

```ts
// application/chat/services/reply-chat.service.ts:60-69
    // Reads the message's active Run and starts it; a Run some worker started was left by a worker that
    // died, so it fails as it is read.
    const start = Effect.fnUntraced(function* (where: ReplyChatWhere) {
      const active = yield* runs.getOne({ ...where, status: activeRunStatuses })
      const queued = yield* RunPolicy.ensureUnstarted(active).pipe(
        Effect.onError((cause) => failUnanswered(active, cause)),
      )

      return yield* runs.update(queued, yield* RunMove.start(queued))
    })
```
([reply-chat.service.ts#L60-L69](../../application/chat/services/reply-chat.service.ts#L60-L69))

What each second delivery meets:

| The Run when the duplicate arrives | What happens | Where |
|---|---|---|
| `done` or `failed` | no active Run: `RunNotFoundError`, logged as "reply skipped", the message acknowledged | [chat.handler.ts#L22-L23](../../application/chat/queue-handlers/chat.handler.ts#L22-L23) |
| `generating` (a worker died mid-reply) | `RunStartedError`: the Run is failed, the user can retry | [reply-chat.service.ts#L64-L66](../../application/chat/services/reply-chat.service.ts#L64-L66) |
| `queued`, two deliveries at once | both read `queued`; the loser's guarded `generating` write dies, the winner replies | [decisions.md › A Run's job on interrupt and on two deliveries](../knowledge/decisions.md#a-runs-job-on-interrupt-and-on-two-deliveries) |

![What a second delivery meets](patterns-book/figures/13-idempotent.svg)

*Figure 13.1 — Idempotent Receiver: the three cases a duplicate meets; the guarded write decides
the race.*

The title is idempotent the same way. It writes only to a chat that is still untitled:

```ts
// application/chat/services/title-chat.service.ts:33-37
      // Only the user's untitled chat takes the title, so a rename by the user always wins.
      yield* chats.update(
        { title: Option.some(proposed) },
        { id: where.chatId, userId: where.userId, title: Option.none() },
      )
```
([title-chat.service.ts#L33-L37](../../application/chat/services/title-chat.service.ts#L33-L37))

The Run's moves are a small state machine, checked by a table
([run-move.ts#L12-L18](../../application/chat/domain/run-move.ts#L12-L18)):

![The Run's states and moves](patterns-book/figures/13-run-states.svg)

*Figure 13.2 — A Run's states: the only moves `moveRunRules` allows; `done` and `failed` end it.*

**Why it works here.** The Run already exists to show the user the reply's status, so it can also be
the de-duplication record at no extra cost. A processed-ids table would be a second status for the
same work, which the repo rejected for jobs ([decisions.md › Jobs as queue
messages](../knowledge/decisions.md#jobs-as-queue-messages)).

**Cost.** Idempotent in effect is not idempotent in cost. A duplicate title delivery calls the
language model again before the guarded write refuses it: we pay for the tokens, then drop the
answer. A duplicate reply that arrives after a retry can fail the retry's Run, and the user must
retry again (the decision lists this cost).

### Dead Letter Channel

**Problem.** A message whose handler fails every time (a bug, or a body that never decodes) would be
delivered forever, wasting work and hiding other messages.

**Pattern.** A [Dead Letter
Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DeadLetterChannel.html) is
where the messaging system moves a message it cannot deliver. EIP separates it from the [Invalid
Message
Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/InvalidMessageChannel.html),
for messages that arrive but make no sense to the receiver.

**In our code.** Every queue gets a dead-letter queue and a redrive policy from the template (the
excerpt in Chapter 10,
[sqs-queue.template.ts#L26-L32](../../runtime/templates/sqs-queue.template.ts#L26-L32)): after
`maxReceiveCount` deliveries (3 for every chat queue), SQS moves the message. We have no separate
invalid-message channel: a body that does not decode is reported as failed like any other, so it
lands in the same dead-letter queue after three tries
([message-queue.ts#L100-L104](../../packages/aws/queue/message-queue.ts#L111-L115)).

![Three failed deliveries, then the dead-letter queue](patterns-book/figures/13-dlq-timeline.svg)

*Figure 13.3 — Dead Letter Channel on a reply's queue: three receives, each hidden 15 minutes,
then the move; nothing reads it.*

**Why it works here.** A handler's defect is either a bug, which recurs, or a passing store error.
Returning the record lets a passing error succeed on the next delivery, and keeps a bug's message
instead of losing it.

**Cost.** Nothing reads the dead-letter queues. A reply whose message was dead-lettered leaves its
Run active and its chat busy until someone repairs it by hand ([decisions.md › Jobs as queue
messages](../knowledge/decisions.md#jobs-as-queue-messages), "Cost"; [roadmap.md ›
Later](../knowledge/roadmap.md#later)).

### Send after commit, and the gap it leaves

**Problem.** The Run and its message must exist before the worker reads them. If the api sent the
message inside the transaction, SQS could deliver it before the commit, and the worker would find
nothing.

**In our code.** The send comes after the commit, and a refused send fails the Run:

```ts
// application/chat/services/ask-chat.service.ts:73-93
      // The message and its Run commit together, and alone: a Run that loses the race keeps no
      // message, and a send inside the transaction could be delivered before its Run commits.
      const { message, run } = yield* Effect.gen(function* () {
        // … messages.create, runs.create …
      }).pipe(transaction.run)

      const event = new UserMessageCreated({ /* … */ })
      const sent = yield* queue.send(event).pipe(failRunOnRefusal(run))
```
([ask-chat.service.ts#L73-L93](../../application/chat/services/ask-chat.service.ts#L73-L93))

**The gap.** If the api process dies between the commit and the send, no message is sent and the Run
stays `queued` for good. The repo records this cost and its ways out (a ledger of jobs, an outbox
row sent by a poller, a sweep of active Runs) ([roadmap.md › Later](../knowledge/roadmap.md#later),
"From `reply-run`"). This is exactly the problem the Transactional Outbox solves; Chapter 23 weighs
it.

![Three orders of commit and send](patterns-book/figures/13-send-order.svg)

*Figure 13.4 — Three orders of commit and send: inside the transaction, ours after the commit,
and the outbox of Chapter 23.*

### Remember

- Idempotency comes from the Run's status and guarded writes, not from a table of handled ids.
- A duplicate is skipped (`done`/`failed`), fails a stuck Run (`generating`), or loses a write race
  (`queued`).
- Every queue has a dead-letter queue after 3 deliveries; undecodable bodies go there too; nothing
  reads it yet.
- The send follows the commit; a crash between the two leaves a Run `queued`. That is the known gap.

### Questions

1. Should a dead-letter queue have a reader (an alarm, or a sweep that fails the Run)? Today a
   dead-lettered reply leaves a chat busy until someone repairs it by hand.
2. Is the title's double cost (a second model call on a duplicate delivery) worth a cheap check
   ("still untitled?") before the call? It would not replace the guarded write, which still decides
   races.


---

# Part IV. Effect-native patterns

This part takes each of the 15 chapters of Harry Solovay's talk ["Advanced Effect Design
Patterns"](https://youtu.be/_tSGby_q890) (Effect Miami #3) and puts the talk's own example next to
our code. Each pattern has the same three pieces:

1. **From the talk**: the talk's example, copied as it is from the talk's repository
   ([harrysolovay/effect-miami](https://github.com/harrysolovay/effect-miami), pinned to commit
   `936e06a`, the head of `main`), with the file, the lines and the minute of the video where it is
   shown.
2. **In our code**: where our code already does the same thing, with the names mapped; or **If we
   applied it**: our current code, the same code with the pattern, what it would cost and whether
   the book files it as should, could or don't (Chapter 22 defines the three).
3. **Why it works here** or **why not**, in a few lines.

These patterns are newer than the catalogs in Parts III and V and are tied to Effect: they use
`Context.Service`, `Layer`, `Schema` and Effect's context as building blocks. The talk's repository
has no license file, so each quoted block is kept short and attributed ([Appendix
C](#appendix-c-sources)).

![The talk's chapters by what our code does with each](patterns-book/figures/p4-overview.svg)

*Part IV at a glance — The talk's chapters, sorted into what our code does, what it could add on a
trigger, and what it does not apply.*

The chapter names below are the video's chapter titles on YouTube. Where the slide deck titles a
chapter differently, the slide title is in the second column:

| Chapter on YouTube | Slide title, where it differs | Starts | Here | Form |
|---|---|---|---|---|
| Service factories | | [0:00](https://youtu.be/_tSGby_q890?t=0) | Chapter 14 | in our code |
| The Layer is the plugin | | [3:57](https://youtu.be/_tSGby_q890?t=237) | Chapter 14 | in our code; if applied |
| Capabilities in metadata | | [8:20](https://youtu.be/_tSGby_q890?t=500) | Chapter 14 | if applied (don't) |
| Registering layers | Layers that register | [50:24](https://youtu.be/_tSGby_q890?t=3024) | Chapter 14 | if applied (don't) |
| Carrying context | | [15:50](https://youtu.be/_tSGby_q890?t=950) | Chapter 15 | in our code |
| Branching conversations | | [11:43](https://youtu.be/_tSGby_q890?t=703) | Chapter 15 | if applied (don't) |
| Iframe RPC servers | An iframe as an RPC server | [43:30](https://youtu.be/_tSGby_q890?t=2610) | Chapter 15 | if applied (don't) |
| Errors that render themselves | | [20:10](https://youtu.be/_tSGby_q890?t=1210) | Chapter 16 | in our code; if applied |
| Atomic file writes | Atomic writes | [22:47](https://youtu.be/_tSGby_q890?t=1367) | Chapter 16 | in our code |
| Variant schemas | | [26:00](https://youtu.be/_tSGby_q890?t=1560) | Chapter 16 | in our code |
| Dynamic meta-schemas | Schemas from the model | [40:58](https://youtu.be/_tSGby_q890?t=2458) | Chapter 16 | if applied (don't) |
| Shared configuration | | [29:32](https://youtu.be/_tSGby_q890?t=1772) | Chapter 17 | in our code; if applied |
| Comparing AI models | Comparing models | [34:22](https://youtu.be/_tSGby_q890?t=2062) | Chapter 18 | if applied (could) |
| Decision models | Decision models overview | [37:50](https://youtu.be/_tSGby_q890?t=2270) | Chapter 18 | if applied (could) |
| Agent traits | Traits | [51:20](https://youtu.be/_tSGby_q890?t=3080) | Chapter 18 | in our code; if applied |

## Chapter 14. Services and layers

This chapter covers the four talk patterns about how a service is declared and how a layer plugs it
in: two we use (service factories, the layer as the plugin point for host leaves) and two we do not
(capabilities in metadata, layers that register).

### Service factories

**From the talk.** A family of `PubSub` topics, one per event, each declared in one line. The
factory wraps `Context.Service` in a curried function and attaches the schema and the layer with
`Object.assign`:

```ts
export const Service =
  <Self>() =>
  <Id extends string, Item extends S.Top>(id: Id, schema: Item) => {
    const tag = Context.Service<Self, PubSub.PubSub<Item["Type"]>>()(id)
    const layer = Layer.effect(tag, PubSub.unbounded<Item["Type"]>())
    return Object.assign(tag, { schema, layer })
  }
```
*From the talk:* [slides.md, lines 106-112](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L106-L112)
at [0:00](https://youtu.be/_tSGby_q890?t=0).

```ts
export class OrderPlaced
  extends Topic.Service<OrderPlaced>()("app/OrderPlaced", Order) {}
export class OrderShipped
  extends Topic.Service<OrderShipped>()("app/OrderShipped", Shipment) {}
export class UserSignedUp
  extends Topic.Service<UserSignedUp>()("app/UserSignedUp", User) {}
export class PaymentFailed
  extends Topic.Service<PaymentFailed>()("app/PaymentFailed", PaymentFailure) {}
```
*From the talk:* [slides.md, lines 134-141](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L134-L141)
at [0:00](https://youtu.be/_tSGby_q890?t=0).

![Topic.Service, QueueMessage, MessageQueue.of](patterns-book/figures/14-service-factory.svg)

*Figure 14.1 — A service factory: one call per member builds a base class and attaches statics with
`Object.assign`; callers see an ordinary class.*

**In our code.** Two factories have exactly this shape. `MessageQueue.of` is the closest: a service
key built in a function, with the layer and the list of messages attached by `Object.assign`:

```ts
// packages/aws/queue/message-queue.ts:177-180
    return Object.assign(key, {
      messages: messages as L,
      layer: Layer.effect(key, make),
    })
```
([message-queue.ts#L177-L180](../../packages/aws/queue/message-queue.ts#L177-L180))

`QueueMessage` is the same trick on a schema class: `Schema.TaggedClass<Self>()` in place of
`Context.Service<Self>()`, the queue's options attached as a static:

```ts
// packages/aws/queue/queue-message.ts:29-45
export const QueueMessage =
  <Self>() =>
  <const Tag extends string, const Fields extends Schema.Struct.Fields, const Name extends string>(
    tag: Tag,
    fields: Fields,
    queue: QueueOptions<Name>,
  ) =>
    // WORKAROUND(no issue): a static set on the class, not a subclass of it, as TypeScript refuses
    // to extend a base whose instance type is generic (TS2509); the caller's class extends this.
    Object.assign(
      Schema.TaggedClass<Self>()(tag, fields) as Schema.Class<
        Self,
        Schema.TaggedStruct<Tag, Fields>,
        unknown
      >,
      { queue },
    )
```
([queue-message.ts#L29-L45](../../packages/aws/queue/queue-message.ts#L29-L45))

A member is one line, as in the talk: `class UserMessageCreated extends
QueueMessage<UserMessageCreated>()('UserMessageCreated', ids, { name: 'user-message-created', … })
{}`
([chat-queue.messages.ts#L19-L23](../../application/chat/infrastructure/chat-queue.messages.ts#L19-L23)).
The names map as: `Topic.Service` ↔ `QueueMessage` and `MessageQueue.of`; the talk's `schema` ↔ our
class's fields (the class *is* the schema); the talk's `layer` ↔ `ChatMessageQueue.layer`;
`OrderPlaced` ↔ `UserMessageCreated`. The stack's templates (`EffectClass`, `SQSQueue`,
`AuroraDatabase`) are a third factory of the same kind
([effect-class.ts#L9-L18](../../runtime/common/effect-class.ts#L9-L18)).

**Why it works here.** The repo wants one class to hold everything about one thing; the owner asked
for it in these words: "each UserMessageCreated is as single holder of it" ([decisions.md › Jobs as
queue messages](../knowledge/decisions.md#jobs-as-queue-messages), "Why"). A factory makes that
cheap, and consumers never learn a factory was involved: `yield* ChatMessageQueue` is an ordinary
service.

**Cost.** Type tricks to learn once: the `<Self>()` curry; a cast inside `QueueMessage`, as
TypeScript refuses to extend a class whose instance type is generic (TS2509, the `WORKAROUND`
comment above); and conditional types (`OneQueueEach`) whose errors read as a missing property
`sharedQueue`. The talk's "signature hygiene" (an interface naming the returned type, for clearer
hovers) is not done yet.

### The Layer is the plugin

**From the talk.** A library asks its user for a `Layer` that provides Effect's generic
`LanguageModel`, and never names a provider. The user's config hands one over; the library validates
it with `S.declare` and unwraps it:

```ts
import { XConfig } from "x-your-package"

export default {
  layerLanguageModel: OpenRouterLanguageModel.layer({
    model: "anthropic/claude-sonnet-5.5",
  }).pipe(
    Layer.provide(OpenRouterClient.layerConfig({
      apiKey: Config.Redacted("OPENROUTER_API_KEY"),
    })),
  ),
} satisfies XConfig
```
*From the talk:* [slides.md, lines 296-306](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L296-L306)
at [3:57](https://youtu.be/_tSGby_q890?t=237).

```ts
export type XConfig = typeof XConfig.Type
export const XConfig = S.Struct({
  layerLanguageModel: S.declare(
    (u): u is Layer.Layer<LanguageModel.LanguageModel, unknown, HttpClient.HttpClient> =>
      Layer.isLayer(u),
  ),
})

export const layer = Effect.gen(function* () {
  const module = yield* Effect.promise(() => import(configUrl))
  const config = yield* S.decodeUnknownEffect(XConfig)(module.default)
  return config.layerLanguageModel.pipe(Layer.orDie)
}).pipe(Layer.unwrap)
```
*From the talk:* [slides.md, lines 332-344](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L332-L344)
at [3:57](https://youtu.be/_tSGby_q890?t=237).

![The talk: a LanguageModel layer as a plugin](patterns-book/figures/14-lm-layer-a-generic.svg)

*Figure 14.2 — The talk's plugin: the user's config builds a `LanguageModel` layer; the library imports
it, checks it is a `Layer` and provides it.*

**In our code, for the host leaves.** `ApiApp.layer` asks for `RawQueue`, `PgClient`, the HTTP
platform and `SecureCookie` and never names SQS's SDK or Alchemy's binding. Each host hands its
layers over, as the talk's user does; this is the Lambda's:

```ts
// runtime/apps/api.app.ts:29-36
const ApiAppLambda = ApiApp.layer.pipe(
  Layer.provide([
    RawQueue.layerSqsBinding(AppMessageQueues),
    DatabaseClient.layerClientFromAurora(Database),
    Http.Platform,
    SecureCookieByStage,
  ]),
)
```
([api.app.ts#L29-L36](../../runtime/apps/api.app.ts#L29-L36))

The names map as: the talk's library ↔ `ApiApp.layer`; `layerLanguageModel` ↔
`RawQueue.layerSqsBinding(…)` and `DatabaseClient.layerClientFromAurora(…)`; the user's config file
↔ the host's entry (`runtime/apps/api.app.ts` here, `ApiApp.layerProcess` for a process, Chapter 2).
We do not validate the layer with `S.declare`: `tsc` checks it at the root, as both sides are our
code.

![ApiApp.layer and the layers a host hands it](patterns-book/figures/14-layer-plugin.svg)

*Figure 14.3 — The same plugin shape for our host leaves: `ApiApp.layer` leaves four leaves open and
the Lambda's root hands a layer for each.*

**If we applied it to the language model.** Today `ChatAssistant` builds Anthropic's models from
names:

```ts
// application/chat/infrastructure/chat-assistant.llm.ts:116-124
  make: Effect.fnUntraced(function* (models: ChatAssistantModels) {
    const replyModel = yield* AnthropicLanguageModel.make({
      model: models.replyModel,
      config: {
        system: ChatAssistantPrompt.reply,
        max_tokens: 16_000,
        cache_control: { type: 'ephemeral' },
      },
    })
```
([chat-assistant.llm.ts#L116-L124](../../application/chat/infrastructure/chat-assistant.llm.ts#L116-L124))

With the pattern, the worker's root hands a layer per output, each providing `LanguageModel`
(sketch, not compiled; `AnthropicLanguageModel.layer` is in the vendored
`repos/effect/packages/ai/anthropic/src/AnthropicLanguageModel.ts:843`):

```ts
// application/chat/infrastructure/chat-assistant.llm.ts (sketch)
interface ChatAssistantModels {
  readonly reply: Layer.Layer<LanguageModel.LanguageModel>
  readonly summary: Layer.Layer<LanguageModel.LanguageModel>
  readonly title: Layer.Layer<LanguageModel.LanguageModel>
}
const modelOf = (layer: Layer.Layer<LanguageModel.LanguageModel>) =>
  Effect.gen(function* () {
    return yield* LanguageModel.LanguageModel
  }).pipe(Effect.provide(layer))
// in make: const replyModel = yield* modelOf(models.reply)

// apps/worker/worker.layer.ts (sketch)
ChatAssistant.layer({
  reply: AnthropicLanguageModel.layer({
    model: 'claude-sonnet-5-5',
    config: { system: ChatAssistantPrompt.reply, max_tokens: 16_000 },
  }),
  // summary, title …
})
```

![ChatAssistant today and over LanguageModel layers](patterns-book/figures/14-lm-layer-b-ours.svg)

*Figure 14.4 — Our assistant today and as a plugin: the worker's root would hand a `LanguageModel`
layer per output, and the provider's settings and the prompts move with it (magenta).*

**Cost and label: could.** The provider's settings (`system`, `max_tokens`, `cache_control`,
`thinking`) are Anthropic's, so they move to the root, and the prompts with them, which today stay
inside the assistant on purpose. It buys nothing with one provider. Trigger: a second provider, an
internal gateway, or a comparison of models ([roadmap.md, line
1077](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk); Chapter 24).

- **Outcome.** The worker's root would choose the provider and model of each output (reply, summary,
  title) by handing a `LanguageModel` layer, so a second provider or an internal gateway is a change
  in `apps/worker/worker.layer.ts` alone, with none inside `ChatAssistant`.
- **Cost.** `ChatAssistantModels` and `make` in `chat-assistant.llm.ts` change; Anthropic's settings
  (`system`, `max_tokens`, `cache_control`, `thinking`) and the prompts move to the root;
  "The language model in the kernel" in decisions.md is rewritten. With one provider it buys
  nothing.
- **Check.** The trigger is a second provider, a gateway or a comparison of models (roadmap, line
  1077); paid off when that change leaves `chat-assistant.llm.ts` out of its `git diff --stat`.

### Capabilities in metadata

**From the talk.** Payment schemes are tags listed in plain data. The code walks the tags and asks
the context, with `Effect.serviceOption`, which ones were provided; providing a layer is the act of
turning a scheme on:

```ts
type Adapter = (deployment: Deployment) => Effect.Effect<Payload>

class Erc3009 extends Context.Service<Erc3009, Adapter>()("Erc3009") {}
class Permit2 extends Context.Service<Permit2, Adapter>()("Permit2") {}
class SolanaTransfer extends Context.Service<SolanaTransfer, Adapter>()("SolanaTransfer") {}
```
*From the talk:* [slides.md, lines 419-423](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L419-L423)
at [8:20](https://youtu.be/_tSGby_q890?t=500).

```ts
const pay = Effect.fn(function* (deployments: Record<string, Deployment>) {
  for (const [network, deployment] of Object.entries(deployments)) {
    for (const scheme of deployment.schemes) {
      const adapter = yield* Effect.serviceOption(scheme)
      if (Option.isSome(adapter)) {
        // use the scheme
      }
    }
  }
  return yield* new NoSupportedScheme()
})
```
*From the talk:* [slides.md, lines 493-503](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L493-L503)
at [8:20](https://youtu.be/_tSGby_q890?t=500).

![Schemes found by Effect.serviceOption](patterns-book/figures/14-capabilities-a-generic.svg)

*Figure 14.5 — Capabilities in metadata: the code walks the listed tags and asks the context which ones
were provided.*

**If we applied it.** There is no optional capability in the product: every service an app reads is
required, and `tsc` checks the root provides it. The nearest thing is a `Context.Reference` with a
default, which a root may override but need not provide:

```ts
// apps/api/identity/identity.handler.ts:13-16
export const SecureCookie = Context.Reference<boolean>(
  '@app-template/apps/api/identity/SecureCookie',
  { defaultValue: () => true },
)
```
([identity.handler.ts#L13-L16](../../apps/api/identity/identity.handler.ts#L13-L16))

A capability in metadata would land where a feature is present in some deployments only, for example
a moderation step some stages provide (sketch):

```ts
// a module's service (sketch): moderate only where a Moderation layer was provided
const moderation = yield* Effect.serviceOption(Moderation)
```

![A forgotten layer: tsc error or silent None](patterns-book/figures/14-capabilities-b-ours.svg)

*Figure 14.6 — In our app, an optional service would move a forgotten layer from a `tsc` error at the
root to a silent `None` at run time.*

**Label: don't.** An optional service hides a missing layer until run time, which is the check the
repo gets from `tsc` today. Revisit if a feature must be switched on per deployment by the layers
provided.

- **Outcome.** A feature present in some stages only (the moderation sketch) would switch on by
  providing its layer at a root, with no flag and no `*ByKind` row.
- **Cost.** A forgotten layer moves from a `tsc` error at the root to a silent `None` at run time,
  and each optional service needs tests with and without its layer.
- **Check.** The trigger is a feature some deployments must run and others must not; until then `git
  grep -n serviceOption -- application apps kernel packages runtime` stays empty, as it is today.

### Registering layers

**From the talk.** A `Context.Reference` holds a `Map`; a layer that provides nothing adds a handler
to it, its context captured; a dispatcher looks handlers up by name:

```ts
type Handler = (input: string) => Effect.Effect<string>

class HandlerRegistry extends Context.Reference<Map<string, Handler>>("app/HandlerRegistry", {
  defaultValue: () => new Map(),
}) {}
```
*From the talk:* [slides.md, lines 2388-2392](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2388-L2392)
at [50:24](https://youtu.be/_tSGby_q890?t=3024).

```ts
const layerHandler = <R>(name: string, f: (input: string) => Effect.Effect<string, never, R>) =>
  Effect.gen(function* () {
    const registry = yield* HandlerRegistry
    const context = yield* Effect.context<R>()
    registry.set(name, flow(f, Effect.provideContext(context)))
    return Layer.empty
  }).pipe(Layer.unwrap)
```
*From the talk:* [slides.md, lines 2409-2415](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2409-L2415)
at [50:24](https://youtu.be/_tSGby_q890?t=3024).

```ts
const dispatch = Effect.fn(function* (name: string, input: string) {
  const registry = yield* HandlerRegistry
  const handler = registry.get(name)
  return handler ? yield* handler(input) : `no handler for "${name}"`
})

const upper = layerHandler("upper", (s) => Effect.succeed(s.toUpperCase()))
dispatch("upper", "hi").pipe(Effect.provide(upper)) // "HI"
```
*From the talk:* [slides.md, lines 2432-2439](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2432-L2439)
at [50:24](https://youtu.be/_tSGby_q890?t=3024).

![HandlerRegistry filled by layers](patterns-book/figures/14-registering-a-generic.svg)

*Figure 14.7 — Registering layers: a layer adds a handler, with its context, to a `Map`; `dispatch`
looks it up by name.*

**If we applied it.** Our handlers are a static list, checked by `tsc` (Chapter 12):

```ts
// application/queue-handlers.ts:11
export const AppQueueHandlers = MessageQueue.handlers(AppQueueMessages, [...ChatQueueHandlers])
```
([queue-handlers.ts#L11](../../application/queue-handlers.ts#L11))

With the pattern, each handler would become a layer that registers itself, and the worker would
provide them (sketch):

```ts
// rejected form (sketch)
const layerUserMessageCreated = layerQueueHandler(UserMessageCreated, UserMessageCreatedHandler.handle)
WorkerApp.layer.pipe(Layer.provide([layerUserMessageCreated, layerChatInitialized /* … */]))
```

The names map as: `HandlerRegistry` ↔ `AppQueueHandlers`; `layerHandler` ↔ `MessageQueue.on`;
`dispatch` ↔ the consumer `MessageQueue.handlers` builds.

![A static handler list against a registry, by phase](patterns-book/figures/14-registering-b-ours.svg)

*Figure 14.8 — What a registry would lose: today `tsc` checks the handler list and the stack reads it
at plan time; a registry is filled only at run time.*

**Label: don't.** Three reasons, in Chapter 25: a missing handler would be found at run time, where
`MessageQueue.handlers` refuses it at compile time; the stack needs the list of messages at plan
time, before any layer builds; and a `Context.Reference`'s default is one shared `Map` per process,
which the talk itself warns about.

### Remember

- A service factory is `<Self>() => (args) => Object.assign(baseClass, statics)`; `QueueMessage`,
  `MessageQueue.of` and `EffectClass` are ours.
- A host plugs its leaves in by handing a `Layer` to `<App>App.layer`; the language model is not a
  plugin yet (could).
- No optional capabilities: every service is required and checked by `tsc` (don't).
- Handlers are a static list, not layers that register (don't).

## Chapter 15. Effects that run elsewhere

This chapter covers the talk patterns about an effect that runs in another fiber, another copy of a
conversation, or another browser frame: one we use (carrying context) and two that have no place in
our product (branching conversations, an iframe as an RPC server).

### Carrying context

**From the talk.** A hook stored in a `Map` and run later by other code runs with that code's
context, not its own. The fix captures the context where the hook is registered and re-provides it
where it runs:

```ts
class Hooks extends Context.Reference<
  Map<string, (payload: string) => Effect.Effect<void>>
>("app/Hooks", {
  defaultValue: () => new Map(),
}) {}

const hooks = yield* Hooks
hooks.set("order.placed", saveOrder) // ✗ Effect<void, never, Database> is not Effect<void>

const dispatch = Effect.fn(function* (event: string, payload: string) {
  const hook = (yield* Hooks).get(event)
  if (hook) yield* hook(payload)
})
```
*From the talk:* [slides.md, lines 800-812](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L800-L812)
at [15:50](https://youtu.be/_tSGby_q890?t=950).

```ts
const hooks = yield* Hooks
const context = yield* Effect.context<R>()
const fWithContext = flow(f, Effect.provideContext(context))
hooks.set(name, fWithContext)
```
*From the talk:* [slides.md, lines 828-831](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L828-L831)
at [15:50](https://youtu.be/_tSGby_q890?t=950).

**In our code.** A worker Lambda builds its services once, at init, and the consumer runs once per
invocation, in a fiber Alchemy's event source starts. The function `MessageQueue.subscriber` returns
builds the layer into a context and hands the event source a function that carries it:

```ts
// packages/aws/queue/message-queue.ts:257-267
      const { consume } = yield* pipe(
        consumers.get(message.queue.name),
        Effect.fromNullishOr,
        Effect.orDie,
      )
      const services = yield* Layer.build(layer)
      return yield* RawQueue.subscribe(
        queue,
        (event) => consume(event).pipe(Effect.provideContext(services)),
        { batchSize: 1 },
      )
```
([message-queue.ts#L257-L267](../../packages/aws/queue/message-queue.ts#L257-L267))

![Init builds services; each invocation gets them](patterns-book/figures/15-carrying-context.svg)

*Figure 15.1 — Carrying context on a worker Lambda: built once at init, provided to every invocation,
each invocation keeping its own scope.*

The names map as: `Effect.context<R>()` ↔ `Layer.build(layer)` (both give a context); `flow(f,
Effect.provideContext(context))` ↔ `(event) => consume(event).pipe(Effect.provideContext(
services))`; the `Hooks` map ↔ Alchemy's event source, which stores the function and calls it per
invocation.

**Why it works here.** `Layer.build` returns a context of the layer's *outputs* only, so the talk's
scope trap does not apply: no `Scope` is captured, and each invocation's own scope (the database
pool per invocation) stays its own.

**Cost.** The handler's requirements are erased at the call. If `layer` did not provide something a
handler reads, `tsc` catches it at `WorkerApp.subscribe(message, { queue, layer })` in the Lambda's
entry ([worker.app.ts#L51](../../runtime/apps/worker.app.ts#L51)), as the `layer` parameter is typed
by the consumers `MessageQueue.subscriber` was bound to (Chapter 12).

### Branching conversations

**From the talk.** The chat is a service whose history lives in a `Ref`. To let three experts
continue one conversation in parallel, `branch` provides each its own copy of the history:

```ts
export const branch = Effect.provideServiceEffect(
  Chat.Chat,
  Effect.gen(function* () {
    const chat = yield* Chat.Chat
    const history = yield* Ref.get(chat.history)
    return yield* Chat.fromPrompt(history)
  }),
)

branch satisfies <A, E, R>(effect: Effect.Effect<A, E, R>) => Effect.Effect<A, E, Chat.Chat | R>
```
*From the talk:* [slides.md, lines 667-676](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L667-L676)
at [11:43](https://youtu.be/_tSGby_q890?t=703).

![Branch: a copy of the chat history each](patterns-book/figures/15-branching-a-generic.svg)

*Figure 15.2 — Branching conversations: `branch` gives each expert a chat started from a copy of the
history.*

**If we applied it.** Our conversation is not held in memory: its history is read from Postgres and
passed to the assistant as an argument, so the assistant holds no history to share:

```ts
// application/chat/services/reply-chat.service.ts:74-77
    const answer = Effect.fnUntraced(function* (started: Run) {
      const where = Struct.pick(started, ['chatId', 'userId'])
      const context = yield* contexts.getMessages(where)
      const answered = yield* assistant.reply(context)
```
([reply-chat.service.ts#L74-L77](../../application/chat/services/reply-chat.service.ts#L74-L77))

A branch would be a second call with the same `context` value, no service to replace (sketch):

```ts
// reply-chat.service.ts (sketch): two answers from one history, nothing shared to copy
const [first, second] = yield* Effect.all([assistant.reply(context), assistant.reply(context)])
```

![Our history is a value read from Postgres](patterns-book/figures/15-branching-b-ours.svg)

*Figure 15.3 — In our app the history is a value read from Postgres, so a "branch" is only a second
call with the same value.*

**Label: don't.** There is no need for parallel answers to one message, and the history as a value
already gives the isolation `branch` exists to provide.

- **Outcome.** Several answers to one message from one history, run in parallel (candidates for the
  user to pick, or one answer per model).
- **Cost.** A model call per branch; the Run holds one reply and one `usage` (one model, one set of
  token counts), so the Run, the reply and the API contract would need a place for several. The
  isolation itself is free: `context` is a value.
- **Check.** The trigger is a feature that shows several answers to one message; until then no code
  calls `assistant.reply` twice on one `context`.

### Iframe RPC servers

**From the talk.** A secret-holding page on another origin runs as a hidden iframe, and the host
talks to it with Effect's RPC over a `MessagePort`, as if it were a worker. The point is that the
RPC protocol is a layer:

```ts
export class IframeClient extends Context.Service<IframeClient>()("crosshatch/IframeClient", {
  make: RpcClient.make(IframeRpcGroup),
}) {
  static readonly layer = Layer.effect(this, this.make).pipe(
    Layer.provide(
      RpcClient.layerProtocolWorker({ size: 1 }).pipe(Layer.provide(IframeWorker.layer)),
    ),
  )
}
```
*From the talk:* [slides.md, lines 2290-2298](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2290-L2298)
at [43:30](https://youtu.be/_tSGby_q890?t=2610).

```ts
RpcClient.layerProtocolHttp({ url })       // over HTTP
RpcClient.layerProtocolSocket()            // over a WebSocket
RpcClient.layerProtocolWorker({ size: 1 }) // over a worker or a MessagePort
```
*From the talk:* [slides.md, lines 2366-2368](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2366-L2368)
at [43:30](https://youtu.be/_tSGby_q890?t=2610).

![An RPC client over a MessagePort to an iframe](patterns-book/figures/15-iframe-a-generic.svg)

*Figure 15.4 — An iframe as an RPC server: the host page calls a hidden iframe on another origin; the
protocol is a layer.*

**If we applied it.** Nothing in our product would use it: the browser holds no secret, and the web
calls the api on its own origin. The nearest place is the web's typed client, over HTTP:

```ts
// apps/web/shared/api.client.ts:17-20
  static readonly layer = Layer.effect(
    this,
    HttpApiClient.make(Api, { baseUrl: apiRoute.prefix }),
  ).pipe(Layer.provide(FetchHttpClient.layer))
```
([api.client.ts#L17-L20](../../apps/web/shared/api.client.ts#L17-L20))

If a secret ever had to live in the browser on another origin, the client would keep its shape and
swap its transport (sketch):

```ts
// apps/web (sketch): an RpcClient over a MessagePort in place of HttpApiClient over fetch
RpcClient.layerProtocolWorker({ size: 1 }).pipe(Layer.provide(EnclaveIframe.layer))
```

![Our web client over HTTP, and what would swap](patterns-book/figures/15-iframe-b-ours.svg)

*Figure 15.5 — Our web client calls the api over HTTP on its own origin; only a secret in the browser
would swap its transport (magenta).*

**Label: don't.** No secret in the browser, and HTTP to our own api is the protocol we need.

- **Outcome.** A secret kept in the browser on another origin (a key the api must never see) could
  be used by `web` through a typed client whose transport is a layer.
- **Cost.** A second origin to host and deploy, an iframe page, an `RpcGroup` and its server;
  `apps/web` today holds a health panel only (`apps/web/features/health`) and no secret.
- **Check.** The trigger is a requirement that a secret stays in the browser; none exists while
  every key, Anthropic's included, lives on the server.

### Remember

- A stored effect gets its services with `Layer.build` + `Effect.provideContext`; no `Scope` leaks.
- Our chat history is a value read from Postgres, so there is nothing to branch (don't).
- The web holds no secret; its client is HTTP to the api on the same origin (don't).

## Chapter 16. Errors, files and schemas

This chapter covers four talk patterns about the shape of values: errors that carry their HTTP
response, a file written atomically, one record with several schemas, and a schema built at run
time.

### Errors that render themselves

**From the talk.** With `HttpApi`, an error's status is part of its schema, so handlers just fail
and the status reaches the OpenAPI document too. For expected failures the talk also marks the error
with `ErrorReporter.ignore`:

```ts
export class UserNotFound extends S.TaggedError<UserNotFound>()("UserNotFound", {
  id: S.String,
}, { httpApiStatus: 404 }) {}

HttpApiEndpoint.get("getUser", "/users/:id", {
  params: { id: S.String },
  success: User,
  error: UserNotFound,
})

// OpenAPI responses:   200, 404
// GET /users/2   →     404 {"_tag":"UserNotFound","id":"2"}
```
*From the talk:* [slides.md, lines 1070-1081](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1070-L1081)
at [20:10](https://youtu.be/_tSGby_q890?t=1210).

```ts
export class UserNotFound extends Data.TaggedError("UserNotFound")<{ readonly id: string }>
  implements HttpServerRespondable.Respondable
{
  [HttpServerRespondable.symbol]() {
    return HttpServerResponse.json({ error: "UserNotFound", id: this.id }, { status: 404 })
  }

  readonly [ErrorReporter.ignore] = true
}
```
*From the talk:* [slides.md, lines 971-979](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L971-L979)
at [20:10](https://youtu.be/_tSGby_q890?t=1210).

![ErrorReporter skips ignored errors](patterns-book/figures/16-error-reporter-a-generic.svg)

*Figure 16.1 — `ErrorReporter.ignore`: errors marked `ignore` are dropped, so the reporter sees only
what it should act on.*

**In our code, the first half.** Every error that reaches the wire carries its status:

```ts
// application/chat/domain/run.model.ts:37-46
export class RunNotFoundError extends Schema.TaggedError<RunNotFoundError>()(
  'RunNotFoundError',
  {
    where: Schema.Union([
      Schema.Struct({ id: RunId }),
      Schema.Struct({ userMessageId: MessageId }),
    ]),
  },
  { httpApiStatus: 404 },
) {}
```
([run.model.ts#L37-L46](../../application/chat/domain/run.model.ts#L37-L46))

![RunNotFoundError from schema to a 404 response](patterns-book/figures/16-errors-render.svg)

*Figure 16.2 — An error that renders itself: the status on the schema reaches the response and the
OpenAPI document; the handler adds nothing.*

The names map as: `UserNotFound` ↔ `RunNotFoundError`; `{ httpApiStatus: 404 }` ↔ the same. Seven
errors carry a status this way: `git grep -n httpApiStatus -- application` lists them, beside one
line of `application/CLAUDE.md`, with 400, 401, 404 and 409. We do not use the `Respondable` form
(the second block); `HttpApi` makes it unneeded.

**If we applied the second half.** No `ErrorReporter` is installed (`git grep -l ErrorReporter --
application apps kernel packages runtime` finds nothing). With one, each expected error would gain
one line (sketch, unverified on a `Schema.TaggedError` class; `ErrorReporter.ignore` is in the
vendored `repos/effect/packages/effect/src/ErrorReporter.ts:414`):

```diff
 export class RunNotFoundError extends Schema.TaggedError<RunNotFoundError>()(
   'RunNotFoundError',
   { where: /* … */ },
   { httpApiStatus: 404 },
-) {}
+) {
+  readonly [ErrorReporter.ignore] = true
+}
```

![Expected errors with and without the ignore line](patterns-book/figures/16-error-reporter-b-ours.svg)

*Figure 16.3 — In our app, once a reporter is installed: without the line, normal 404s and 409s
drown a defect; with it, only the defect is reported.*

**Label: could.** No reporter exists, so nothing goes wrong today; once one is installed (Sentry,
OTel's errors), the line must come with it, or normal 404s drown the reporter's signal ([roadmap.md,
line 1073](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

- **Outcome.** Once a reporter is installed, it would see only defects (a store error, a bug in a
  handler), not the expected 400, 401, 404 and 409 of the seven errors that carry `httpApiStatus`,
  so a report means something to act on.
- **Cost.** One line on each expected error class, seven today, and a rule that a new expected error
  gets it; unverified that the field works on a `Schema.TaggedError` class.
- **Check.** The trigger is the reporter itself; then compare reported events per day with and
  without the line, and the share of them that are 4xx.

### Atomic file writes

**From the talk.** Write the new contents to a private staging directory beside the target, copy the
old file's mode, then `rename` over it, so readers see the old contents or the new, never a mix:

```ts
export const replace = Effect.fn(function* (directory: string, name: string, contents: string) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const target = path.join(directory, name)

  const staging = yield* fs.makeTempDirectoryScoped({ directory, prefix: ".write-" })
  const staged = path.join(staging, name)
  yield* fs.writeFileString(staged, contents)

  const { mode } = yield* fs.stat(target)
  yield* fs.chmod(staged, mode)
  yield* fs.rename(staged, target)
}, Effect.scoped)
```
*From the talk:* [slides.md, lines 1201-1213](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1201-L1213)
at [22:47](https://youtu.be/_tSGby_q890?t=1367).

**In our code.** The stack writes `.alchemy/app.env`, which holds the database's password, through
Alchemy's `writeFileAtomic`:

```ts
// runtime/common/app-env.ts:68-72
          reconcile: Effect.fn('AppEnvResource.provider.reconcile')(function* ({ news }) {
            const lines = yield* systemdEnvFile(news.env)
            yield* writeFileAtomic(fs, news.path, `# ${news.header}\n${lines}\n`, 0o600)
            return { path: news.path }
          }),
```
([app-env.ts#L68-L72](../../runtime/common/app-env.ts#L68-L72))

```ts
// repos/alchemy/packages/alchemy/src/Util/AtomicFile.ts:20-33
export const writeFileAtomic = (
  fs: FileSystem.FileSystem,
  filePath: string,
  contents: string,
  mode?: number,
): Effect.Effect<void, PlatformError> =>
  Effect.flatMap(Random.next, (random) => {
    const tmp = `${filePath}.${process.pid}.${random.toString(36).slice(2)}.tmp`;
    return fs.writeFileString(tmp, contents).pipe(
      Effect.flatMap(() => (mode === undefined ? Effect.void : fs.chmod(tmp, mode))),
      Effect.flatMap(() => fs.rename(tmp, filePath)),
      Effect.tapError(() => fs.remove(tmp).pipe(Effect.ignore)),
    );
  });
```
([AtomicFile.ts#L20-L33](../../repos/alchemy/packages/alchemy/src/Util/AtomicFile.ts#L20-L33))

![Write a temporary file, chmod, rename over app.env](patterns-book/figures/16-atomic-write.svg)

*Figure 16.4 — An atomic write of `.alchemy/app.env`: a temporary file beside it, mode 0600, then a
rename; an interrupt can leave the `.tmp` (magenta).*

The names map as: `makeTempDirectoryScoped` + `staged` ↔ the `tmp` path beside the target;
`fs.chmod(staged, mode)` ↔ `fs.chmod(tmp, mode)` (we set 0600 rather than copy the old mode);
`fs.rename(staged, target)` ↔ `fs.rename(tmp, filePath)`.

**Cost.** One difference: Alchemy removes the temporary file on failure (`Effect.tapError`), not
through a `Scope` as the talk does, so an interrupt mid-write can leave a `.tmp` file beside the
target (read from the source, not run).

### Variant schemas

**From the talk.** One `Model.Class` declares the fields once; each field says which variants have
it, and `Model` derives six schemas (`select`, `insert`, `update`, `json`, `jsonCreate`,
`jsonUpdate`):

```ts
class User extends Model.Class<User>("User")({
  id: Model.GeneratedByDb(S.Number),
  email: S.String,
  passwordHash: Model.Sensitive(S.String),
}) {}
```
*From the talk:* [slides.md, lines 1361-1365](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1361-L1365)
at [26:00](https://youtu.be/_tSGby_q890?t=1560).

**In our code.** Every stored model is a `Model.Class`. The Run (trimmed):

```ts
// application/chat/domain/run.model.ts:68-90
export class Run extends Model.Class<Run>('Run')({
  id: Model.UuidV7Insert(RunId),
  chatId: ChatId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  /** The owner of the Run's chat. */
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  userMessageId: MessageId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  status: RunStatus.pipe(Schema.withConstructorDefault(Effect.succeed('queued' as const))),
  failure: Schema.OptionFromNullOr(RunFailure).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.Sensitive,
  ),
  // … assistantMessageId, usage (also Sensitive) …
  createdAt: Model.DateTimeInsertFromDate,
  updatedAt: Model.DateTimeUpdateFromDate,
}) {}
```
([run.model.ts#L68-L90](../../application/chat/domain/run.model.ts#L68-L90))

The names map as: `User` ↔ `Run`; `Model.GeneratedByDb(S.Number)` ↔ `Model.UuidV7Insert(RunId)`
(ours generates the id in the insert variant, not in the database); `Model.Sensitive(S.String)` for
`passwordHash` ↔ `Model.Sensitive` on `failure` and `usage`. Services code rows only through
`RowCodec`, which uses the variants
([.claude/rules/drizzle/models.md](../../.claude/rules/drizzle/models.md)).

![The Run's fields across six Model.Class variants](patterns-book/figures/16-variant-matrix.svg)

*Figure 16.5 — The Run's fields across the six variants `Model.Class` derives; `Sensitive` fields never
reach a JSON variant.*

**Cost.** `Model` and `VariantSchema` are marked `@stability unstable` in Effect; every name we use
is checked at an Effect upgrade.

### Dynamic meta-schemas

**From the talk.** The model first describes a schema in a small closed vocabulary; `hydrate` turns
that description into a real `Schema`, which the next call's structured output must match:

```ts
const types = {
  string: S.String,
  number: S.Finite,
  boolean: S.Boolean,
  "string[]": S.Array(S.String),
  "number[]": S.Array(S.Finite),
} as const

const hydrate = ({ title, fields }: typeof Shape.Type) =>
  S.Struct(Object.fromEntries(fields.map((f) => [
    f.name,
    types[f.type].annotate({ description: f.description }),
  ]))).annotate({ title })
```
*From the talk:* [slides.md, lines 2032-2044](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2032-L2044)
at [40:58](https://youtu.be/_tSGby_q890?t=2458).

![A shape call, hydrate, then a value call](patterns-book/figures/16-meta-schema-a-generic.svg)

*Figure 16.6 — Dynamic meta-schemas: call 1 returns a shape, `hydrate` turns it into a `Schema`,
call 2 must match it.*

**If we applied it.** Every schema we send a model is known at compile time. The nearest place is
the title's structured output, a fixed schema:

```ts
// application/chat/infrastructure/chat-assistant.llm.ts:87-90
/** A bare `String`: `Schema.Trim` would send the language model its `expected` text as a description. */
const TitleObject = Schema.Struct({
  title: Schema.String.pipe(Schema.decodeTo(ChatTitle, SchemaTransformation.trim())),
})
```
([chat-assistant.llm.ts#L87-L90](../../application/chat/infrastructure/chat-assistant.llm.ts#L87-L90))

```ts
// application/chat/infrastructure/chat-assistant.llm.ts:178-182
    const proposeTitle = Effect.fn('ChatAssistant.proposeTitle')(
      (text: string) => titleModel.generateObject({ prompt: text, schema: TitleObject }),
      LlmCall.ask,
      Effect.map(({ value }) => value.title),
    )
```
([chat-assistant.llm.ts#L178-L182](../../application/chat/infrastructure/chat-assistant.llm.ts#L178-L182))

A dynamic schema would land there if a user could ask for structured data of their own shape
(sketch):

```ts
// chat-assistant.llm.ts (sketch): the shape comes from a first call, the value from a second
const { value: shape } = yield* titleModel.generateObject({ prompt, schema: Shape })
const { value } = yield* replyModel.generateObject({ prompt, schema: hydrate(shape) })
```

![The title's fixed schema, and the extra call](patterns-book/figures/16-meta-schema-b-ours.svg)

*Figure 16.7 — In our app the title's schema is fixed at compile time; a dynamic schema would add a
first call for a shape nobody asks for.*

**Label: don't.** No feature asks for a shape the code does not know.

- **Outcome.** A user could ask for structured data of a shape they describe, and the assistant
  would return a value checked against that shape.
- **Cost.** A first model call per such ask for the shape (tokens and latency), a closed vocabulary
  of types to keep, and a value whose type `tsc` cannot know, so the API would carry it as JSON.
- **Check.** The trigger is a feature that lets a user define an output shape; none of
  `ChatAssistant`'s three methods takes one today.

### Remember

- An error's HTTP status is on its schema (`httpApiStatus`); `ErrorReporter.ignore` comes with the
  first reporter (could).
- `.alchemy/app.env` is written atomically, through Alchemy's `writeFileAtomic`, mode 0600 before
  the rename.
- Every stored model is a `Model.Class`; ids and times are variant defaults; failures are
  `Sensitive`.
- Every schema sent to a model is fixed at compile time (meta-schemas: don't).

## Chapter 17. Shared configuration

This chapter compares the talk's environment as a service with our config read where it is used, and
shows the two parts of the talk's idea we have or could add: the deploy and the runtime agree, and
CI's secrets come from the same `Config`.

**From the talk.** A shared base of settings, each service extending it with `Struct.assign` into
its own `Env` service; and a small stack that copies the same `Config.Redacted` reads into GitHub
Actions secrets:

```ts
export const SharedEnv = Effect.gen(function* () {
  const STAGE = Config.schema(Stage, "STAGE")
  return yield* Config.all({
    STAGE,
    OTEL_EXPORTER_OTLP_ENDPOINT: Config.String("OTEL_EXPORTER_OTLP_ENDPOINT"),
    OTEL_EXPORTER_OTLP_HEADERS: Config.Redacted("OTEL_EXPORTER_OTLP_HEADERS"),
    OTEL_METRICS_EXPORTER: STAGE.pipe(
      Config.map((v) => (v.startsWith("dev_") ? "none" : "otlp")),
    ),
  })
})
```
*From the talk:* [slides.md, lines 1433-1443](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1433-L1443)
at [29:32](https://youtu.be/_tSGby_q890?t=1772).

```ts
export class ServiceAEnv extends Context.Service<ServiceAEnv>()("service-a/Env", {
  make: Effect.gen(function* () {
    const shared = yield* SharedEnv
    return yield* Config.all({
      STRIPE_API_KEY: Config.Redacted("STRIPE_API_KEY"),
    }).pipe(Effect.map(Struct.assign(shared)))
  }),
}) {}
```
*From the talk:* [slides.md, lines 1461-1468](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1461-L1468)
at [29:32](https://youtu.be/_tSGby_q890?t=1772).

```ts
export default Alchemy.Stack(
  "ci-secrets",
  { state: Cloudflare.state(), providers: GitHub.providers() },
  GitHub.Secrets({
    owner: "crosshatch", repository: "monorepo",
    secrets: {
      CLOUDFLARE_API_TOKEN: Config.Redacted("CLOUDFLARE_API_TOKEN"),
      STRIPE_API_KEY: Config.Redacted("STRIPE_API_KEY"),
      OPENAI_API_KEY: Config.Redacted("OPENAI_API_KEY"),
    },
  }),
)
```
*From the talk:* [slides.md, lines 1554-1565](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1554-L1565)
at [29:32](https://youtu.be/_tSGby_q890?t=1772).

![SharedEnv extended into ServiceAEnv](patterns-book/figures/17-env-service-a-generic.svg)

*Figure 17.1 — The environment as a service: a shared base extended per service with `Struct.assign`.*

![A stack writes CI secrets from Config](patterns-book/figures/17-gh-secrets-a-generic.svg)

*Figure 17.2 — `GitHub.Secrets`: a small stack copies `Config.Redacted` reads into the repository's
Actions secrets.*

**In our code, the goal with a lighter mechanism.** One definition of each key, checked on both
sides: a union of key names that the writer (the stack) and the reader (an app) must satisfy.

```ts
// kernel/config/app-env.ts:12-30
export type AppEnvKey =
  | 'APP_ENV_FILE'
  | 'AWS_ENDPOINT_URL'
  | 'AWS_REGION'
  | 'AWS_ACCESS_KEY_ID'
  | 'AWS_SECRET_ACCESS_KEY'
  | 'DATABASE_URL'
  | 'QUEUE_URLS'
  | 'PORT'
  | 'API_PROXY_URL'
  | 'WEB_PORT'

/** The settings a process reads of `.alchemy/app.env`, each static named as its key. */
export class AppEnv {
  /** The file's name in the tree's `.alchemy/`. */
  static readonly fileName = 'app.env'

  /** The URL of the app's database, its master user's, which a process connects with. */
  static readonly DATABASE_URL = Config.Redacted('DATABASE_URL' satisfies AppEnvKey)
```
([app-env.ts#L12-L30](../../kernel/config/app-env.ts#L12-L30))

The stack writes a record that must have every key (`satisfies Record<AppEnvKey, …>`,
[runtime/common/app-env.ts#L114-L133](../../runtime/common/app-env.ts#L114-L133)): add a key and the
stack stops compiling until it writes it. `AlchemyStageKey` does the same between the scripts and
the stack ([config-stage.ts#L20](../../kernel/config/config-stage.ts#L20)). The names map as: the
talk's `SharedEnv` keys ↔ `AppEnvKey`; `Config.Redacted("…")` ↔ `AppEnv.DATABASE_URL =
Config.Redacted('DATABASE_URL' satisfies AppEnvKey)`.

![AppEnvKey between the stack and a process](patterns-book/figures/17-shared-keys.svg)

*Figure 17.3 — One union of key names between the writer and the reader: `AppEnvKey` for
`.alchemy/app.env`, `AlchemyStageKey` for the scripts and the stack.*

**"Deploy and runtime agree" is applied, through Alchemy.** The worker Lambda's init reads
`ANTHROPIC_API_KEY` through `Config`; Alchemy's config hook binds it onto the Lambda's environment
at deploy ([aws.md › The local stand-in](../knowledge/aws.md#the-local-stand-in);
[alchemy-native-apps.md › The config hook](alchemy-native-apps.md#the-config-hook)). The api's
Lambda does not read it, so it does not get it.

![The config hook binds what a Lambda's init reads](patterns-book/figures/17-config-hook.svg)

*Figure 17.4 — Deploy and runtime agree: Alchemy's config hook binds onto each Lambda the `Config`
values its init read at plan.*

**If we applied the environment as a service.** It would read every setting in one `make` (sketch):

```ts
// kernel/config (sketch, rejected)
export class AppEnvService extends Context.Service<AppEnvService>()('…/AppEnvService', {
  make: Config.all({ DATABASE_URL: AppEnv.DATABASE_URL, QUEUE_URLS: AppEnv.QUEUE_URLS }),
}) {}
```

![An Env service on a process and on a Lambda](patterns-book/figures/17-env-service-b-ours.svg)

*Figure 17.5 — In our app an `Env` service fits the process, but on a Lambda it would bind the
deployer's `DATABASE_URL` (magenta).*

**Label: don't.** Alchemy runs each Lambda's init at plan time and binds every `Config` it reads; an
`Env` service read there would bind the deployer's `DATABASE_URL` onto the Lambda. A Lambda gets
stack values through bindings, with no variable at all, so one `Env` shape fits only the process.
Chapter 25 has the full reasons.

**If we applied `GitHub.Secrets`.** CI runs no deploy today (`.github/workflows/` holds `ci.yml` and
two Claude workflows). With one, a small stack would copy the secrets from `.env` (sketch; Alchemy's
resource is in the vendored `repos/alchemy/packages/github/src/Secrets.ts`):

```ts
// runtime/ci-secrets.stack.ts (sketch)
export default Alchemy.Stack(
  'ci-secrets',
  { providers: GitHub.providers(), state: AWS.state() },
  GitHub.Secrets({
    owner: '<owner>',
    repository: '<repo>',
    secrets: { ANTHROPIC_API_KEY: Config.Redacted('ANTHROPIC_API_KEY') },
  }),
)
```

![ANTHROPIC_API_KEY into CI secrets, once CI deploys](patterns-book/figures/17-gh-secrets-b-ours.svg)

*Figure 17.6 — In our app the key stays in `.env` until deploys move to CI; then a `ci-secrets` stack
would copy it (magenta).*

**Label: could.** Trigger: deploys move to CI ([roadmap.md, line
1083](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)). The provider package's
exact name for our pinned Alchemy is unverified.

**Cost of what we have.** The key names are checked, not their meaning: the stack could write a
wrong URL under the right key. And the config hook stores a bound secret in the stage's state as
plain text ([alchemy-native-apps.md › The config hook](alchemy-native-apps.md#the-config-hook),
"Cost").

### Remember

- `AppEnvKey` and `AlchemyStageKey` are unions both writer and reader must satisfy.
- Settings are `Config` values read at the root and passed as arguments; no `Env` service (don't).
- Alchemy's config hook makes the deploy bind what the init reads: "deploy and runtime agree",
  applied.
- `GitHub.Secrets` waits for a deploy from CI (could).

## Chapter 18. Models and agents

This chapter covers the three talk patterns about language models judging and being judged: run one
effect over several models, ask a model a typed question, and hold a coding agent to the repo's
rules.

### Comparing AI models

**From the talk.** One effect, built once, run over four providers' models at once, each copy given
its own `LanguageModel` layer:

```ts
const idea = LanguageModel.generateText({
  prompt: "Suggest one idea for a venue for the next Effect Miami meetup",
}).pipe(Effect.map((v) => v.text))

const ideas = yield* Effect.all({
  sonnet: idea.pipe(Effect.provide(sonnet)),
  opus: idea.pipe(Effect.provide(opus)),
  gemini: idea.pipe(Effect.provide(gemini)),
  gpt: idea.pipe(Effect.provide(gpt)),
}, { concurrency: "unbounded" })
```
*From the talk:* [slides.md, lines 1687-1696](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1687-L1696)
at [34:22](https://youtu.be/_tSGby_q890?t=2062).

![One effect run over four model layers](patterns-book/figures/18-compare-a-generic.svg)

*Figure 18.1 — Comparing models: one effect, provided with four `LanguageModel` layers, run at once.*

**If we applied it.** It needs the language model as a layer first (Chapter 14, "The Layer is the
plugin"). Today the worker names its models:

```ts
// apps/worker/worker.layer.ts:30-33
const WorkerAssistant = ChatAssistant.layer({
  replyModel: 'claude-sonnet-5-5',
  titleModel: 'claude-haiku-5-5',
}).pipe(Layer.provide(AnthropicClientFromConfig), Layer.provide(FetchHttpClient.layer))
```
([worker.layer.ts#L30-L33](../../apps/worker/worker.layer.ts#L30-L33))

With `ChatAssistant` over layers, an evaluation could run one reply over two models (sketch):

```ts
// an evaluation script (sketch): one reply, two models
const replies = yield* Effect.all(
  { sonnet: reply.pipe(Effect.provide(sonnetAssistant)), opus: reply.pipe(Effect.provide(opusAssistant)) },
  { concurrency: 'unbounded' },
)
```

![One reply over two assistants, after the layer](patterns-book/figures/18-compare-b-ours.svg)

*Figure 18.2 — In our app a comparison first needs `ChatAssistant` over a `LanguageModel` layer; then
one reply runs over two assistants.*

**Label: could.** Trigger: a choice between models that needs measuring ([roadmap.md, line
1077](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

- **Outcome.** The choice of `replyModel` and `titleModel` in `apps/worker/worker.layer.ts`
  (`claude-sonnet-5-5` and `claude-haiku-5-5` today) would rest on a run of the same replies over
  two models, with each Run's `usage` (model, prompt, output and cache tokens) to compare cost.
- **Cost.** `ChatAssistant` over a `LanguageModel` layer first (Chapter 14), an evaluation script, a
  set of chats to replay and the model calls of every run; judging quality needs a decision model or
  a person.
- **Check.** The trigger is a model change to decide; paid off when the choice cites the run's
  numbers (tokens per reply from `RunUsage`, failed answers per run).

### Decision models

**From the talk.** A typed question to a model: `classify` picks one label of a closed set and
returns a probability per label, instead of prose to parse:

```ts
const RouteTicket = Decision.make({
  input: S.Struct({ subject: S.String, body: S.String }),
  decisions: {
    team: Decision.classify({
      instructions: "Which team should handle this ticket?",
      criteria: {
        billing: "Charges, refunds, invoices, payment methods",
        technical: "Bugs, errors, outages, integrations",
        sales: "Pricing, plans, upgrades, demos",
      },
    }),
  },
})

const { answers } = yield* DecisionModel.decide(RouteTicket, { input: ticket })
answers.team.label          // "billing" | "technical" | "sales"
answers.team.probabilities  // e.g. { billing: 0.94, technical: 0.04, sales: 0.02 }
```
*From the talk:* [slides.md, lines 1791-1807](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1791-L1807)
at [37:50](https://youtu.be/_tSGby_q890?t=2270).

![classify: a label and its probabilities](patterns-book/figures/18-decision-a-generic.svg)

*Figure 18.3 — A decision model: `classify` returns one label of a closed set and a probability per
label.*

**If we applied it.** No feature asks a model for a judgement. The nearest typed answer is the
title, structured output against a fixed schema (Chapter 16, "Dynamic meta-schemas"). A decision
model would land in two places this book names: the judge of a model comparison (above), and the
per-edit traits check (below). One more cost there: `@effect/ai-anthropic` has no `DecisionModel`;
the vendored Effect has one for OpenAI, OpenRouter, Cloudflare and Typesafe only
(`repos/effect/packages/ai/`).

![Where a decision model would land, and its blocker](patterns-book/figures/18-decision-b-ours.svg)

*Figure 18.4 — In our app a decision model would judge a comparison or check traits per edit; the
Anthropic package has none (magenta).*

**Label: could**, with the comparison or the traits check.

- **Outcome.** A typed judgement with probabilities (which reply is better, whether an edit breaks a
  rule) instead of prose to parse, for the two uses above.
- **Cost.** A second provider (the vendored Effect has a `DecisionModel` for OpenAI, OpenRouter,
  Cloudflare and Typesafe only), its key and client beside `AnthropicClientFromConfig` in
  `kernel/llm`, and its calls.
- **Check.** The trigger is either use arriving; paid off if the judge's labels agree with a
  person's on a sample, at a share set before the run.

### Agent traits

**From the talk.** A trait is a natural-language requirement kept in the repo; each trait becomes
one `classify` in a `Decision.make`, checked on every edit; anything marked violation or
inconclusive goes back to the agent to fix:

```yaml
name: prefer-const-tuple-assertions
requirement: Use `as const` rather than a mutable explicit tuple assertion when
  inferring a literal tuple.
```
*From the talk:* [slides.md, lines 2640-2642](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2640-L2642)
at [51:20](https://youtu.be/_tSGby_q890?t=3080).

```ts
const question = (trait: Trait) =>
  Decision.classify({
    instructions: `Assess state.source.text against this stored trait: ${JSON.stringify(trait)} …`,
    criteria: {
      compliant: "The trait applies and the input abides by it.",
      violation: "The input violates the trait.",
      "not-applicable": "The trait does not apply to the input.",
      inconclusive: "Insufficient context or ambiguity prevents a reliable judgment.",
    },
  })
```
*From the talk:* [slides.md, lines 2592-2601](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L2592-L2601)
at [51:20](https://youtu.be/_tSGby_q890?t=3080).

![Each edit judged against every trait](patterns-book/figures/18-traits-check-a-generic.svg)

*Figure 18.5 — Traits checked per edit: one `classify` per trait; a violation or an inconclusive
verdict goes back to the agent.*

**In our code, the shape and a check per review.** Every flat requirement in `.claude/rules/` is a
block in the trait's shape:

```md
<!-- .claude/rules/design/handlers.md:20-28 -->
### message-handled-once
- **Subject:** the handling of a queue message.
- **Requirement:** once, unretried, each handler safe to run twice
  ([why](../../../docs/knowledge/aws.md#queues)). The worker's `<Verb><Model>Service` ends its
  work on any outcome but success, an interrupt included, and work a dead handling left started.
  Each handler ends its work in one tail: what it skips and logs.
- **Purpose:** no failure or interrupt leaves work started for the next delivery, and a job's end
  is its transport's policy, as a status is the api's
```
([handlers.md#L20-L28](../../.claude/rules/design/handlers.md#L20-L28))

The rule that sets this shape names traits.sh as its source, and leaves Applicability out when there
is none, as the block above does
([.claude/rules/workflow/claude-md.md#L52-L62](../../.claude/rules/workflow/claude-md.md#L52-L62)).
Claude Code loads a rule file by its `paths:` front matter. The names map as: `name` ↔ the `###
message-handled-once` heading; `requirement` ↔ **Requirement**; the talk's subject, applicability
and purpose ↔ ours.

The talk's verdicts are given by hand, once per review. The lab's reviewer has a Rules pass that
names every rule file in its report "with its findings, `none`, or `inconclusive` and why", so a
silent file is a checked one
([.claude/agents/reviewer.md#L29-L31](../../.claude/agents/reviewer.md#L29-L31)). Findings are the
talk's violation, `none` its compliant or not-applicable, `inconclusive` its inconclusive. In the
talk both violation and inconclusive go back to the agent. Here a review's fixes go back to the same
`implementer` as one fix pass ([lab/SKILL.md](../../.claude/skills/lab/SKILL.md), `run`); no line
says what happens to an `inconclusive`, which the lead reads in the report. The replays that would
measure the `inconclusive` label were deferred by the owner, to run with the next toolkit change
that touches the reviewer ([roadmap.md, line
1090](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

![Rule blocks as traits, judged once per review](patterns-book/figures/18-traits.svg)

*Figure 18.6 — Our rules have the trait's shape and are judged once per review by the reviewer's Rules
pass; fixes go back to the implementer.*

**If we applied the per-edit check.** A hook would batch the rules whose `paths:` match the edited
file into one `Decision.make`, one `classify` per rule, as the talk's `question` does (sketch):

```ts
// a post-edit hook (sketch): one classify per rule block that matches the edited file
const decisions = Record.fromEntries(Arr.map(rules, (rule) => [rule.name, question(rule)]))
const { answers } = yield* DecisionModel.decide(Decision.make({ input: Source, decisions }), { input })
```

![A post-edit hook checking rules, and its costs](patterns-book/figures/18-traits-check-b-ours.svg)

*Figure 18.7 — A per-edit check in our repo: a post-edit hook batching the matching rules into one
decision; its costs in magenta.*

**Label: could.** Cost: a model call per edit (or per batch of up to 16 rules, the talk's batch
size), its latency and tokens, false positives the agent must argue with, and a second provider, as
Anthropic's has no `DecisionModel`. Trigger: a rule finding keeps coming back, review after review
([roadmap.md, line 1086](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

- **Outcome.** For the per-edit check: a rule break would be found at the edit that makes it, so the
  `implementer` fixes it before its commit, and the lab's review rounds find fewer.
- **Cost.** A post-edit hook, a model call per edit (or per batch of up to 16 rules), its latency
  and tokens on every edit, false positives to argue with, and a second provider.
- **Check.** The trigger is the Rules pass reporting the same rule broken review after review; paid
  off if that rule's findings per review fall to zero over the next reviews.

### Remember

- Comparing models and decision models both need the language model as a layer first (could).
- `@effect/ai-anthropic` has no `DecisionModel`; a judge needs a second provider.
- Our rules are written as traits and judged once per review by the reviewer's Rules pass (findings,
  `none`, `inconclusive`); no decision model checks each edit (could).

---

# Part V. GoF and PoEAA in our code

This part maps the classic object-oriented catalogs, the Gang of Four's [Design
Patterns](https://refactoring.guru/design-patterns) and Fowler's
[PoEAA](https://martinfowler.com/eaaCatalog/), onto a codebase that has almost no inheritance. In
Effect code, most of these patterns survive, but change form: a class hierarchy becomes a table of
functions, a wrapper object becomes a combinator, an interface becomes a service's shape.

![Part V: classic patterns, Effect form](patterns-book/figures/p5-overview.svg)

*Part V at a glance — A class hierarchy becomes a table of functions, a wrapper object a
combinator in the pipe, an interface a service's shape.*

## Chapter 19. Behaviour patterns: Strategy, Command, State

This chapter shows how we pick behaviour by a key, how scripts turn work into data, and how a Run's
life is a state machine without state classes.

### Strategy, as `*ByKind` tables

**Problem.** The stack behaves differently by stage: where state lives, whether the cookie is
`Secure`, how the database checks its certificate, how the apps run. Written as `if` chains, every
new stage kind means finding every `if`.

**Pattern.** [Strategy](https://refactoring.guru/design-patterns/strategy) defines a family of
interchangeable algorithms behind one interface and lets the caller pick one at run time. The
context code calls the strategy without knowing which one it has.

![GoF Strategy: a context calls one strategy](patterns-book/figures/19-strategy-a-generic.svg)

*Figure 19.1 — GoF Strategy: the client sets one strategy on the context, which calls it through
one interface.*

**In our code.** A strategy is a row of a table keyed by a closed union, and `satisfies Record<…>`
makes the table complete:

```ts
// runtime/app.stack.ts:153-159
/** The apps by the shape the stage runs. */
const appsByShape = {
  dev: AppsDev,
  local: AppsLocal,
  stack: AppsLambda,
  deploy: AppsLambda,
} as const satisfies Record<AppShape, unknown>
```
([app.stack.ts#L153-L159](../../runtime/app.stack.ts#L153-L159))

The stack calls whichever it gets, without branching:

```ts
// runtime/app.stack.ts:170-175
  Effect.gen(function* () {
    const shapeConfig = yield* CurrentStage.pick(shapeByKind)
    const shape = yield* shapeConfig
    const buildDatabaseOutput = yield* CurrentStage.pick(databaseOutputByKind)
    const resources = yield* Resources
    const apps = yield* appsByShape[shape](resources)
```
([app.stack.ts#L170-L175](../../runtime/app.stack.ts#L170-L175))

`appsByShape` is keyed by `AppShape`, `AppMode | 'deploy'`
([app.stack.ts#L34-L35](../../runtime/app.stack.ts#L34-L35)): a worktree's stage runs in its
`APP_MODE`, a deploy's as a deploy. The tables keyed by the stage's kind are read through one
selector, `CurrentStage.pick`, which reads the stage in context and returns the table's row:

```ts
// runtime/common/current-stage.ts:7-18
export class CurrentStage {
  /**
   * The row of `byKind` for the kind of the stage in context (`AlchemyStage.buildKind`): each
   * table of what differs by kind stays beside the code that reads it, and this alone selects.
   */
  static readonly pick = Effect.fnUntraced(function* <ByKind extends Record<StageKind, unknown>>(
    byKind: ByKind,
  ): Effect.fn.Return<ByKind[StageKind], never, Stage> {
    const stage = yield* Stage
    return byKind[AlchemyStage.buildKind(stage)]
  })
}
```
([current-stage.ts#L7-L18](../../runtime/common/current-stage.ts#L7-L18))

![The stage kind selects a row of each table](patterns-book/figures/19-strategy-b-ours.svg)

*Figure 19.2 — The stage's kind selects the `dev` row of every `*ByKind` table through
`CurrentStage.pick`; `appsByShape` is keyed by the shape and indexed directly.*

The same form appears eight times in `runtime/`: `stateByKind`, `shapeByKind`,
`databaseOutputByKind` and `appsByShape` in the stack; `secureCookieByKind`
([api.app.ts#L16-L19](../../runtime/apps/api.app.ts#L16-L19)); `webByKind`
([web.app.ts#L108](../../runtime/apps/web.app.ts#L108)); `capacityByMode` and `sslByKind`
([database.resource.ts#L16-L31](../../runtime/resources/database.resource.ts#L16-L31)). Some rows
are functions (true strategies: `AppsDev`, `WebDeploy`); some are plain values (`true`/`false` for
the cookie). The plain-value tables are table-driven configuration more than Strategy, but they
follow the same rule.

The rule is in [.claude/rules/effect/style.md](../../.claude/rules/effect/style.md): "A rule that
varies by a key … indexes a table `as const satisfies Record<Key, …>` … so a new key fails typecheck
until its row exists."

**Why it works here.** The keys are closed unions (`StageKind`, `AppMode`, `ProviderMode`).
`satisfies Record<Key, …>` turns "did I handle the new kind everywhere?" into a compile error in
every table. No class per strategy, no interface: a function value is the strategy.

**Cost.** None left worth naming: one selector reads the stage's kind for every table keyed by it
(`CurrentStage.pick`, called in `app.stack.ts`, `api.app.ts`, `web.app.ts` and
`database.resource.ts`). A table keyed by another union (`appsByShape`, `capacityByMode`) is indexed
directly.

### Command, in the scripts

**Problem.** `make app-start` runs two Alchemy commands in order (a repair, then `dev`), `make
reset` runs two destroys. If each script spawned processes inline, the order and the arguments could
only be tested by spawning processes.

**Pattern.** [Command](https://refactoring.guru/design-patterns/command) turns a request into a
stand-alone object holding everything about it. The object can be stored, queued, logged, tested and
run later by an invoker that knows nothing of its content.

![StageCommand builds data, StageService runs it](patterns-book/figures/19-command.svg)

*Figure 19.3 — `StageCommand.buildReset` returns the commands as data, `StageService` runs
them in order, `AlchemyClient.run` spawns each; the tests assert on the list.*

**In our code.** `StageCommand` builds the requests as data:

```ts
// scripts/stage/stage-command.ts:16-20, 52-56
export type AlchemyCommand = {
  readonly args: ReadonlyArray<string>
  readonly stage: string
  readonly env?: Readonly<Record<string, string>>
}
// …
  /** `reset`'s: the tree's stage, its app stack then the e2e run's database. */
  static readonly buildReset = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['destroy', ...appStack, '--yes'], stage },
    { args: ['destroy', ...e2eStack, '--yes'], stage },
  ]
```
([stage-command.ts#L16-L56](../../scripts/stage/stage-command.ts#L16-L56))

The invoker runs any list in order
([stage.service.ts#L89](../../scripts/stage/stage.service.ts#L89)), and `AlchemyClient.run` is the
receiver that turns one command into a child process
([alchemy.client.ts#L25-L31](../../scripts/stage/alchemy.client.ts#L25-L31)). The unit tests assert
on the lists, with no process
([scripts/__tests__/stage/stage-command.test.ts](../../scripts/__tests__/stage/stage-command.test.ts)).

The queue messages are commands in EIP's sense too (Chapter 10), a related idea: a request as data,
sent to another process.

**Why it works here.** The interesting part of a script is *which* commands and in *what order*;
that is now a pure function.

**Cost.** None worth noting. We use no undo, which GoF's Command often adds.

### State, as a transition table (not GoF State)

**Problem.** A Run may move only along certain edges: `queued → generating → done`, or to `failed`.
A move outside them is a bug.

**Pattern.** GoF's [State](https://refactoring.guru/design-patterns/state) lets an object change its
behaviour when its state changes, by delegating to one object per state.

![GoF State: one object per state](patterns-book/figures/19-state-a-generic.svg)

*Figure 19.4 — GoF State: the document delegates to its current state object, and each state
sets the next.*

**In our code: the problem, solved another way.** A table of allowed moves and pure functions per
move ([run-move.ts#L12-L53](../../application/chat/domain/run-move.ts#L12-L53)):

```ts
// application/chat/domain/run-move.ts:12-18
/** Where a Run may move from each status; `done` and `failed` end it. */
const moveRunRules = {
  queued: ['generating', 'failed'],
  generating: ['done', 'failed'],
  done: [],
  failed: [],
} as const satisfies Record<RunStatus, ReadonlyArray<RunStatus>>
```

A refused move dies (`RunStatusInvalidError`), because every caller moves a Run it has just read.
This is a table-driven state machine. It is not GoF State: there is no object per state, and a Run's
behaviour does not change by state; only which moves are allowed does. The repo's models "hold no
member" ([.claude/rules/drizzle/models.md](../../.claude/rules/drizzle/models.md)), so an object per
state would go against the grain (Chapter 25).

- **Outcome.** A class per status (`QueuedRun`, `GeneratingRun`, …, new names) offering only its own
  moves, so `complete` on a queued Run would not compile instead of dying with
  `RunStatusInvalidError`.
- **Cost.** Four classes with members against "models hold no member", a decode from a row into the
  right class, `moveRunRules` split across them, and `RunMove`'s three statics and their tests
  rewritten.
- **Check.** Presumably worth it only if a Run's behaviour, not just its allowed moves, comes to
  differ by status; a sign is `RunStatusInvalidError` in the logs, a caller moving a Run it had not
  just read.

![moveRunRules as a matrix, with RunMove](patterns-book/figures/19-state-b-ours.svg)

*Figure 19.5 — Our Run: `moveRunRules` allows four moves, `RunMove` makes them; an object per
state would add four classes with members (magenta).*

### Remember

- Strategy here is a `*ByKind` table `satisfies Record<Key, …>`; a new key fails typecheck.
- One selector, `CurrentStage.pick`, reads the stage's kind for every table keyed by it.
- `StageCommand` is Command: scripts as lists of data, run by an invoker, tested without processes.
- A Run's status is a transition table, not GoF State.

## Chapter 20. Structure patterns: Adapter, Decorator, factories

This chapter shows the three structural patterns we use, and corrects a common reading of our
factories.

### Adapter

**Problem.** The app expects `RawQueue.send(name, body)`. The AWS SDK offers `sendMessage({
QueueUrl, MessageBody })`; Alchemy offers a binding function per queue. Neither fits.

**Pattern.** [Adapter](https://refactoring.guru/design-patterns/adapter) wraps an object with an
incompatible interface so it can be used through the interface the client expects.

![Host layers adapt SDK or Alchemy](patterns-book/figures/20-adapter.svg)

*Figure 20.1 — Each host provides `RawQueue` and `PgClient` from its own source; the root
picks the adapter with `Layer.provide`.*

**In our code.** The host layers. `RawQueue.layerSqs` adapts the SDK
([raw-queue.ts#L122-L136](../../packages/aws/queue/raw-queue.ts#L122-L136)),
`RawQueue.layerSqsBinding` adapts Alchemy's binding (Chapter 11). `DatabaseClient` has two adapters
from very different sources to the same `PgClient`: a URL, or an Aurora binding resolved per
invocation:

```ts
// kernel/data/database.client.ts:46-47, 57-70
  static readonly layerClientFromUrl = (url: Config.Config<Redacted.Redacted<string>>) =>
    PgClient.layerConfig({ url, ssl: Config.succeed({ rejectUnauthorized: false }) })
  // …
  static readonly layerClientFromAurora = <R, RSsl>(aurora: AuroraDatabaseResource<R, RSsl>) =>
    Layer.unwrap(
      Effect.gen(function* () {
        const { cluster, secret } = yield* aurora
        const ssl = yield* aurora.ssl
        const connect = yield* Connect(cluster, { secret, database: aurora.databaseName })

        return PostgresLayer({
          url: Effect.map(connect, (connection) => connection.url),
          ssl,
          connectTimeout: Duration.seconds(45),
        })
      }),
    ).pipe(Layer.provide(ConnectHttp))
```
([database.client.ts#L46-L70](../../kernel/data/database.client.ts#L46-L70))

**Why it works here.** In Effect, an adapter is a `Layer` that provides the expected service from
another one. No wrapper class, and the choice is made at the root.

**Cost.** One adapter per host per leaf. The repo's decision puts every host's layer as a static of
the one class (`layer<Variant>`), so they are found together ([decisions.md › One class per client,
every host's layer](../knowledge/decisions.md#one-class-per-client-every-hosts-layer)).

### Decorator

**Problem.** Retries, transactions, logging and tracing apply to many operations. Written inside
each operation, they bury its main path.

**Pattern.** [Decorator](https://refactoring.guru/design-patterns/decorator) wraps an object in
another of the same interface that adds behaviour before or after delegating, and decorators stack.

![Decorators as nested wrappers](patterns-book/figures/20-decorator.svg)

*Figure 20.2 — Two stacks of decorators, read from the inside out: the summary's call under
`LlmCall.ask` and `Effect.fn`, the api Lambda's routes under the logger and
`runAsRequestRoot`.*

**In our code.** In Effect, the "object" is an effect, and a decorator is a function `Effect<A, E,
R> → Effect<A, E', R'>` of the same kind. We have several, each with one purpose:

- **`Transaction.run`** wraps an effect in a database transaction
  ([db-transaction.ts#L4-L18](../../packages/db/db-transaction.ts#L4-L18)), piped on the writes:
  `}).pipe(transaction.run)`.
- **`LlmCall.ask`** wraps a model call with retries (only retryable errors, honouring `retryAfter`
  up to 30 s), maps the error, and refuses an unfinished answer
  ([llm-call.ts#L45-L59](../../kernel/llm/llm-call.ts#L45-L59)). `ChatAssistant` stacks it inside
  `Effect.fn`'s pipeline: `Effect.fn('ChatAssistant.summarise')(call, LlmCall.ask, …)`
  ([chat-assistant.llm.ts#L167-L176](../../application/chat/infrastructure/chat-assistant.llm.ts#L167-L176)).
- **`runAsRequestRoot`** wraps the api Lambda's handler so a response passes the handlers appended
  to it (the identity's cookie), a workaround for an Alchemy issue
  ([api.app.ts#L44-L64](../../runtime/apps/api.app.ts#L38-L58)). It stacks on another decorator,
  Effect's `HttpMiddleware.logger`: `HttpMiddleware.logger(routes).pipe(runAsRequestRoot)`.
- **`Effect.fn`'s extra arguments**, the repo's standard form: a handler's tail of `catchReasons`,
  `catchTag` and `annotateLogs` decorates its body
  ([chat.handler.ts#L10-L44](../../application/chat/queue-handlers/chat.handler.ts#L10-L44)).

At the level of services, the repo has a written form for a decorator, the **wrap**: a
`layer<Variant>` that reads the same service below and provides it again with one method changed
([.claude/rules/design/composition.md](../../.claude/rules/design/composition.md), the
`layerAudited` example). No production service uses a wrap today (`grep "\.\.\.inner"` finds only
the rule); it is the prescribed form for the first cross-cutting need.

![A decorator object around a service](patterns-book/figures/20-wrap-a-generic.svg)

*Figure 20.3 — The pattern: `AuditedOrders` implements `Orders`, holds the real one and adds
an audit after `delete`.*

![layerAudited re-provides OrderService](patterns-book/figures/20-wrap-b-ours.svg)

*Figure 20.4 — The wrap as the composition rule writes it: `layerAudited` reads `OrderService`
and provides it again with `delete` changed (magenta); no production service uses it yet.*

**Why it works here.** Effect values compose by `pipe`; a decorator is just a function in the pipe.
The repo's style rule asks for exactly this: plumbing "piped onto the step it serves … never a
function taking the step (`withRetry(step)`)"
([.claude/rules/effect/style.md](../../.claude/rules/effect/style.md)).

**Cost.** Order matters and the types do not always show it (the talk's scope trap is one example).
A reader must read a pipeline from the inside out.

### Factories: what we have, and what it is not

**Problem.** Many similar classes (one per message, one per queue, one per database) built by hand.

**What we have.** Chapter 14's service factories: `QueueMessage`, `MessageQueue.of`, `EffectClass`
and its templates `SQSQueue` and `AuroraDatabase`. Each is a function that returns a class.

**What it is not: GoF Factory Method.** GoF's [Factory
Method](https://refactoring.guru/design-patterns/factory-method) is a method that subclasses
*override* to choose which product class to create; the base class calls it without knowing the
product. Nothing in our code overrides a creation method. Our factories are closer to what is often
called a Simple Factory, or a class factory: one function, arguments in, a class out. The glossary
agrees: it calls the stack's ones templates and their mechanism "a class factory" ([glossary.md ›
Template](../knowledge/glossary.md)). Calling them Factory Method would suggest an inheritance hook
that does not exist.

- **Outcome.** For GoF Factory Method: a base message class whose subclasses override a creation
  method (say `makeQueue()`) would let a message change how its queue is built, not only its
  options.
- **Cost.** Inheritance of behaviour, which "Composition: wrap or compose" rules out; the three chat
  messages and `SQSQueue.fromMessages` would change, and a queue's settings would move from data
  into code.
- **Check.** The trigger is a message whose queue differs in kind, not in options (a FIFO queue,
  say); `git grep -n 'QueueMessage<' -- application` lists the classes it would touch.

![GoF Factory Method: subclasses override](patterns-book/figures/20-factory-a-generic.svg)

*Figure 20.5 — GoF Factory Method: the base class calls `createProduct()`, which each subclass
overrides.*

![QueueMessage: arguments in, a class out](patterns-book/figures/20-factory-b-ours.svg)

*Figure 20.6 — Our class factory: arguments in, a class out; there is no base class and
nothing to override (magenta).*

Nor is any of it GoF's [Abstract Factory](https://refactoring.guru/design-patterns/abstract-factory)
(a family of related products behind one factory interface). The closest candidate, a "host" factory
giving `RawQueue`, `PgClient` and the HTTP platform together, was considered and rejected (Chapter
19).

### Remember

- Host layers are adapters: `Layer`s that provide the expected service from another one.
- Decorators are effect-to-effect functions piped on a step: `Transaction.run`, `LlmCall.ask`,
  `runAsRequestRoot`, `Effect.fn`'s tail.
- A service-level wrap (`layer<Variant>`) is the written form for a decorator; none is used yet.
- Our factories return classes; they are not GoF Factory Method (no override) nor Abstract Factory.

## Chapter 21. Enterprise patterns: Service Layer, Repository, Gateway, Registry

This chapter maps Fowler's patterns of enterprise application architecture onto `application/` and
`kernel/data`.

### Service Layer

**Problem.** The api and the worker both act on chats. If each held its own rules and writes, they
would drift, and a rule would be fixed in one place only.

**Pattern.** A [Service Layer](https://martinfowler.com/eaaCatalog/serviceLayer.html) defines the
application's boundary as a set of operations, coordinating the application's response in each
operation, so every client (UI, API, worker) goes through the same operations.

![Handlers, use case, services, repositories](patterns-book/figures/21-service-layer.svg)

*Figure 21.1 — The api's handler and the worker's handler each call one operation; the
services below own the module's rules and records.*

**In our code.** Two levels. Each model has a `<Model>Service` that owns its records (`ChatService`,
`RunService`, `MessageService`). Above them, a `<Verb><Model>Service` orders calls for one module
(`AskChatService`, `ReplyChatService`, `TitleChatService`), and a use case orders calls across
modules or adds an entry's steps (`AskChatUseCase`). Handlers call one of these and nothing else
([.claude/rules/design/handlers.md](../../.claude/rules/design/handlers.md),
`handler-calls-one-thing`):

```ts
// application/use-cases/chat/ask-chat.use-case.ts:31-43
    const ask = Effect.fn('AskChatUseCase.ask')(function* (where: AskChatWhere, text: string) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const message = yield* asks.ask(chat, text)
      if (!ChatState.isNew(chat)) return message

      const event = new ChatInitialized({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
      })
      // Its send logs a refusal, which settles nothing here: the ask goes on.
      yield* queue.send(event).pipe(Effect.ignore)
      return message
    }, Effect.uninterruptible)
```
([ask-chat.use-case.ts#L31-L43](../../application/use-cases/chat/ask-chat.use-case.ts#L31-L43))

**Why it works here.** The api's handler and the worker's handler are both thin; all behaviour lives
in services they share.

**Cost.** One flow (an ask) spans a service and a use case, so a reader looks in two places. The
decision records this ([decisions.md › Use cases above the
modules](../knowledge/decisions.md#use-cases-above-the-modules)).

### Repository and Data Mapper

**Problem.** Services should ask for "the user's chat by id", not build SQL. And the database's row
shape (nulls, column names) differs from the model's (`Option`, branded ids).

**Pattern.** A [Repository](https://martinfowler.com/eaaCatalog/repository.html) mediates between
the domain and the data mapping layer with a collection-like interface. A [Data
Mapper](https://martinfowler.com/eaaCatalog/dataMapper.html) moves data between objects and the
database while keeping them independent. A [Query
Object](https://martinfowler.com/eaaCatalog/queryObject.html) represents a query as an object.

![Row to entity to model across rings](patterns-book/figures/21-repository-mapper.svg)

*Figure 21.2 — `ChatService.getOne` asks `ChatRepository` with a typed `where`; the entity
comes back in the data layer's types and `RowCodec` maps it into a `Chat`.*

**In our code.** The two jobs are split. A repository in `kernel/data` speaks entities (the data
layer's types) and takes a `where` object:

```ts
// kernel/data/chat/chat.repository.ts:19-34
export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    readonly insert: (chat: ChatColumns) => Effect.Effect<void>
    /** Writes the fields of `set` a chat may change on the chat `where` finds; dies when it writes nothing. */
    readonly update: (set: ChatEntitySet, where: ChatEntityWhere) => Effect.Effect<void>
    readonly selectOne: (where: ChatEntitySelectWhere) => Effect.Effect<Option.Option<ChatEntity>>
    /** Rows where `where` holds, the newest created first, then the greater id. */
    readonly selectMany: (where: ChatEntitySelectWhere) => Effect.Effect<ReadonlyArray<ChatEntity>>
    // … delete …
  }
>()('@app-template/kernel/data/chat/ChatRepository', {
```
([chat.repository.ts#L19-L34](../../kernel/data/chat/chat.repository.ts#L19-L34))

The mapping to the model happens in the service, through `RowCodec` and the model's variants
(Chapter 16):

```ts
// application/chat/services/chat.service.ts:58-68
    const getOne = Effect.fn('ChatService.getOne')(
      (where: ChatWhere) => chats.selectOne(Where.encode(where)),
      Effect.flatMap((row) => RowCodec.decodeOne(Chat)(row)),
      (found, where) =>
        Effect.flatMap(found, (chat) =>
          Effect.fromOption(
            chat,
            () => new ChatError({ reason: new ChatNotFoundError({ id: where.id }) }),
          ),
        ),
    )
```
([chat.service.ts#L58-L68](../../application/chat/services/chat.service.ts#L58-L68))

So: repository = PoEAA Repository (one verb each over a typed `where`, a light Query Object);
`RowCodec` + `Model.Class` = Data Mapper; `<Model>Service` = the domain's collection. The repo's
rule calls this "a deep repository": the question is data, not a method per question
([.claude/rules/drizzle/repositories.md](../../.claude/rules/drizzle/repositories.md)).

**Why it works here.** The data ring (`kernel/data`) knows tables, not domain models; the domain
knows models, not tables. Each side changes alone.

**Cost.** Two types per record (entity and model) and a codec between them. A write that misses its
row dies: the caller checked the rule, so a miss is a lost race, not a typed error.

### Unit of Work (not applied)

**Pattern.** A [Unit of Work](https://martinfowler.com/eaaCatalog/unitOfWork.html) keeps a list of
objects changed during a business transaction and writes them out together at the end.

**In our code: no.** `Transaction.run` is a database transaction around explicit writes
([db-transaction.ts](../../packages/db/db-transaction.ts)). Nothing tracks changed objects; each
repository write is one SQL statement sent when it runs. That is deliberate: a service decides which
writes commit together and pipes `transaction.run` on them. It is easy to mistake `Transaction` for
a Unit of Work; it is not.

- **Outcome.** Services would change models in memory and one commit at the end would write them
  all, so `AskChatService` would not list its writes (a message and its Run) inside
  `transaction.run`.
- **Cost.** Change tracking Drizzle does not offer, a new unit in `packages/db` or `kernel/data`,
  and hidden order: which writes commit together, and that the send follows the commit, would no
  longer show in the flow.
- **Check.** Presumably the trigger is many services piping `transaction.run` on long lists of
  writes; `git grep -n transaction.run -- application` finds three today (ask, reply, identity).

![Unit of Work: one flush at commit](patterns-book/figures/21-uow-a-generic.svg)

*Figure 21.3 — The pattern: the unit of work tracks new and dirty objects and writes them all
at `commit()`.*

![Our writes sent as they run](patterns-book/figures/21-uow-b-ours.svg)

*Figure 21.4 — Ours: each write is sent as it runs inside `transaction.run`, the send after
the commit; a unit of work would hide which writes commit together (magenta).*

### Gateway

**Problem.** Calling Anthropic needs a client, three model configurations, prompts, retries and
error mapping. Callers should not see any of it.

**Pattern.** A [Gateway](https://martinfowler.com/eaaCatalog/gateway.html) is an object that
encapsulates access to an external system, with an interface in the application's terms. (GoF's
[Facade](https://refactoring.guru/design-patterns/facade) is the same idea for a subsystem.)

![ChatAssistant as a gateway](patterns-book/figures/21-gateway.svg)

*Figure 21.5 — `ChatAssistant` offers three methods in the chat's words; models, prompts,
retries and decoding stay inside, and only it calls Anthropic.*

**In our code.** `ChatAssistant` is a gateway: three methods in the chat's words (`reply`,
`summarise`, `proposeTitle`), its models, prompts and `LlmCall.ask` inside
([chat-assistant.llm.ts#L100-L188](../../application/chat/infrastructure/chat-assistant.llm.ts#L100-L188)).
`RawQueue` and the S3 client are gateways to their systems at a lower level.

**Why it works here.** The prompts are part of how the assistant works, not of who calls it; they
stay inside, as the application's rules ask ([application/CLAUDE.md](../../application/CLAUDE.md)).

**Cost.** One provider is baked in (Chapter 14, Chapter 24).

### Registry (partly)

**Problem.** The stack needs the list of queues, the worker the list of handlers, and both must
agree. Each module adds messages.

**Pattern.** A [Registry](https://martinfowler.com/eaaCatalog/registry.html) is a well-known object
that other objects use to find common objects and services.

**In our code, a static form.** `AppQueueMessages` is the one well-known list every consumer derives
from:

```ts
// application/queue-messages.ts:3-8
/**
 * Every module's queue messages, each on its own queue: the one list the stack derives the queues,
 * their URLs and the worker's Lambdas from, and `AppQueueHandlers` must cover. A module's list
 * joins it here.
 */
export const AppQueueMessages = [...ChatQueueMessages] as const
```
([queue-messages.ts#L3-L8](../../application/queue-messages.ts#L3-L8))

From it, the stack derives a queue and dead-letter queue per message
([app-message-queues.resource.ts#L10](../../runtime/resources/app-message-queues.resource.ts#L10)),
a worker Lambda per message ([worker.app.ts#L56-L58](../../runtime/apps/worker.app.ts#L56-L58)), and
the api's bindings; `AppQueueHandlers` must cover it. It is "partly" a Registry because it is a
compile-time constant, not a lookup service; nothing registers into it at run time. That is the
point (Chapter 25, "Registering layers").

![AppQueueMessages fans out](patterns-book/figures/21-registry.svg)

*Figure 21.6 — One list, `AppQueueMessages`, from which the stack derives the queues, the
worker Lambdas, the api's bindings and the process's URLs; `AppQueueHandlers` must cover
it.*

Effect's `Context` is, in a sense, a typed registry of services. But code never looks services up by
name: it declares them with `yield*`, and `tsc` checks the root provides them. That is dependency
injection, not a Service Locator.

### Remember

- Service Layer: `<Model>Service` owns records; `<Verb><Model>Service` orders a module's calls; a
  use case orders modules. Handlers call one.
- Repository (entities, typed `where`) plus Data Mapper (`RowCodec`, `Model.Class`).
- `Transaction.run` is a transaction, not a Unit of Work.
- `ChatAssistant` is a Gateway; `AppQueueMessages` is a static Registry.


---

# Part VI. Patterns not applied

This part is for when you plan a change. It lists the patterns we do not use, sorts them into
**should**, **could** and **don't**, and for each one says what would make us change our mind.

![Should, could and don't, each with its trigger](patterns-book/figures/p6-overview.svg)

*Part VI at a glance — Every candidate pattern sorted into should, could and don't; each
"should" and "could" waits for the trigger written under it.*

## Chapter 22. Should, could, don't: how we decide

This chapter gives the test behind the three labels, so you can sort a pattern this book does not
list.

The repo's own rules set the bar. A unit is added only when deleting it in thought would make its
purpose reappear in a caller
([.claude/rules/design/composition.md](../../.claude/rules/design/composition.md), "Deletion"), and
a port only arrives with a second implementation (Chapter 1). Each decision in
[decisions.md](../knowledge/decisions.md) ends with a **Revisit when** line: the signal that reopens
it. The three labels follow from that:

| Label | What is true today | When to act |
|---|---|---|
| **Should** | A cost or defect is recorded now, and this pattern removes it | When the decision's trigger appears (a log line, a second listener, a reporter) |
| **Could** | No defect; the pattern would add an option we do not need yet | Only when a new need arrives; otherwise it is speculative code |
| **Don't** | Considered and rejected: it breaks a decision or costs more than it gives | Only if the reason stops holding |

![Decision tree: should, could or don't](patterns-book/figures/22-decision-tree.svg)

*Figure 22.1 — The test as a tree: a recorded cost the pattern removes makes it "should";
otherwise a broken decision or a net cost makes it "don't", and anything else is "could".*

The difference between **should** and **could** is a recorded cost. "Should" points at a line in
decisions.md or roadmap.md that says "this goes wrong when…". "Could" points at nothing that goes
wrong; only at something we might want.

The overview:

| Pattern | Catalog | Label | Trigger |
|---|---|---|---|
| Publish-Subscribe Channel | EIP | **should** | a second listener for one message |
| Transactional Outbox | microservices.io | **should** | logs show Runs stuck `queued` after an api crash |
| `ErrorReporter.ignore` | talk | could | an `ErrorReporter` is installed |
| `ChatAssistant` over a `LanguageModel` layer | talk (plugin, comparing models) | could | a second provider, a gateway, or a model comparison |
| Traits checked by a decision model | talk | could | a rule finding keeps coming back |
| `GitHub.Secrets` | talk (shared configuration) | could | deploys move to CI |
| Alchemy's queue event source in the process | Alchemy | could | Alchemy hosts a plain process, and its consume loop stops dying on a failed receive |
| The bucket as a template instance | ours (templates) | could | a second bucket |
| Request-Reply, Correlation Identifier | EIP | could | the reply streams to the browser |
| Registering layers | talk | don't | — |
| A layer per stage kind | (Effect) | don't | — |
| The environment as a service | talk | don't | — |
| A "host" Abstract Factory | GoF | don't | — |
| Factory Method, Template Method, Visitor, Mediator, Observer, State | GoF | don't | — |
| Unit of Work | PoEAA | don't | — |
| Saga | microservices.io | don't (revisit with an external side effect to undo) | — |
| Content-Based Router | EIP | don't | — |
| Capabilities in metadata, branching conversations, dynamic meta-schemas, iframe RPC, shared memoMap | talk | don't | — |

The four "could" items from the talk each have a line in [roadmap.md › From Effect Miami 3's design
patterns talk](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk), with the same
trigger; the process event source and the bucket have theirs in [roadmap.md › From the pattern audit
of 2026-12-09](../knowledge/roadmap.md#from-the-pattern-audit-of-2026-12-09).

### Remember

- **Should** points at a cost written down today; **could** at a need nobody has yet; **don't** at a
  reason recorded against the pattern.
- Each "should" and "could" waits for a trigger you can observe: a log line, a second listener, a
  reporter, a second provider.
- "Don't" lasts only while its reason holds; Chapter 25 names each reason.

## Chapter 23. Should apply, when the trigger appears

This chapter shows the two patterns that fix a cost the repo has already written down, with the
change each would make.

### Publish-Subscribe Channel

**The cost today.** Each message has one handler, by type (`MessageQueue.handlers` refuses a second,
`repeated`). A second listener of `UserMessageCreated` (say, a usage counter) would have to run
inside the one handler. The decision records what that costs: "a failure of either delivers the
message to both again, until it becomes a queue of its own" ([decisions.md › Jobs as queue
messages](../knowledge/decisions.md#jobs-as-queue-messages), "Cost"). So a failing counter would
make the reply run again.

**Pattern.** A [Publish-Subscribe
Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PublishSubscribeChannel.html)
delivers a copy of each message to every subscriber. On AWS the usual form is an SNS topic with one
SQS queue per subscriber (fan-out), so each listener keeps its own retries and dead-letter queue.

![Publish-Subscribe: a topic, a queue per subscriber](patterns-book/figures/23-pubsub-a-generic.svg)

*Figure 23.1 — The pattern in general: the producer publishes once; each subscription feeds its
own queue, so each consumer retries and dead-letters alone.*

**Before and after.** Today the sender puts one message on one queue:

![Today: one queue, one handler for every listener](patterns-book/figures/23-pubsub-today.svg)

*Figure 23.2 — Today: a second listener would run inside `UserMessageCreatedHandler`, so a
failing usage counter makes SQS deliver the message again and the reply runs again.*

After, the sender publishes once, and each listener has its own queue:

![With an SNS topic and a queue per listener](patterns-book/figures/23-pubsub-b-ours.svg)

*Figure 23.3 — In our app: `AskChatService` publishes to the SNS topic `user-message-created`;
the reply and the usage counter each read their own queue and dead-letter queue. Magenta marks
what is new.*

A sketch of the template, with Alchemy's resources (`SNS.Topic`, `SNS.Subscription`, both in the
vendored `repos/alchemy/packages/aws/src/SNS/`). **Not compiled**; the names of our side are
invented for the sketch:

```ts
// runtime/templates/sns-topic.template.ts (sketch)
export const SNSTopic = <const Id extends string>(
  id: Id,
  listeners: ReadonlyArray<{ readonly name: string; readonly delivery: QueueDelivery }>,
) => {
  const topic = Effect.gen(function* () {
    const topic = yield* SNS.Topic(id)
    yield* Effect.forEach(listeners, ({ name, delivery }) =>
      Effect.gen(function* () {
        const queue = yield* SQSQueue(name, delivery)
        yield* SNS.Subscription(`${name}-subscription`, {
          topicArn: topic.topicArn,
          protocol: 'sqs',
          endpoint: queue.queueArn,
          // the body arrives as our JSON, not wrapped in SNS's envelope
          attributes: { RawMessageDelivery: 'true' },
        })
      }),
    )
    return topic
  })
  return EffectClass(`SNSTopic<${id}>`, topic, { listeners })
}
```

The code side changes too: a message class names its topic and its listeners; `RawQueue` (or a
sibling) gains a publish over Alchemy's `SNS.Publish` binding; `MessageQueue.handlers` keys a
consumer by listener queue instead of by message, so "one handler per message" becomes "one handler
per listener queue".

**Why it works.** Each listener fails, retries and dead-letters alone, and the sender still names no
listener, which keeps the event an event (Chapter 10). This is the standard fan-out on AWS (the
vendored Subscription's own example, "Fan Out a Topic to an SQS Queue").

**Cost.** A topic, a queue, a dead-letter queue and a Lambda per listener. Unverified: whether
Alchemy's `Subscription` also writes the SQS queue policy that lets SNS deliver (if not, the
template must), and whether floci delivers SNS to SQS. The decision "Jobs as queue messages" would
be rewritten: "one message, one queue" becomes "one listener, one queue".

**Why "should" and not "could".** The cost of the alternative is recorded, and the decision already
names the way out ("until it becomes a queue of its own"). Apply it with the second listener, not
before: with one listener, a topic is a resource with nothing to fan out to.

- **Outcome.** A second listener of `UserMessageCreated` (the usage counter) would fail, retry and
  dead-letter alone, so a failing counter could no longer make SQS deliver the message again and the
  reply run again.
- **Cost.** An SNS topic and, per listener, a queue, a dead-letter queue and a Lambda with its event
  source mapping; a publish beside `RawQueue.send`; `MessageQueue.handlers` keyed by listener queue;
  "Jobs as queue messages" rewritten; floci's SNS-to-SQS delivery unverified.
- **Check.** The trigger is a second listener of one message in a plan; paid off when an e2e case
  shows a failing listener leaving the reply's Run `done` and its record only in that listener's
  dead-letter queue.

### Transactional Outbox

**The cost today.** The api commits the message and the Run, then sends. If the process dies in
between, the Run stays `queued` and the chat refuses every ask ([roadmap.md ›
Later](../knowledge/roadmap.md#later), "From `reply-run`"; Chapter 13).

**Pattern.** The [Transactional
Outbox](https://microservices.io/patterns/data/transactional-outbox.html) writes the message to an
outbox table in the same transaction as the business data, and a separate relay sends rows from the
table to the broker. The send can no longer be lost: if the transaction commits, the row exists
until it is sent.

![The dual write, and the outbox with its relay](patterns-book/figures/23-outbox-a-generic.svg)

*Figure 23.4 — The pattern in general: without it, a crash between the commit and the publish
loses the event; with it, the outbox row commits with the data and a relay publishes it, then
marks it sent.*

**Before:**

```ts
// application/chat/services/ask-chat.service.ts:75-93 (trimmed)
const { message, run } = yield* Effect.gen(function* () {
  const message = yield* messages.create({ /* … */ })
  const run = yield* runs.create({ /* … */ })
  return { message, run }
}).pipe(transaction.run)

const sent = yield* queue.send(event).pipe(failRunOnRefusal(run))
```

**After (sketch, not compiled):**

```ts
const { message, run } = yield* Effect.gen(function* () {
  const message = yield* messages.create({ /* … */ })
  const run = yield* runs.create({ /* … */ })
  yield* outbox.add(new UserMessageCreated({ /* … */ }))   // same transaction
  return { message, run }
}).pipe(transaction.run)
// no send here: a relay reads the outbox, sends each row, then deletes it
```

![Our send after commit, and the outbox in its place](patterns-book/figures/23-outbox-b-ours.svg)

*Figure 23.5 — In our app: today an api that dies between the commit and `queue.send` leaves the
Run `queued`; with an outbox the row commits in the same transaction and a relay sends it.
Magenta marks the new table, the relay and the delay it adds.*

**Why it works.** The database's atomicity covers the send's intent. A crash after the commit loses
nothing; the relay sends later. The relay sends at least once, and our handlers are already
idempotent (Chapter 13), so a duplicate send is safe.

**Cost.** A table, a relay (a schedule or a loop in the worker), and a delay of up to one relay
period before a reply starts. A refused send can no longer fail the Run at once in the request; the
relay must fail it. And it collides with a recorded decision, which rejected "a table of jobs in the
data layer" and "a sweep resending unsent work" ([decisions.md › Jobs as queue
messages](../knowledge/decisions.md#jobs-as-queue-messages), "Rejected"). Adopting it means
rewriting that decision. The roadmap lists two other ways out (a ledger of jobs, a sweep of active
Runs); the owner refused a rule by a Run's age, which narrows the sweep.

**Why "should".** The loss is real and recorded, and the decision's "Revisit when" names the
trigger: "the logs show replies stuck by a process that died before its send". Until such a log line
appears, the relay's cost buys nothing that happened.

- **Outcome.** An api that dies between the commit and the send could no longer leave a Run `queued`
  and its chat refusing every ask with `ChatBusyError`: the row commits with the message and the
  Run, and a relay sends it.
- **Cost.** An outbox table and its migration, a relay (a schedule or a loop in the worker), a delay
  of up to one relay period before a reply starts, `failRunOnRefusal`'s work moved into the relay,
  and "Jobs as queue messages" rewritten, as it rejected a table of jobs.
- **Check.** The trigger is a Run found stuck `queued` after an api crash; presumably found by
  `select id from runs where status = 'queued' and created_at < now() - interval '45 minutes'`
  (three deliveries of 15 minutes) with the reply queue's dead-letter queue empty.

### Remember

- Publish-Subscribe: with the second listener of one message, move to a topic and a queue per
  listener.
- Transactional Outbox: when logs show a Run stuck after a crash; it rewrites "Jobs as queue
  messages".

## Chapter 24. Could apply

This chapter lists patterns that would give us an option we do not need today. Each one says what
need would make it worth its cost.

### `ChatAssistant` over a `LanguageModel` layer

**Talk chapters.** The Layer is the plugin and Comparing AI models. The talk's examples, our current
`ChatAssistant` and the sketch with a layer per output are in Chapter 14 ("The Layer is the plugin")
and Chapter 18 ("Comparing AI models").

**Cost.** The provider's settings (`system`, `max_tokens`, `cache_control`, `thinking`) are
Anthropic's and must move to the root, and with them the prompts, which today stay inside the
assistant on purpose. Or the prompts move into each request as a system message, which changes what
the prompt cache sees (unverified). Both are real costs for a benefit we do not need with one
provider.

**Trigger.** A second provider, an internal gateway, or an evaluation that compares models
([roadmap.md, line 1077](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

### `ErrorReporter.ignore`

**Talk chapter.** Errors that render themselves. The talk's example and the one-line sketch on
`RunNotFoundError` are in Chapter 16.

**Why "could" and not "should".** No cost is recorded today, because no reporter exists; by the rule
of Chapter 22 it is a "could". Once a reporter is installed it must come with it, or the reporter's
signal drowns in normal 404s ([roadmap.md, line
1073](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

**Trigger.** An `ErrorReporter` is installed (Sentry, OTel's errors).

### Traits checked by a decision model

**Talk chapter.** Agent traits. The talk's example, our rule blocks, the reviewer's Rules pass and
the sketch of a per-edit check are in Chapter 18.

**Cost.** A model call per edit (or per batch of up to 16 rules, the talk's batch size), its latency
and its tokens, and false positives that the agent must argue with. The repo already weighs every
rule line by its token cost
([.claude/rules/workflow/claude-md.md](../../.claude/rules/workflow/claude-md.md)). And it needs a
second provider: `@effect/ai-anthropic` has no `DecisionModel`; the vendored Effect has one for
OpenAI, OpenRouter, Cloudflare and Typesafe only (`repos/effect/packages/ai/`).

**Trigger.** A rule finding keeps coming back: the Rules pass reports the same break review after
review ([roadmap.md, line 1086](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

### `GitHub.Secrets`

**Talk chapter.** Shared configuration. The talk's bootstrap stack and our sketch of it are in
Chapter 17.

**Cost.** One more stack and a provider package (its exact package name for our pinned Alchemy is
unverified).

**Trigger.** Deploys move to CI ([roadmap.md, line
1083](../knowledge/roadmap.md#from-effect-miami-3s-design-patterns-talk)).

- **Outcome.** (placed here, as Chapter 17 has no heading of its own for it) CI's secrets,
  `ANTHROPIC_API_KEY` first, would be set from the same `Config.Redacted` read the deploy uses, by
  one stack, instead of by hand in GitHub's settings.
- **Cost.** A `ci-secrets` stack, a GitHub provider package, and a token allowed to write the
  repository's secrets; presumably its state holds the secrets in plain text, as the config hook's
  does.
- **Check.** The trigger is a deploy job in `.github/workflows/` (today `ci.yml`, `claude.yml` and
  `claude-code-review.yml`, none deploys, and `ci.yml` reads no `secrets.`); paid off when a rotated
  key reaches CI by one run of the stack.

### Alchemy's queue event source in the process

**Today.** The process host polls with our own `RawQueue.poll`, about 80 lines whose behaviour must
match Lambda's event source by hand (Chapter 12).

**After.** Alchemy has a process-side SQS event source (`SQSQueueEventSource`, in the vendored
`repos/alchemy/packages/aws/src/Server/SQSQueueEventSource.ts`). If the worker's process ran through
it, the process and the Lambda would share one receive implementation, and `RawQueue.poll` would go.

![A platform event source on every host](patterns-book/figures/24-event-source-a-generic.svg)

*Figure 24.1 — The pattern in general: the platform receives, deletes and reports failures, and
hands your handler a batch, the same way on every host.*

![Our two receive loops, and one through Alchemy](patterns-book/figures/24-event-source-b-ours.svg)

*Figure 24.2 — In our app: today the Lambda gets its batch from SQS's event source mapping and
the process from our own `RawQueue.poll`; with Alchemy's `SQSQueueEventSource` in the process
the poll loop goes. Magenta: the two blockers.*

**Why not now.** Two blockers. The worker's process is a `Command.Dev` that Alchemy starts, not a
host Alchemy runs with event sources. And that loop dies on a failed receive: its `Effect.forever`
ends in `Effect.orDie` (`SQSQueueEventSource.ts:34` and `:124`), the upstream issue the repo's
inventory lists as A13 and marks "drop", with no fix tracked ([upstream inventory ›
A13](../tickets/2026-11-29-1013_alchemy-move/research/upstream/inventory.md#a13-sqsqueueeventsource-consume-or-die)).
Ours logs and retries a failed receive. Unverified: whether Alchemy's loop re-hides a long batch, as
ours does for `bun --watch`.

**Trigger.** Alchemy can host a plain process with its event sources, and the loop survives a failed
receive ([roadmap.md › From the pattern audit of
2026-12-09](../knowledge/roadmap.md#from-the-pattern-audit-of-2026-12-09); a fix of A13 would have
to be filed first).

- **Outcome.** The worker's process and its Lambdas would receive through one implementation;
  `RawQueue.poll` and its re-hiding (about 80 lines) would go, and with it the match to Lambda's
  event source mapping kept by hand.
- **Cost.** The worker's process run as an Alchemy host instead of a `Command.Dev`; a receive loop
  that dies on a failed receive (A13) unless fixed upstream; perhaps no re-hide of a long batch
  under `bun --watch` (unverified).
- **Check.** The trigger is Alchemy hosting a plain process with A13 fixed; paid off when `make
  test-e2e` passes with `RawQueue.poll` and its e2e (`packages/aws/queue/__e2e__/raw-queue.e2e.ts`)
  deleted.

### The bucket as a template instance

**Today.** The database and the queues are template instances (`class Database extends
AuroraDatabase(…)`, `SQSQueue.fromMessages`). The bucket is Alchemy's resource called directly, its
name and lifecycle read from the kernel's inventory
([attachments-bucket.resource.ts#L5-L19](../../runtime/resources/attachments-bucket.resource.ts#L5-L19)).

**After.** An `S3Bucket(id, props)` template in `runtime/templates/` and `class AttachmentsBucket
extends S3Bucket('attachments', { abortIncompleteUploadDays }) {}`.

![A template and the classes it returns](patterns-book/figures/24-bucket-template-a-generic.svg)

*Figure 24.3 — The pattern in general: a template function returns a class, and each resource of
its kind is one line that extends it.*

![Our templates, and a one-instance S3Bucket](patterns-book/figures/24-bucket-template-b-ours.svg)

*Figure 24.4 — In our app: `AuroraDatabase` and `SQSQueue` each serve their resources; an
`S3Bucket` template would serve one bucket only, which the deletion test calls a pass-through.*

**Cost.** A template for one instance is a pass-through by the repo's deletion test.

**Trigger.** A second bucket, or the attachments' redesign, which the roadmap names ([roadmap.md ›
From the pattern audit of
2026-12-09](../knowledge/roadmap.md#from-the-pattern-audit-of-2026-12-09)).

- **Outcome.** Every store declared the same way (`class AttachmentsBucket extends S3Bucket(…) {}`),
  so a second bucket is one line with its settings checked by the template.
- **Cost.** A template in `runtime/templates/` for one bucket, a pass-through by the deletion test;
  and the bucket holds nothing the app uses yet (decisions.md › Attachments removed: "No app wires
  the files today").
- **Check.** The trigger is a second bucket or the attachments' redesign; `ls runtime/resources`
  shows a second bucket's resource.

### Request-Reply and Correlation Identifier

**Today.** A client learns the reply by reading the chat through `api`, whose newest Run carries
the status; `apps/web` has no chat screen yet. There is no reply message.

**Pattern.**
[Request-Reply](https://www.enterpriseintegrationpatterns.com/patterns/messaging/RequestReply.html)
sends a reply on a return channel; a [Correlation
Identifier](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CorrelationIdentifier.html)
on it says which request it answers.

![Request-Reply with a correlation id](patterns-book/figures/24-request-reply-a-generic.svg)

*Figure 24.5 — The pattern in general: the request names its reply channel and an id; the reply
comes back on that channel with the same id.*

**Why not now.** The database is the reply channel, and the Run's id is already the correlation.
Adding a reply channel duplicates what a read of the chat gives.

![Our reply read from the database, and a stream](patterns-book/figures/24-request-reply-b-ours.svg)

*Figure 24.6 — In our app: today a client reads the chat through the api until the Run is `done`,
so the database is the reply channel and the Run's id the correlation; a stream keyed by the Run
(magenta) would carry the reply as the model writes it.*

**Trigger.** Streaming the reply to the browser as the model writes it (server-sent events or a
WebSocket keyed by the Run).

- **Outcome.** The reply would reach a client as the model writes it, keyed by the Run's id, instead
  of after the Run is `done` and the client reads it again (`getRun`).
- **Cost.** A streaming channel the api's Lambda must hold open, a way for the worker to push chunks
  to it (presumably a store or a broker between them), and a client that renders a stream;
  `apps/web` has no chat screen yet (`apps/web/features/` holds `health` only).
- **Check.** The trigger is streaming on the roadmap; paid off on the time to the first words a user
  sees, against the time to a settled Run today.

### Remember

- Each "could" names a need that does not exist yet; without it, the pattern is speculative code.
- `ErrorReporter.ignore` comes with the first reporter, on every expected error.
- The language model as a plugin layer costs moving the prompts and settings out of the assistant.
- A per-edit traits check costs a model call per edit.
- Alchemy's process event source would delete our poll loop, once it can host the process and
  survive a failed receive.

## Chapter 25. Don't apply

This chapter lists patterns that were considered and rejected, with the reason, so nobody re-adds
them by accident.

### Registering layers, for queue handlers

**Talk chapter.** Registering layers ([50:24](https://youtu.be/_tSGby_q890?t=3024)): a layer that
provides nothing but adds an entry to a `Context.Reference`-backed `Map`; providing the layer is the
act of plugging a handler in.

**What it would look like.** The talk's example and the sketch on our handlers are in Chapter 14
("Registering layers").

**What we have instead.** A static list checked by `tsc` (`MessageQueue.handlers(AppQueueMessages,
[...])`, Chapter 12).

**Why not.**

1. **We would lose exhaustiveness.** Today, a listed message with no handler fails typecheck
   (`missing`). A registry filled by layers only knows at run time what was registered; a message
   whose queue nobody reads would be found in production.
2. **The stack needs the list before any layer runs.** The stack derives queues, dead-letter queues
   and worker Lambdas from `AppQueueMessages` at plan time. A registry filled while layers build
   would exist only inside a running process.
3. **The default is one shared `Map` per process.** A `Context.Reference`'s default value is shared
   by everything that does not provide its own, so tests would share registrations unless each
   provides a fresh one. The talk itself gives this warning.

- **Outcome.** A module would plug its handlers in by providing a layer, with no edit to
  `application/queue-handlers.ts`.
- **Cost.** `MessageQueue.handlers`' `missing` check lost (a message with no handler found in
  production), the stack's plan-time list of queues and worker Lambdas lost, and one shared `Map`
  per process for tests to reset.
- **Check.** Presumably never, while the stack derives the queues at plan time; a sign it might pay
  is many modules and conflicting edits to the one list (`git log --oneline --
  application/queue-handlers.ts`).

### A layer per stage kind, instead of `*ByKind` tables

**What it would look like.** A `StageSettings` service with a `layerDeploy` and a `layerDev`, each
providing the cookie flag, the certificate check, the capacity and the state store.

![One Settings service, a layer per env](patterns-book/figures/25-layer-per-kind-a-generic.svg)

*Figure 25.1 — The pattern in general: a `Settings` service, one layer per environment, and every
reader yields the service.*

![Our tables by their code, and StageSettings](patterns-book/figures/25-layer-per-kind-b-ours.svg)

*Figure 25.2 — In our app: each `*ByKind` table sits beside its reader and `CurrentStage.pick`
selects the row; a `StageSettings` service would gather unrelated plain values behind a tag
and a layer per host (magenta).*

```ts
// runtime/apps/api.app.ts:16-21 (today): the table beside the code that reads it
const secureCookieByKind = { deploy: true, dev: false } as const satisfies Record<
  StageKind,
  boolean
>
const SecureCookieByStage = Layer.effect(SecureCookie, CurrentStage.pick(secureCookieByKind))

// with a layer per kind (sketch, rejected): one service carries unrelated plain values
class StageSettings extends Context.Service<
  StageSettings,
  { readonly secureCookie: boolean; readonly ssl: PgClient.PgPoolConfig['ssl'] }
>()('…/StageSettings') {
  static readonly layerDeploy = Layer.succeed(this, { secureCookie: true, ssl: true })
  static readonly layerDev = Layer.succeed(this, {
    secureCookie: false,
    ssl: { rejectUnauthorized: false },
  })
}
```

**Why not.** The values that vary are read inside the stack's Effect, mostly at plan time, and many
are plain values (`true`, `{ rejectUnauthorized: false }`). A table puts each varying value next to
the code that uses it, and `satisfies Record<StageKind, …>` already makes every table complete. A
service would add a tag and a layer per host to carry values that need no implementation, and would
gather unrelated settings into one unit. The selector `CurrentStage.pick` keeps the table form and
only reads the kind once per table (Chapter 19).

- **Outcome.** Every value that varies by stage in one `StageSettings` service, read with `yield*`:
  one place that lists how a deploy and a dev stage differ.
- **Cost.** A tag and a layer per kind to carry plain values, unrelated settings gathered into one
  unit, and the layer needed at plan time, where most of these values are read.
- **Check.** Presumably the trigger is a value by stage that needs an implementation, not a value (a
  client that differs by stage); `git grep -n -E '(ByKind|ByShape|ByMode) =' -- runtime` lists the
  tables it would gather.

### The environment as a service

**Talk chapter.** Shared configuration: an `Env` service built by `Config.all`, extended with
`Struct.assign`.

**Why not.**

1. **A Lambda's layer must be safe to build at plan time.** Alchemy runs each Lambda's init at plan,
   and its config hook binds every `Config` the init reads onto the Lambda. So the shared
   `<App>App.layer` reads no `Config` of a value the stack owns ([decisions.md › Clients from the
   context](../knowledge/decisions.md#clients-from-the-context)). An `Env` service whose `make`
   reads every setting would read `DATABASE_URL` at plan and bind the deployer's value. The repo has
   the evidence: a Lambda's init over `layerProcess`, which reads settings, fails `tsc` with TS2379
   ([alchemy-native-apps.md › The apps' classes](alchemy-native-apps.md#the-apps-classes)).
2. **The two hosts get stack values differently.** A process reads URLs from `.alchemy/app.env`; a
   Lambda gets them through bindings, with no variable at all. One `Env` shape would fit only the
   process.
3. **Services take settings as arguments.** A client of ours takes options or `Config` values its
   caller names ([.claude/rules/effect/layers.md](../../.claude/rules/effect/layers.md),
   `client-takes-settings-from-its-caller`). An `Env` every service yields would make each service
   depend on every setting.

- **Outcome.** A process's settings read once, in one `make`, typed and listed in one place.
- **Cost.** On a Lambda the init runs at plan time, so the service would read `DATABASE_URL` there
  and Alchemy's config hook would bind the deployer's value onto the Lambda; every service would
  depend on every setting, against `client-takes-settings-from-its-caller`.
- **Check.** The trigger is Alchemy no longer binding what a Lambda's init reads, or the app
  dropping Lambda; until then `AppEnvKey` checks the keys on both sides.

### A "host" Abstract Factory

**What it would look like.** A `Host` interface with methods `queue()`, `database()`,
`httpPlatform()`, and a `ProcessHost` and a `LambdaHost`.

![Abstract Factory: one interface, families](patterns-book/figures/25-host-factory-a-generic.svg)

*Figure 25.3 — The pattern in general: an interface makes a family of products, and each concrete
factory makes the whole family.*

![Our provide lists, and a Host interface](patterns-book/figures/25-host-factory-b-ours.svg)

*Figure 25.4 — In our app: the api's Lambda provides four leaves and the worker's one; a `Host`
interface would give the worker methods it has nothing to fill with (magenta).*

```ts
// runtime/apps/worker.app.ts:17-19 (today): the worker's Lambda provides one leaf
const WorkerAppLambda = WorkerApp.layer.pipe(
  Layer.provide(DatabaseClient.layerClientFromAurora(Database)),
)

// with a host Abstract Factory (sketch, rejected)
interface Host {
  readonly queue: () => Layer.Layer<RawQueue>
  readonly database: () => Layer.Layer<PgClient.PgClient>
  readonly httpPlatform: () => Layer.Layer<HttpPlatform>
}
// the worker's LambdaHost has no queue and no HTTP platform to give
```

**Why not.** The families differ: the api's Lambda provides four leaves, the worker's Lambda one
(the database's client). A `Layer.provide([...])` list at each root already *is* the family, typed
by what the app's layer leaves open. An interface would be a second name for it, with methods some
hosts cannot implement.

- **Outcome.** A host would be one value: pick `LambdaHost` or `ProcessHost` (new names) and every
  leaf comes with it, so a new host is one class.
- **Cost.** A `Host` interface whose methods the worker's Lambda cannot fill (it provides only the
  database's client), and a second name for the `Layer.provide([...])` list at each root.
- **Check.** The trigger is three or more hosts that each provide the same leaves; today the api's
  Lambda provides four and the worker's one (`runtime/apps/api.app.ts`,
  `runtime/apps/worker.app.ts`).

### GoF patterns built on inheritance or object graphs

- **Factory Method** and **Template Method**: both hang behaviour on a subclass overriding a method.
  The repo grows by composition, never by subclassing behaviour ([decisions.md › Composition: wrap
  or compose](../knowledge/decisions.md#composition-wrap-or-compose)). Our class factories (Chapter
  14) are not Factory Method.
- **State**: an object per state. Models hold no members; the Run's moves are a transition table
  (Chapter 19).
- **Visitor**: double dispatch over a class hierarchy. We have closed unions and tables or `Match`
  over them, which `tsc` checks for exhaustiveness.
- **Mediator**: an object that coordinates many objects that would otherwise talk to each other. Our
  modules do not talk to each other; a use case orders them explicitly, and a module reacts to
  another only by an event
  ([.claude/rules/design/modules.md](../../.claude/rules/design/modules.md)).
- **Observer**: in-process subscribers. An in-process event dies with the process; ours cross
  processes through SQS, which keeps them. An in-process `PubSub` (the talk's first example) would
  lose a reply's trigger on a crash.

![Mediator: components talk only through a hub](patterns-book/figures/25-mediator-a-generic.svg)

*Figure 25.5 — Mediator in general: components stop calling each other and notify a mediator,
which decides who acts next.*

![A use case orders; a mediator duplicates it](patterns-book/figures/25-mediator-b-ours.svg)

*Figure 25.6 — In our app: `AskChatUseCase.ask` orders the modules in one place and a module
reacts to another only by an event; a `ChatMediator` (magenta) would order flows a second
time.*

![Observer: in-process notification](patterns-book/figures/25-observer-a-generic.svg)

*Figure 25.7 — Observer in general: a subject notifies its observers in the same process, in
memory.*

![SQS keeps the event; an in-process PubSub loses it](patterns-book/figures/25-observer-b-ours.svg)

*Figure 25.8 — In our app: `UserMessageCreated` crosses processes through SQS, which keeps it if
the api dies; an in-process `PubSub` (magenta) would lose the reply's trigger with the
process.*

**Template Method.**

- **Outcome.** A base handler whose steps subclasses fill in, so a new handler writes only its
  steps.
- **Cost.** Subclassing behaviour, which "Composition: wrap or compose" rules out; the shared part
  already composes: `UserMessageCreatedHandler` and `MessageRetriedHandler` both call
  `replyToMessage` in `application/chat/queue-handlers/chat.handler.ts`.
- **Check.** Presumably never; a sign would be several handlers repeating a tail that a shared
  function cannot hold.

**Visitor.**

- **Outcome.** An operation over every message or model kind added without touching their classes.
- **Cost.** An `accept` member on each class, against "models hold no member"; a closed union with
  `Match` or a `satisfies Record<…>` table already gives the same exhaustiveness.
- **Check.** None expected; a sign would be an operation over kinds that a table or `Match` cannot
  express.

**Mediator.**

- **Outcome.** One object deciding which module acts next, so modules never call each other.
- **Cost.** A second place that orders flows beside the use cases (`AskChatUseCase`), each flow's
  order split between them.
- **Check.** None expected while modules call no module
  ([.claude/rules/design/modules.md](../../.claude/rules/design/modules.md)) and a use case orders
  them.

**Observer.**

- **Outcome.** In-process listeners (an in-memory `PubSub`) with no queue, no Lambda and no SQS
  request per event.
- **Cost.** An event dies with its process: an api that crashed after the commit would lose the
  reply's trigger, which SQS keeps today.
- **Check.** Only for a reaction whose loss costs nothing (a cache refresh, say); none exists today.

### Unit of Work

Each write is sent when it runs, and a service pipes `transaction.run` on the writes that commit
together (Chapter 21). Tracking changed objects would hide which writes commit together, which the
repo wants visible in the flow.

### Saga

**Pattern.** A [Saga](https://microservices.io/patterns/data/saga.html) keeps data consistent across
services without a distributed transaction, as a sequence of local transactions with compensating
actions.

![A saga: local steps and their compensations](patterns-book/figures/25-saga-a-generic.svg)

*Figure 25.9 — The pattern in general: each service commits its own step; when a later step
fails, compensations undo the earlier ones in reverse.*

**Why not.** One database holds every record, so a cross-module flow is one local transaction in a
use case ([decisions.md › Use cases above the
modules](../knowledge/decisions.md#use-cases-above-the-modules)). The Run's flow has one external
side effect (the model's call), which needs no undo: a failed Run keeps its text and the user
retries. **Revisit** when a flow calls an external system whose effect must be undone on failure (a
payment, an email that must not repeat).

![One transaction, and a model call with no undo](patterns-book/figures/25-saga-b-ours.svg)

*Figure 25.10 — In our app: `AskChatUseCase` commits across modules in one transaction, and the
one external effect, the model call, needs no undo; the magenta panel is the trigger that
would reopen the decision.*

- **Outcome.** A flow over an external system (a payment, an email) could undo its earlier steps
  when a later one fails, each step a local commit.
- **Cost.** A compensation per step, the flow's state (presumably on the Run or in a new table) and
  its recovery after a crash; for the model's call there is nothing to undo.
- **Check.** The trigger is a flow with an external effect that must be undone on failure; until
  then a message and its Run commit in one transaction in `AskChatService`.

### Content-Based Router

One type per channel leaves nothing to route on. The repo had a tag-based form (one queue per
module, handlers keyed by `_tag`) and rejected it (Chapter 10).

![A router forwarding messages by content](patterns-book/figures/25-content-router-a-generic.svg)

*Figure 25.11 — The pattern in general: one channel carries several kinds of message, and a router
reads each one to forward it to the channel of its kind.*

![One type per queue; the rejected _tag queue](patterns-book/figures/25-content-router-b-ours.svg)

*Figure 25.12 — In our app: each queue carries one type, so there is nothing to route; the
rejected form, one `chat-events` queue switched on `_tag`, shared one visibility, throughput
and dead-letter queue (magenta).*

- **Outcome.** Several message kinds on one queue (a `chat-events` queue per module, the rejected
  form), so a new kind adds no queue, dead-letter queue or Lambda; it also covers the half of
  Message Dispatcher (Chapter 12) we do not apply, dispatch by content.
- **Cost.** One visibility, retry count and dead-letter queue for every kind (a 15-minute reply and
  a 2-minute title tuned as one), a router reading `_tag`, and `MessageQueue.of`'s `sharedQueue`
  check given up.
- **Check.** Presumably the trigger is the per-message cost (a queue, a dead-letter queue and a
  Lambda each, three of each for the chat today) growing past what a stage should carry; count
  `AppQueueMessages` as modules join it.

### The talk's other chapters

| Talk chapter | Why not here | The example and the sketch |
|---|---|---|
| Capabilities in metadata ([8:20](https://youtu.be/_tSGby_q890?t=500)) | No optional capability to discover: every service an app needs is required, and `tsc` checks it | Chapter 14 |
| Branching conversations ([11:43](https://youtu.be/_tSGby_q890?t=703)) | A chat's history lives in Postgres and is passed as a value; nothing forks it in memory | Chapter 15 |
| Iframe RPC servers ([43:30](https://youtu.be/_tSGby_q890?t=2610)) | No secret lives in the browser; the web holds no keys and calls the api on its own origin | Chapter 15 |
| Dynamic meta-schemas ([40:58](https://youtu.be/_tSGby_q890?t=2458)) | Every schema is known at compile time; the title's is fixed | Chapter 16 |
| Decision models ([37:50](https://youtu.be/_tSGby_q890?t=2270)) | No typed judgement is asked of a model today; it comes with a model comparison or a traits check (could) | Chapter 18 |
| A memoMap shared across runtimes (talk's PATTERNS.md, 7) | One runtime per process; a Lambda builds its layer once per environment already | — |

**A memoMap shared across runtimes.**

- **Outcome.** Two runtimes in one process would share the layers they build (one database pool, one
  Anthropic client) instead of building each twice.
- **Cost.** A shared memo map passed to each runtime and a scope that outlives them; with one
  runtime per process it changes nothing.
- **Check.** The trigger is a second runtime in one process; `git grep -n ManagedRuntime -- apps
  runtime application kernel packages` finds none today.

### Remember

- Registering layers loses `tsc`'s check that every message has a handler, and the stack needs the
  list at plan time.
- Tables beat a layer per stage kind for plain values read at plan time.
- An `Env` service would read stack-owned settings at plan time and bind the deployer's values.
- Inheritance-based GoF patterns do not fit a repo that grows by composition and keeps models
  without members.

### Questions

1. **Publish-Subscribe before or with the second listener?** The book recommends *with*. Do you know
   of a second listener of `UserMessageCreated` coming soon (usage, analytics, notifications)?
2. **Outbox, or a sweep?** If a stuck Run is ever logged, the outbox fixes the cause and rewrites
   "Jobs as queue messages"; a sweep of active Runs patches the effect. Which cost would you rather
   carry?
3. **Should a reader of the dead-letter queues come first?** It is neither in the should list nor in
   a catalog chapter, but it is the cheapest fix for a recorded cost (a chat busy until repaired by
   hand).


---

# Part VII. Other styles and practices, if we applied them

This part gives a full treatment to every architecture style, pattern and practice the book had
dismissed in one line or left out: the distributed styles (microservices, service-based,
space-based, orchestration-driven), the edge (API gateway, backends for frontends, service mesh,
strangler fig), the other monoliths (microkernel, pipeline), data and long flows (event sourcing,
CQRS, sagas, process managers, split databases, data mesh), work across contexts and teams (the
context map, EventStorming, sharing), the quality attributes one by one, documentation views (C4,
4+1, arc42) and validation (evaluation, risk storming, economic analysis, flow metrics, governance).
Each section answers one question: *if this app switched to it, what would change, what would it
buy, and what would it cost?*

![Part VII's styles and practices by label](patterns-book/figures/p7-overview.svg)

*Part VII at a glance — The styles and practices of Chapters 26 to 33, each marked applied,
partly, could or don't.*

Each topic has the form of Part II:

1. **From the source**: the guide's own passage where it has one, else the pattern's canonical
   source; copied as it is, short, attributed and linked.
2. **If we applied it**: what we would split, add or change, in our names (the `chat` module, the
   Run, `UserMessageCreated`, `api`, `worker`, `web`, the queues, Postgres); how one chat message
   would flow then; a before → after sketch on our code.
3. **Outcome** (what gets better, concretely), **Cost** (files, decisions in `decisions.md` it would
   rewrite, operations, risk), **Check** (how we would know the outcome was reached), and a
   **label** by the rule of Chapter 22: should, could or don't, with the trigger or the reason.

Sketches are not compiled. Names they invent are marked as new.

## Chapter 26. Distributed styles

This chapter takes the four distributed styles the guide describes and runs our chat through each:
what the services would be, where the database would split, and why our app stays a modular monolith
for now.

### Microservices

**From the guide.**

> Microservices-based architecture decomposes a system into independently deployable services that
> each own a coherent capability and its data. The payoff is team autonomy and selective scale; the
> price is distributed complexity across networking, data, and operations.

*From the guide:* [Microservices-Based › Definition](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/#definition)

> In an e-commerce system, *Catalog* owns product data and pricing; *Ordering* owns carts and
> orders; *Billing* authorizes and settles payments. Checkout calls *Ordering*, which performs local
> validation and publishes `OrderPlaced`. *Billing* consumes `OrderPlaced`, authorizes payment, and
> emits `PaymentAuthorized`; *Ordering* reacts to finalize the order. *Catalog* provides coarse read
> models to reduce hot-path cross-calls. Each service deploys and scales independently, sharing no
> write models.

*From the guide:* [Microservices-Based › Example](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/#example)

![Microservices, each deployed over its own database](patterns-book/figures/26-microservices-a-generic.svg)

*Figure 26.1 — Microservices in the guide's example: each service owns its data and deploys
alone; `OrderPlaced` and `PaymentAuthorized` travel on a bus between Ordering and Billing.*

**If we applied it.** Each module becomes a service with its own database and deploy: a `chat`
service (chats, messages, Runs, the reply and the title), an `identity` service (users and their
secrets), and the `web`. `kernel/data` splits into one schema per service; the foreign key from
`chats.userId` to `users` is cut (`runs` reach `users` only through `chats`, by
`runs_chat_id_user_id_fk`), and `chat` keeps a copy of the user ids it needs, fed by a
`UserCreated` event (new). The use case `AskChatUseCase`, which today reads the chat and asks in one
process, stays inside `chat`, as it touches only chat's records; a flow that wrote both `chat` and
`identity` would become a saga (below). A chat message then flows: browser → gateway → `chat`
service (stores message and Run in chat's database, outbox row) → relay → `user-message-created` →
`chat`'s worker. The identity check moves from an in-process middleware to a token the gateway or
each service verifies.

![Our app split into chat and identity services](patterns-book/figures/26-microservices-b-ours.svg)

*Figure 26.2 — Our app as microservices: a gateway token check, an outbox and relay in `chat`, a
copy of user ids fed by `UserCreated`, and the cut foreign key are what the split adds
(magenta).*

Before, one data layer every module reads:

```ts
// kernel/data/database.client.ts:33-37
export class DatabaseClient extends Context.Service<
  DatabaseClient,
  PgDrizzle.EffectPgDatabase<typeof relations>
>()('@app-template/kernel/data/DatabaseClient', { make: DbClient.create(relations) }) {
  static readonly layer = Layer.effect(this, this.make)
```
([database.client.ts#L33-L37](../../kernel/data/database.client.ts#L33-L37))

After (sketch): one client per service, over its own database.

```ts
// services/chat/data/chat-database.client.ts (new, sketch)
export class ChatDatabaseClient extends Context.Service<
  ChatDatabaseClient,
  PgDrizzle.EffectPgDatabase<typeof chatRelations> // chats, messages, runs, user_ids (a copy)
>()('@app-template/services/chat/data/ChatDatabaseClient', { make: DbClient.create(chatRelations) }) {}
```

- **Outcome.** `chat` and `identity` deploy, scale and fail apart; a bad identity release cannot
  break replies.
- **Cost.** A database per service, a gateway, an outbox and relay, a copy of users in `chat`, token
  verification; every decision that departs from the guide is rewritten (The data at the centre,
  Records open, rules called, Use cases above the modules, One kernel). The guide's own integrator:
  a use case needing "strong all-or-nothing behavior" ([What is a
  Service?](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-a-service/))
  argues to keep work together.
- **Check.** Deploys per service per week; incidents whose blast radius crosses services; p95 of the
  ask endpoint before and after (the extra hop and token check).
- **Label: don't.** One team, three small modules and a shared transaction per use case: the guide's
  own signal to "consider consolidation toward a modular monolith" describes us. Revisit when two
  teams need to release `chat` and `identity` on separate schedules.

### Service-based architecture

**From the guide.**

> Service-based architecture organizes a system around a small number of coarse-grained services
> aligned to business capabilities. Each service exposes a clear contract and can be developed and
> deployed independently, while operations remain simpler than those of large microservices fleets.
> It’s a pragmatic step when a monolith has grown seams and a complete microservices platform would
> be overkill.

*From the guide:* [Service-Based › Definition](https://software-architecture-guild.com/guide/architecture/styles/service-based/#definition)

> * **Shared database (pragmatic):** services share a schema or database instance with negotiated
>   ownership of tables or views. Pros: simpler reporting and multi-entity queries; easier initial
>   migration from a monolith. Cons: weaker autonomy, coordination during schema changes, and a
>   higher blast radius.

*From the guide:* [Service-Based › Data & Transactions](https://software-architecture-guild.com/guide/architecture/styles/service-based/#data--transactions)

![Coarse services over one shared database](patterns-book/figures/26-service-based-a-generic.svg)

*Figure 26.3 — Service-based architecture: a few coarse services by capability, each deployed
alone, over one shared database with negotiated table ownership.*

**If we applied it.** We are already close. `api`, `worker` and `web` are coarse services, each its
own deployable (Lambdas or processes), over one shared database: the guide's "shared database
(pragmatic)" option. What the style would add is to cut the services by capability rather than by
role: a `chat-service` (its api routes and its worker) and an `identity-service`, each with its own
deploy, still on one Postgres.

![Our services by role, and by capability](patterns-book/figures/26-service-based-b-ours.svg)

*Figure 26.4 — Our three services are cut by role today; by capability, `chat` and `identity`
would deploy apart, still over one Postgres, the Router splitting their paths (magenta).*

Before, the stack declares the apps by role:

```ts
// runtime/app.stack.ts:154-159
const appsByShape = {
  dev: AppsDev,
  local: AppsLocal,
  stack: AppsLambda,
  deploy: AppsLambda,
} as const satisfies Record<AppShape, unknown>
```
([app.stack.ts#L154-L159](../../runtime/app.stack.ts#L154-L159))

After (sketch): the Lambdas by capability.

```ts
// runtime/app.stack.ts (sketch): a function per capability, one shared database
const ChatFunction = Lambda.Function('chat', /* chat's routes over ChatApp.layer */)
const IdentityFunction = Lambda.Function('identity', /* identity's routes */)
// the Router sends /api/chats/* to chat and /api/identity/* to identity
```

- **Outcome.** A change to identity deploys only identity's Lambda.
- **Cost.** A second api Lambda and its cold starts, the Router's routes split by path, the identity
  middleware shared by both (a package), `ApiApp` split in two; decisions rewritten: One class per
  client, every host's layer; Independent apps.
- **Check.** Deploy time and bundle size per function; the share of changes that touch both.
- **Label: partly (by role); by capability could.** Today one api Lambda is cheaper. Trigger:
  identity grows (OAuth) and its releases start to block chat's.

### Space-based architecture

**From the guide.**

> During a flash sale, requests are routed to any node. The node’s processing unit validates the
> cart and reserves inventory **in the grid partition that owns those SKUs**. The reservation is
> replicated to a backup partition; the user session also lives in the grid. A persistence agent
> later writes the confirmed order to the database. If a node fails, partitions fail over to
> replicas and requests are re-routed—no central database round-trips on the critical path.

*From the guide:* [Space-Based › Example](https://software-architecture-guild.com/guide/architecture/styles/space-based/#example)

![Hot state in an in-memory grid, persisted later](patterns-book/figures/26-space-based-a-generic.svg)

*Figure 26.5 — Space-based architecture: processing units work on grid partitions with replicas;
a persistence agent writes to the database later.*

**If we applied it.** The hot state (chats, their newest Run) would live in an in-memory grid
partitioned by `chatId`; the api would check "chat busy" and store the message and Run in the grid,
and a persistence agent would write them to Postgres later. The reply would read its context from
the grid too.

![Our ask over a grid partitioned by chatId](patterns-book/figures/26-space-based-b-ours.svg)

*Figure 26.6 — Our ask space-based: the grid by `chatId`, a persistence agent, and eventually
consistent history are what it would add (magenta).*

- **Outcome.** Asks would not touch Postgres on the hot path; bursts would be absorbed by adding
  grid nodes.
- **Cost.** A grid product (none in our stack or in floci), eventual consistency for every read of
  history, a second copy of the data; the Run's guarded writes (Chapter 13) would move into the
  grid. Every data decision in `decisions.md` is rewritten.
- **Check.** p99 of an ask at peak; Postgres write rate.
- **Label: don't.** Our bottleneck is the language model's minutes, not the database's milliseconds;
  there is no flash-sale load.

### Orchestration-driven architecture

**From the guide.**

> Consider order fulfillment. The orchestrator validates the order, then calls *Inventory* to
> reserve stock, *Billing* to authorize payment, and *Shipping* to schedule delivery. If *Billing*
> declines, the orchestrator triggers a compensation in *Inventory* to release the reservation and
> marks the workflow as failed with a reason code. All steps are visible in the workflow state;
> retries and backoff are policy, not ad-hoc code in each service.

*From the guide:* [Orchestration-Driven › Example](https://software-architecture-guild.com/guide/architecture/styles/orchestration-driven/#example)

![An orchestrator calling services, with compensation](patterns-book/figures/26-orchestration-driven-a-generic.svg)

*Figure 26.7 — Orchestration-driven: the orchestrator calls each service in order, compensates in
Inventory when Billing declines, and keeps every step in its workflow state.*

**If we applied it.** A workflow engine (AWS Step Functions, for example) would run the reply as a
definition: start the Run, call the model, cut the context if over the limit, write the reply, and
on failure fail the Run. `ReplyChatService.reply` today is that sequence in code:

```ts
// application/chat/services/reply-chat.service.ts:114-126
    const reply = Effect.fn('ReplyChatService.reply')(
      function* (where: ReplyChatWhere) {
        const started = yield* start(where)

        yield* answer(started).pipe(
          Effect.flatMap((answered) => complete(started, answered)),
          Effect.onError((cause) => failUnanswered(started, cause)),
        )
      },
      // A Run's chat is there while the Run is, so a chat not found is a defect.
      Effect.catchReason('ChatError', 'ChatNotFoundError', (reason) => Effect.die(reason)),
      Effect.uninterruptible,
    )
```
([reply-chat.service.ts#L114-L126](../../application/chat/services/reply-chat.service.ts#L114-L126))

After (sketch): the steps as a definition the engine runs, each a Lambda.

```ts
// runtime (sketch): the reply as a state machine
const ReplyWorkflow = StepFunctions.StateMachine('reply', {
  steps: ['startRun', 'answer', 'cutContextIfOver', 'complete'], // each a Lambda over the services
  onError: 'failRun',
})
```

![The reply as one function, and as a state machine](patterns-book/figures/26-orchestration-driven-b-ours.svg)

*Figure 26.8 — `ReplyChatService.reply` is one uninterruptible function today; in a workflow
engine each step would be a Lambda, with JSON between steps and `failRun` on error (magenta).*

- **Outcome.** Each reply's progress is visible in the engine's console; retries and timeouts are
  configuration.
- **Cost.** A new service and its definitions, state passed between steps as JSON, the
  uninterruptible start and the transaction of `complete` re-built across Lambdas; the decisions on
  a Run's job and its interrupt rewritten. Step Functions' support in Alchemy and floci is
  unverified.
- **Check.** Time to diagnose a stuck reply, from the logs today versus the engine's history.
- **Label: don't.** Five steps in one function, one transaction: the guide's "explicit error
  handling for complex business processes" is not our case. Revisit with a flow of many steps across
  systems (payment, then provisioning).

### Remember

- Microservices: don't; one team and shared transactions are the guide's own signal against it.
- Service-based: we are close (role-based services over one database); by capability: could.
- Space-based and orchestration-driven: don't; our load is model latency, our flows are short.

## Chapter 27. The edge and the migration

This chapter covers what sits between the browser and our services (an API gateway, a backend per
frontend, a service mesh) and the strangler fig, the way a system moves from one style to another.

### API gateway

**From the source.** The guide names a gateway in passing; the canonical pattern is Chris
Richardson's:

> Implement an API gateway that is the single entry point for all clients. The API gateway handles
> requests in one of two ways. Some requests are simply proxied/routed to the appropriate service.
> It handles other requests by fanning out to multiple services.

*From the source:* [Pattern: API Gateway / Backends for Frontends](https://microservices.io/patterns/apigateway.html)

![One entry point that routes and fans out](patterns-book/figures/27-api-gateway-a-generic.svg)

*Figure 27.1 — An API gateway: the single entry point routes some requests and fans others out to
several services, combining the answers.*

**Partly applied.** On a deploy, a CloudFront Router is the single origin the browser reaches; it
routes `/api/*` to the api's Function URL and every other path to the web:

```ts
// runtime/apps/web.app.ts:54-59
  const router = yield* AWS.Website.Router('router', {
    routes: {
      [apiRoute.pattern]: { url: apiUrl, rewrite: apiRoute.rewrite, origin: apiOrigin },
    },
    domain: Option.getOrNull(Option.map(domain, (name) => AlchemyStage.buildHostName(stage, name))),
  })
```
([web.app.ts#L54-L59](../../runtime/apps/web.app.ts#L54-L59))

It routes only; it does not fan out, verify identity or rate-limit. **If we applied the full
pattern**, the gateway would verify the identity cookie and rate-limit asks per user before the api
runs, so a flood of asks would cost no Lambda invocations.

![Our Router routes; a full gateway would also check](patterns-book/figures/27-api-gateway-b-ours.svg)

*Figure 27.2 — Our CloudFront Router only routes; as a full gateway it would verify the identity
cookie and rate-limit asks, rejecting at the edge with no Lambda invoked (magenta).*

- **Outcome.** Abuse is stopped at the edge; the api stays thin.
- **Cost.** A gateway product (API Gateway or CloudFront functions) with its own config, identity
  checks in two places, a second hop; the decision "HTTP outside the modules" grows an edge rule.
- **Check.** Lambda invocations per rejected request; p95 added by the hop.
- **Label: could.** Trigger: abuse or a second backend behind one origin.

### Backends for frontends

**From the source.**

> Create a separate backend service for each frontend interface, instead of using a single
> general-purpose backend for all of them. This approach lets you tailor each backend to the needs
> of its frontend and avoids the bottleneck of a shared backend that serves multiple interfaces.

*From the source:* [Backends for Frontends pattern (Azure Architecture Center)](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends)

![A backend per kind of client](patterns-book/figures/27-backends-for-frontends-a-generic.svg)

*Figure 27.3 — Backends for frontends: each client gets a backend shaped for its screens, in
front of the shared services.*

**If we applied it.** We have one frontend, the web, and it has no chat screen yet (`apps/web/features/`
holds only `health`, and `apps/web/server/web-pages.ts` calls no api). A BFF would be the web's
server serving that screen, shaped for it, while a mobile app (new) would get its own BFF. Without
one, the screen would call the api's generic contract through its generated client ([api.client.ts#L17-L20](../../apps/web/shared/api.client.ts#L17-L20)).
After (sketch): a web-only endpoint that returns a page's data in one call.

```ts
// apps/web/server (sketch): the chat page's data in one call, shaped for the screen
const ChatPageData = Effect.fn('WebPages.chatPage')(function* (chatId: ChatId) {
  const api = yield* ApiClient
  const [chat, messages] = yield* Effect.all([api.chats.get({ params: { chatId } }), api.chats.messages({ params: { chatId } })])
  return { title: chat.title, messages }
})
```

![The chat page through a web BFF](patterns-book/figures/27-backends-for-frontends-b-ours.svg)

*Figure 27.4 — Without a BFF a chat page would make a call per resource through `ApiClient`; a web
BFF would return the page's data in one call, and a mobile app would get its own (magenta, dashed).*

- **Outcome.** A screen loads in one round trip; a second client changes its own BFF, not the api.
- **Cost.** A second contract to keep; logic drifting into the BFF; the API contract decision (The
  API contract in the api) gains a layer.
- **Check.** Round trips per page load; changes to the api caused by one client.
- **Label: could.** Trigger: a second client (mobile) with different needs.

### Service mesh and sidecars

**From the guide.**

> Sidecars and meshes target operational reuse, not domain reuse.
>
> * A **sidecar** is a companion process that sits next to your service and handles things like:
>   * TLS, authentication, retries, timeouts.
>   * Logging, metrics, tracing.
>   * Service discovery, traffic shaping.
> * A **service mesh** wires all sidecars together into a control plane that can:
>   * Apply policies centrally.
>   * Route and observe traffic consistently.
>   * Roll out operational changes without touching the domain code.
>
> You’re not sharing domain classes in the sidecar; you’re sharing infrastructure capabilities.

*From the guide:* [Sharing › Sidecars and Service Mesh](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/#sidecars-and-service-mesh)

![Services with sidecars and a control plane](patterns-book/figures/27-service-mesh-a-generic.svg)

*Figure 27.5 — A service mesh: sidecars carry TLS, retries and telemetry for each service, and a
control plane sets their policy; ours has no service-to-service traffic to put through one.*

**If we applied it.** There is no service-to-service traffic: the api and the worker talk through
SQS and Postgres, both managed by AWS. A mesh would need containers (ECS or EKS) in place of our
Lambdas; retries, timeouts and tracing would move from Effect (`LlmCall.ask`, spans by `Effect.fn`)
to the sidecar.

- **Outcome.** Operational policy changes without code changes.
- **Cost.** A container platform, a control plane, and the loss of Lambda's scale-to-zero; the
  hosting decisions rewritten (One class per client, every host's layer; Jobs as queue messages,
  which puts a worker Lambda on each queue).
- **Check.** Not applicable until services call each other.
- **Label: don't.** No east-west traffic to manage.

### Strangler fig

**From the source.**

> the term “Strangler Fig” is now often used to describe a gradual approach to legacy modernization.

*From the source:* [Strangler Fig (Martin Fowler)](https://martinfowler.com/bliki/StranglerFigApplication.html)

![A router moving routes to a new system](patterns-book/figures/27-strangler-fig-a-generic.svg)

*Figure 27.6 — Strangler fig: the router stays in front while the new system takes one route at a
time, until the legacy system is removed.*

**If we applied it.** It is how we would make any of this chapter's or the previous chapter's moves:
the Router in front stays; a new service takes over one route at a time (`/api/identity/*` first),
and the old api serves the rest until nothing is left. The repo already has a seam of that kind: one
app runs on two hosts side by side, a process or a Lambda by `MODE=dev|local|stack` ([decisions.md ›
A tree's stage runs the apps by
mode](../knowledge/decisions.md#a-trees-stage-runs-the-apps-by-mode)).

```ts
// runtime/apps/web.app.ts (sketch): one more route, the new service taking identity first
routes: {
  '/api/identity/*': { url: identityUrl, rewrite: apiRoute.rewrite },
  [apiRoute.pattern]: { url: apiUrl, rewrite: apiRoute.rewrite, origin: apiOrigin },
},
```

![Our Router moving identity first](patterns-book/figures/27-strangler-fig-b-ours.svg)

*Figure 27.7 — Our split as a strangler fig: the CloudFront Router stays, `/api/identity/*` moves
to a new service first, and the old api shrinks until it is removed (magenta: the new side).*

- **Outcome.** A style change ships in small, reversible steps.
- **Cost.** Two implementations of a route's area while the move lasts; the Router's routes to keep
  in step.
- **Check.** Share of routes served by the new side; rollbacks needed.
- **Label: could**, as the method for any split this part describes; never needed by itself.

### Remember

- The CloudFront Router is a thin gateway: it routes, nothing more (full gateway: could).
- A backend per frontend waits for a second client (could).
- No service mesh without service-to-service traffic (don't).
- The strangler fig is how any split would ship (could, with the split).

## Chapter 28. The other monoliths

This chapter covers the guide's two monolith styles the book had not treated: a core with plugins,
and a pipeline of stages.

### Microkernel (plugins)

**From the guide.**

> Consider an insurance platform. The core provides intake, authentication, lifecycle, and extension
> points for Rating and Compliance. A US-Rating plugin implements state-specific rules and registers
> capabilities; an EU-Compliance plugin enforces GDPR checks. The Claims plugin consumes
> “PolicyRated” events, but it never accesses the US-Rating internals or its tables. If a regulator
> changes a rule, only the US-Rating plugin is updated and hot-reloaded; the core and other plugins
> remain untouched.

*From the guide:* [Microkernel Monolith › Example](https://software-architecture-guild.com/guide/architecture/styles/microkernel-monolith/#example)

![A core with two extension points and plugins](patterns-book/figures/28-microkernel-a-generic.svg)

*Figure 28.1 — Microkernel, generic: plugins fill the core's extension points; Claims reads
`PolicyRated` events, never US-Rating's tables.*

**If we applied it.** The chat would be the core: messages, Runs, the reply's flow. Plugins would
add or vary behaviour through extension points: the assistant (Anthropic, another provider), the
title, a moderation step, each registered with the core. Chapter 14's "The Layer is the plugin" is
the Effect form of this: a `LanguageModel` layer handed to the assistant. Before, the worker names
one provider ([worker.layer.ts#L30-L33](../../apps/worker/worker.layer.ts#L30-L33)); after (sketch):

```ts
// apps/worker (sketch): the core's extension points filled by plugins
WorkerApp.layer.pipe(Layer.provide([AnthropicAssistantPlugin, TitlePlugin, ModerationPlugin]))
```

![The chat module as a core with plugin layers](patterns-book/figures/28-microkernel-b-ours.svg)

*Figure 28.2 — In our app: today the worker names one provider; as a microkernel the chat module
offers extension points that new plugin layers fill, checked only at run time.*

- **Outcome.** A provider or a step added without touching the core.
- **Cost.** Extension points to design and version; the registry question of Chapter 25 (registering
  layers: `tsc` loses exhaustiveness).
- **Check.** Files touched in `application/chat` when a provider is added (today: the assistant).
- **Label: could**, through the Layer-is-the-plugin step of Chapter 14; a full microkernel: don't,
  as nothing varies per customer.

### Pipeline (pipes and filters)

**From the guide.**

> Consider an image-processing pipeline: *ingest* receives uploads, *preprocess* resizes/normalizes,
> *classify* applies a model, and *postprocess* formats results. Each stage exposes a handler (for
> example, `handle(Image|Tensor|Result)`) and produces a typed output for the next. Under load,
> duplicate the *classify* workers and shard by image key. If *preprocess* lags, back-pressure slows
> *ingest* rather than dropping images. Errors at *classify* move items to a retry lane with a cap
> and jitter; repeated failures are directed to a dead-letter stage for inspection.

*From the guide:* [Pipeline Monolith › Example](https://software-architecture-guild.com/guide/architecture/styles/pipeline-monolith/#example)

![Four stages with retry and dead-letter lanes](patterns-book/figures/28-pipeline-a-generic.svg)

*Figure 28.3 — Pipeline, generic: typed outputs pass stage to stage; classify scales alone, back-
pressure slows ingest, failures go to a capped retry lane, then a dead-letter stage.*

**If we applied it.** The reply is already a short pipeline inside one function: start the Run →
read the context → ask the model → cut the context if over the limit → write the reply. As a
pipeline style, each stage would be a queue and a handler: `run-started` → `context-read` →
`model-answered` → `reply-written`, each with its own dead-letter queue.

```ts
// application/chat (sketch): one message per stage, each handled alone
export class ModelAnswered extends QueueMessage<ModelAnswered>()('ModelAnswered', ids, {
  name: 'model-answered', ...replyDelivery,
}) {}
```

![The reply as one function vs a queue per stage](patterns-book/figures/28-pipeline-b-ours.svg)

*Figure 28.4 — In our app: the reply's five steps run in one function over ids; as a pipeline
each stage gets a queue and a dead-letter queue, and the transaction splits.*

- **Outcome.** A slow stage scales alone; a failed stage retries alone.
- **Cost.** The reply's one transaction and its uninterruptible start split across stages; the
  answer's text carried between stages (today only ids travel); more queues and Lambdas.
- **Check.** Retries per stage; end-to-end latency of a reply.
- **Label: don't.** The stages are seconds apart and share one transaction.

### Remember

- Microkernel: the language model as a plugin layer is the useful slice (could).
- Pipeline: the reply is one short in-process pipeline; stages as queues would split its transaction
  (don't).

## Chapter 29. Data, history and long flows

This chapter covers the data patterns the book had named only: event sourcing, CQRS, sagas, the
process manager, splitting the database, and analytical data.

### Event sourcing

**From the guide.**

> Event sourcing persists every state change as a stream of domain events, and treats that event
> stream as the source of truth. The aggregate’s current state is just a projection of its event
> history.
>
> Typical flow:
>
> 1. Load all events for the aggregate’s stream (or from the latest snapshot).
> 2. Apply them to rebuild the current state in memory.
> 3. Execute a command, which emits new domain events.
> 4. Append those events to the stream with optimistic concurrency checks.

*From the guide:* [Domain Model Building Blocks › Event Sourcing: modeling the dimension of time](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/#event-sourcing-modeling-the-dimension-of-time)

![Load, fold, command, append with a version](patterns-book/figures/29-event-sourcing-a-generic.svg)

*Figure 29.1 — Event sourcing, generic: the stream is loaded and folded into state, a command
emits an event, and the append succeeds only if the stream is still at the version read.*

**If we applied it.** A Run would be stored as its events (`RunQueued`, `RunStarted`,
`RunCompleted`, `RunFailed`), not as a row whose `status` is updated. Before, the row:

```ts
// kernel/data/chat/run.table.ts:44-59
export const runs = snakeCase.table(
  'runs',
  {
    id: DbColumn.id(),
    chatId: uuid().notNull(),
    /** The owner of the Run's chat, held by `runs_chat_id_user_id_fk`. */
    userId: uuid().notNull(),
    userMessageId: uuid().notNull(),
    status: runStatus().notNull(),
    failure: jsonb().$type<RunFailure>(),
    /** The assistant's message the Run wrote, once it is done. */
    assistantMessageId: uuid().references(() => messages.id, { onDelete: 'cascade' }),
    usage: jsonb().$type<RunUsage>(),
    createdAt: DbColumn.createdAt(),
    updatedAt: DbColumn.updatedAt(),
  },
```
([run.table.ts#L44-L59](../../kernel/data/chat/run.table.ts#L44-L59))

After (sketch): an append-only stream, the Run rebuilt from it.

```ts
// kernel/data/chat/run-event.table.ts (new, sketch)
export const runEvents = snakeCase.table('run_events', {
  runId: uuid().notNull(),
  version: integer().notNull(), // unique (runId, version): the optimistic check
  type: text().notNull(),       // RunQueued | RunStarted | RunCompleted | RunFailed
  payload: jsonb().notNull(),
  createdAt: DbColumn.createdAt(),
})
// RunMove.start(run) returns RunStarted; the service appends it with version = last + 1
```

A chat message would flow as now, but each `runs.update(…)` becomes an append, and "the chat's
newest Run" becomes a projection kept up to date by those appends.

![A runs row vs a Run as its event stream](patterns-book/figures/29-event-sourcing-b-ours.svg)

*Figure 29.2 — In our app: a `runs` row overwritten by each move becomes a `run_events` stream;
the version check replaces the guard in the write, and every read needs a projection.*

- **Outcome.** Every Run's history is kept: when it started, how often it failed, how long each step
  took, for debugging and cost reports.
- **Cost.** An event store table, projections for every read (`ChatRepository` nests the newest Run
  today), event schema versioning; decisions rewritten: State from the newest Run, Guards in the
  write, no lock (the guard becomes the version check).
- **Check.** A support question ("why did this reply fail twice?") answered from the stream alone.
- **Label: don't.** The guide's own advice: "Reach for event sourcing in core domains where history,
  insight, or regulatory traceability justify the complexity". A Run's history is in the logs and
  its final `failure` text.

### CQRS

**From the guide.**

> * **A command model** — single source of truth, handles writes, enforces invariants.
> * **One or more read models** — projections optimized for queries and reporting.

*From the guide:* [Bounded Contexts › Keeping the model clean with CQRS](https://software-architecture-guild.com/guide/architecture/domains/bounded-contexts/#keeping-the-model-clean-with-cqrs)

![A command model feeding read models](patterns-book/figures/29-cqrs-a-generic.svg)

*Figure 29.3 — CQRS, generic: commands go to one command model that enforces invariants;
projections feed read models made for queries.*

**If we applied it.** The list `GET /chats` serves (each chat with its title and newest Run) would
become a read model: a `chat_summaries` table (new) updated when a message, Run or title is written,
and `ChatService.list` would read it rather than nesting the newest Run on each read.

```ts
// application/chat/services/chat.service.ts:53-56
    const list = Effect.fn('ChatService.list')(
      (userId: UserId) => chats.selectMany(Where.encode({ userId })),
      Effect.flatMap((rows) => RowCodec.decodeMany(Chat)(rows)),
    )
```
([chat.service.ts#L53-L56](../../application/chat/services/chat.service.ts#L53-L56))

```ts
// application/chat (sketch): the list from a projection, written beside each change
const list = Effect.fn('ChatSummaryService.list')(
  (userId: UserId) => summaries.selectMany(Where.encode({ userId })),
)
```

![One nested read vs a chat_summaries read model](patterns-book/figures/29-cqrs-b-ours.svg)

*Figure 29.4 — In our app: today `GET /chats` is one nested read; with a read model every write
also writes `chat_summaries`, a second shape per record.*

- **Outcome.** The list reads one table, whatever the number of Runs.
- **Cost.** A second table and its writes in every transaction that changes a chat; a second shape
  per record, which `repositories.md` forbids ("One shape per entity").
- **Check.** p95 of `GET /chats` with many chats and Runs.
- **Label: don't** for now; the nested read is one query. Revisit when the list's query shows in
  latency.

### Sagas, orchestrated and choreographed

**From the guide.**

> A saga is:
>
> * A sequence of local transactions, each in its own service.
> * Plus compensating actions to undo effects if something fails.
>
> Instead of a global commit or rollback, sagas accept that:
>
> * Other requests may see intermediate states.
> * Failures are handled by compensations and reconciliation, not magic atomicity.

*From the guide:* [Managing Distributed Workflows › What is a Saga?](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/#what-is-a-saga)

> A Saga coordinates a linear sequence of steps:
>
> * It listens for events.
> * For each event, it triggers the following command in the process.
> * It may store minimal state (like correlation IDs and current step).

*From the guide:* [Integration of Bounded Contexts › Saga: event-driven chains](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#saga-event-driven-chains)

![An orchestrated and a choreographed saga](patterns-book/figures/29-saga-a-generic.svg)

*Figure 29.5 — Saga, generic: local transactions T1 to T3; when T3 fails, compensations C2 and C1
undo the earlier steps, sent by an orchestrator or triggered by failure events.*

**If we applied it.** A saga needs a flow over services with separate databases. With microservices
(Chapter 26), "a new chat for a new user" would be one: `identity` creates the user and emits
`UserCreated`; `chat` creates the first chat and emits `ChatCreated`; if `chat` fails, `identity`
compensates by removing the user. Orchestrated: an `OnboardingSaga` (new) sends each command and
waits for each event. Choreographed: each service listens and reacts. Today the same flow would be
one use case, one transaction:

```ts
// application/use-cases/chat/ask-chat.use-case.ts:31-43
    const ask = Effect.fn('AskChatUseCase.ask')(function* (where: AskChatWhere, text: string) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const message = yield* asks.ask(chat, text)
      if (!ChatState.isNew(chat)) return message

      const event = new ChatInitialized({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
      })
      // Its send logs a refusal, which settles nothing here: the ask goes on.
      yield* queue.send(event).pipe(Effect.ignore)
      return message
    }, Effect.uninterruptible)
```
([ask-chat.use-case.ts#L31-L43](../../application/use-cases/chat/ask-chat.use-case.ts#L31-L43))

```ts
// services/onboarding (sketch): an orchestrated saga, its state by correlation id
const onboard = Effect.fn('OnboardingSaga.onboard')(function* (userId: UserId) {
  yield* identity.send(new CreateUser({ userId }))       // step 1, compensation: DeleteUser
  yield* chat.send(new CreateFirstChat({ userId }))      // step 2
}, Effect.onError(() => identity.send(new DeleteUser({ userId }))))
```

![One transaction vs an onboarding saga](patterns-book/figures/29-saga-b-ours.svg)

*Figure 29.6 — In our app: today one use case and one transaction; only after a split into
services would an `OnboardingSaga` send each command and compensate with `DeleteUser`.*

- **Outcome.** A flow over separate databases ends consistent, without a distributed transaction.
- **Cost.** Compensations to design per step, intermediate states users can see, an outbox per
  service; only exists with the split of Chapter 26.
- **Check.** Flows left half-done after a failure (should be zero after reconciliation).
- **Label: don't**, with microservices; one database keeps one transaction.

### Process manager

**From the guide.**

> When the workflow has complex branching or decision logic (“if user is enterprise do X, else Y”),
> a Process Manager fits better:
>
> * It keeps an explicit state about the process.
> * It decides what to do next based on a richer internal model.
> * It may coordinate multiple sagas or command chains.

*From the guide:* [Integration of Bounded Contexts › Process Manager: when the flow branches](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#process-manager-when-the-flow-branches)

**Partly applied.** The Run is an explicit state of one process (the reply): its status says where
the process is, and the reply decides its next step from it (start a queued Run, fail a started one,
skip a settled one, Chapter 13). It is not a separate component, and the flow has no branches beyond
that. **If we applied it** fully, a `ReplyProcess` (new) would own the Run's state machine and send
the next command after each event, which only pays with more steps (Chapter 26,
"Orchestration-driven").

- **Label: don't** as a separate component; the Run already holds the state.

### Splitting the operational database

**From the guide.**

> Data disintegrators are forces that push you to move tables into separate schemas or databases.
> The key ones are:
>
> * **Change control** – Every breaking schema change forces coordinated updates across all
>   dependent services; the more services, the more dangerous each change.
> * **Connection management** – Many services, each with their own connection pool, can overwhelm a
>   single database’s connection limits when scaled out.
> * **Scalability** – No matter how many services you add, a single database often stays the
>   throughput bottleneck.
> * **Fault tolerance** – One shared DB is a single point of failure; maintenance and outages take
>   down everything that depends on it.

*From the guide:* [Managing Operational Data › Data Disintegrators: Reasons to Split Operational Data](https://software-architecture-guild.com/guide/architecture/boundaries/managing-operational-data/#data-disintegrators-reasons-to-split-operational-data)

![Disintegrators pushing a shared database apart](patterns-book/figures/29-split-db-a-generic.svg)

*Figure 29.7 — Splitting the database, generic: four data disintegrators push tables from one
shared database into a database per service.*

**If we applied it.** `identity`'s `users` table would move to its own Postgres schema, its own
Drizzle client and migrations; `chat`'s tables would keep `userId` without the foreign key to
`users`. Before, one migration folder and one client for every table
([database.client.ts#L33-L37](../../kernel/data/database.client.ts#L33-L37)); after, two, as in the
microservices sketch above but in one database.

![One Postgres vs identity and chat schemas](patterns-book/figures/29-split-db-b-ours.svg)

*Figure 29.8 — In our app: `users` would move to an identity schema with its own client and
migrations, and the foreign key from `chats` would go; none of the disintegrators applies.*

- **Outcome.** A schema change in identity cannot lock chat's tables; the split is a step toward
  extraction.
- **Cost.** A cross-schema join becomes a read through `identity`; decisions rewritten: The data at
  the centre, Checks kept in the tables (the foreign key goes).
- **Check.** Migrations that touch both schemas (should be none).
- **Label: don't.** None of the guide's disintegrators applies: one service writes, connection
  limits are per Lambda invocation, Aurora scales. Revisit with a module to extract.

### Analytical data and data mesh

**From the guide.**

> * **The domain team** that understands a slice of the business also owns the analytical
>   representation of that slice.
> * **Domains produce data products**: curated, documented datasets for others to consume.
> * **A shared platform** provides tooling, not centralized ownership.
> * **Governance is federated** and automated: consistent policies, distributed responsibility.

*From the guide:* [Managing Analytical Data › The Core Idea: Domains Own Their Analytical Data](https://software-architecture-guild.com/guide/architecture/boundaries/managing-analytical-data/#the-core-idea-domains-own-their-analytical-data)

![Domains publishing data products to consumers](patterns-book/figures/29-data-mesh-a-generic.svg)

*Figure 29.9 — Data mesh, generic: each domain team owns and publishes a data product; a shared
platform gives tooling, and governance is federated.*

**If we applied it.** The only analytical data we keep is a Run's `usage` (model, tokens, cache
hits). A data product would be a `chat_usage_daily` view (new), owned by the chat module, with a
documented schema, exported to S3 nightly for a cost dashboard.

```sql
-- kernel/data (sketch): the chat module's data product, tokens per day and model
create view chat_usage_daily as
select date_trunc('day', created_at) as day, usage->>'model' as model,
       sum((usage->>'promptTokens')::int) as prompt_tokens
from runs where status = 'done' group by 1, 2;
```

![Run usage as a daily view exported to S3](patterns-book/figures/29-data-mesh-b-ours.svg)

*Figure 29.10 — In our app: the one data product we could offer, a `chat_usage_daily` view over
the Runs' usage, exported nightly for a cost dashboard.*

- **Outcome.** Cost per day and per model without reading production tables by hand.
- **Cost.** A view and an export job; a schema promise to consumers.
- **Check.** The cost report built from the product alone.
- **Label: could** (the view); a data mesh across teams: don't. Trigger: someone needs the costs.

### Remember

- Event sourcing and CQRS: don't; the Run's row and one nested read are enough today.
- Sagas need separate databases; with one, a use case keeps one transaction (don't).
- The Run already holds the reply's process state; no separate process manager (don't).
- No disintegrator applies to our database (don't); a usage view is the one data product we could
  offer (could).

## Chapter 30. Working across contexts and teams

This chapter covers the guide's patterns for how models and teams relate (the context map), how a
domain is discovered (EventStorming), how a model evolves, and the techniques for sharing behaviour.

### The context map

**From the guide.** Five relationships beyond the anti-corruption layer and the shared kernel of
Chapter 6:

> Partnership is a two-way collaboration pattern:
>
> * Teams coordinate changes and releases together.
> * Nobody unilaterally imposes their model; they negotiate.
> * Continuous integration across contexts keeps feedback loops short.

*From the guide:* [Integration of Bounded Contexts › Partnership](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#partnership)

> In a Conformist relationship, downstream simply adopts upstream’s model “as is”:
>
> * You deserialize their JSON, map it to very similar objects, and live with their names and
>   quirks.
> * You adjust when they change; your model bends around theirs.

*From the guide:* [Integration of Bounded Contexts › Conformist](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#conformist)

> * Upstream exposes a published language optimized for integration, not for its internal model.
> * It can evolve its internals freely, as long as the published contract remains stable.

*From the guide:* [Integration of Bounded Contexts › Open-Host Service](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#open-host-service)

> Separate Ways is the pattern for explicitly not integrating:
>
> * You might link UIs via deep links instead of sharing data.
> * You might accept duplicate implementations of a generic function in two contexts.

*From the guide:* [Integration of Bounded Contexts › Separate Ways](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#separate-ways)

![A context map with its relationships](patterns-book/figures/30-context-map-a-generic.svg)

*Figure 30.1 — A context map in the guide's terms: partnership, a shared kernel, an open host
service its downstream conforms to, a conformist to an outside API, an ACL, separate ways.*

**Applied, in our names.** The map of our contexts and their outside world:

| Relationship | Ours |
|---|---|
| Partnership | `chat` ↔ `identity`: one team, released together |
| Shared kernel | `user`'s contract (`UserId`), imported by both (Chapter 4) |
| Customer–supplier, conformist | the web ↔ the api: the web takes the api's OpenAPI contract as it is, generated (`api.generated.ts`) |
| Open host service, published language | the api's contract (`Api`, its OpenAPI document) for any client |
| Anti-corruption layer | `ChatAssistant` before Anthropic (Chapter 6) |
| Conformist | our use of AWS's and Alchemy's models (SQS's `batchItemFailures`, Alchemy's bindings) as they are |
| Separate ways | none |

![Our context map](patterns-book/figures/30-context-map-b-ours.svg)

*Figure 30.2 — Our map: `chat` and `identity` in partnership over `user`'s contract, the web
conforming to the api's OpenAPI, `ChatAssistant` before Anthropic; drawing it in
`architecture.md` is new.*

**If we applied it as a document**, a context map (new, in `architecture.md`) would draw this table,
so a reader sees who adapts to whom. **Label: could**; the table above is its first draft. Trigger:
a second team or a second external upstream.

### EventStorming

**From the guide.**

> * Brainstorm all the **events** that can happen in the process, in the past tense.
> * Arrange them into a **timeline**: happy path first, then branches and exceptions.
> * Mark pain points and unknowns so you don’t lose them.
>
> **2. Understand who and what drives it**
>
> * Add **commands**: the actions that trigger those events (“Submit Order”).
> * Add **actors**: humans or systems that issue the commands.
> * Add **policies**: rules like “When PaymentFailed and user is VIP, trigger ManualReview”.

*From the guide:* [Discovering Domains and Contexts › The EventStorming flow (in plain language)](https://software-architecture-guild.com/guide/architecture/domains/discovering-domains-and-contexts/#the-eventstorming-flow-in-plain-language)

![An EventStorming board for orders](patterns-book/figures/30-eventstorming-a-generic.svg)

*Figure 30.3 — An EventStorming board: events on a timeline, the commands and actors behind them, policies
that react, a branch for a failed payment, and a pain point kept on the wall.*

**If we applied it.** A session on the chat would put on the wall, in order: `ChatCreated`,
`UserMessageCreated`, `RunStarted`, `ReplyWritten`, `RunFailed`, `MessageRetried`,
`ChatInitialized`, `ChatTitled`; commands (Ask, Retry, Rename); actors (the user, the worker);
policies ("When UserMessageCreated, reply", "When ChatInitialized, propose a title"). Several of
these are already our queue messages and moves; the others (`ChatCreated`, `ChatTitled`) are facts
with no message today.

![An EventStorming board for the chat](patterns-book/figures/30-eventstorming-b-ours.svg)

*Figure 30.4 — The chat on the wall: the reply and the title as two bands; `ChatCreated` and `ChatTitled`
(magenta) are facts with no message today.*

- **Outcome.** The events, policies and their names agreed before code, checked against the
  glossary.
- **Cost.** Half a day with the owner per area.
- **Check.** New glossary entries and decisions that follow from the session.
- **Label: could**, before a new module (attachments' redesign, named in the roadmap).

### Evolving the domain model

**From the guide.**

> You start with Transaction Script for a small, linear area:
>
> * A simple use case.
> * A couple of checks.
> * One or two tables touched.

*From the guide:* [Domains Evolution › Transaction Script → Active Record](https://software-architecture-guild.com/guide/architecture/domains/domains-evolution/#transaction-script--active-record)

**Applied.** The repo's models moved the way the guide describes: from flows over rows to models
with rules (`ChatPolicy`, `RunMove`) and services that own them; the last step the guide names
(event-sourced domain model) is the "don't" above.

### Sharing behaviour: replication, libraries, services

**From the guide.**

> Code replication means copying a piece of code into multiple services with no shared artifact.
>
> You literally duplicate:
>
> * A small utility function.
> * A simple formatter or mapper.
> * A constant or attribute used for annotations.

*From the guide:* [Sharing › Code Replication](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/#code-replication)

> A shared service is a network-accessible service that centralizes some capability:
>
> * Discount calculation.
> * Document rendering.
> * Shared search or rules evaluation.
>
> Instead of linking to a library, callers send requests over the network.

*From the guide:* [Sharing › Shared Services](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/#shared-services)

**Applied, in one repository.** Shared libraries are `packages/*`; replication is the repo's rule
that a module's `domain/` declares a value the table declares too
([application/CLAUDE.md](../../application/CLAUDE.md)); there is no shared service. **If we applied
a shared service**, the title (`proposeTitle`) could become one other apps call over HTTP. **Label:
don't**; one app uses it.

### Remember

- Our context map: partnership inside, conformist to the api's contract and to AWS, an ACL before
  the model (drawing it: could).
- EventStorming fits before a new module (could).
- Sharing is by library (`packages/*`) and by deliberate replication of values; no shared service.

## Chapter 31. Quality attributes, one by one

This chapter takes each quality the guide describes through its general scenario and states it for
our app: what the scenario would say, what in the code serves it, and what we would add.

![Six parts of a quality scenario, by attribute](patterns-book/figures/31-quality-scenarios-a-generic.svg)

*Figure 31.1 — A scenario's six parts, with the guide's security example, and the part of the general
scenario each section of this chapter quotes.*

### Availability

> Availability tactics address the lifecycle of faults: prevention, detection, recovery, and repair.

*From the guide:* [Availability › Tactics to Achieve Availability](https://software-architecture-guild.com/guide/architecture/characteristics/availability/#tactics-to-achieve-availability)

**Ours.** Recovery is the queue's: a failed reply is retried, then dead-lettered (Chapter 13);
detection is the logs. **If we applied it**: a scenario "when Aurora pauses, the first ask waits at
most 45 s and succeeds" (the 45 s is the client's `connectTimeout`,
[database.client.ts#L57-L70](../../kernel/data/database.client.ts#L57-L70)), and a health check that
alarms on dead-lettered messages. **Label: could**; trigger: an availability target.

### Scalability and performance

> - **Stimulus**: A sustained increase or sudden spike in requests, data volume, or concurrent
>   users.

*From the guide:* [Scalability › Scalability General Scenario](https://software-architecture-guild.com/guide/architecture/characteristics/scalability/#scalability-general-scenario)

**Ours.** Lambdas scale per request and per queue message; the limit is the model provider's rate
limit, which `LlmCall.ask` retries twice, when the provider asks to wait 30 s or less. **If we
applied it**: a load test of 100 asks at once on a stack, measuring p95 of the ask and of the
reply. **Label: could**; trigger: a launch.

### Security

> - **Stimulus**: An attack or misuse attempt (for example, unauthorized access or data tampering).
> - **Source of stimulus**: Malicious actors or accidental misuse.
> - **Environment**: Operational context such as a distributed deployment or a high-security zone.
> - **Artifact**: Targeted assets such as data, services, or processes.
> - **Response**: Defensive action such as deny, log, alert, or isolate.

*From the guide:* [Security › Security General Scenario](https://software-architecture-guild.com/guide/architecture/characteristics/security/#security-general-scenario)

**Ours.** A user's secret in an http-only cookie, `Secure` on a deploy; every service call carries
the owner (`userId` required in a `where`), so another user's chat is not found; failures with the
provider's text are `Model.Sensitive`. **If we applied it**: a scenario per asset (a chat, a secret)
and a rate limit at the edge (Chapter 27). **Label: could.**

### Testability and modifiability

> - **Response measure**: Time to detect and fix defects, coverage achieved, and ease of test
>   creation.

*From the guide:* [Testability › Testability General Scenario](https://software-architecture-guild.com/guide/architecture/characteristics/testability/#testability-general-scenario)

**Ours.** Leaves are the only doubles; a service runs real over them; `make check` runs unit and e2e
tests on every change. Modifiability is what Parts I and II are about. **Label: applied; a measure
could** (time of `make check`, files touched per feature; neither is tracked).

### Usability and interoperability

> - **Response measure**: Task completion time, error rates, or user satisfaction scores.

*From the guide:* [Usability › Usability General Scenario](https://software-architecture-guild.com/guide/architecture/characteristics/usability/#usability-general-scenario)

**Ours.** The api exposes a Run's status and `retryRun`, and serves an OpenAPI
document any client can generate from (interoperability). **If we applied it**: a usability measure
such as "time from ask to first visible reply". **Label: could**, with streaming (Chapter 24,
Request-Reply).

### Measuring fuzzy qualities: Goal–Question–Metric

> * **Start with a goal**: for example, “Detect provider failures early enough to protect users from
>   long delays.”
> * **Derive questions**: “How close are we to hitting rate limits?” “Are failures coming from them
>   or us?” “How long do jobs stay in queues?”
> * **Define metrics** that answer those questions: queue depth, provider error rate, time jobs
>   spend in each stage, and usage as a percentage of quota.

*From the guide:* [Measuring System Qualities › Goal–Question–Metric for Fuzzy Qualities](https://software-architecture-guild.com/guide/architecture/validation/measuring-system-qualities/#goalquestionmetric-for-fuzzy-qualities)

**If we applied it.** The guide's own example fits our worker almost exactly. Goal: detect provider
failures before users wait. Questions: how often does `LlmCall.ask` retry, how deep are the reply
queues, how long does a Run stay `generating`? Metrics: retries per hour, queue depth (SQS's
`ApproximateNumberOfMessagesVisible`), Run duration from `createdAt` to `updatedAt`. **Label:
could**; trigger: the first provider outage users notice.

### Remember

- Each quality gets a scenario with a measure; ours are in prose inside decisions today.
- The worker's provider failures are the guide's own GQM example; three metrics would cover it.
- Every item here is a "could" until a target (SLA, launch, outage) asks for it.

## Chapter 32. Documentation views

This chapter compares the documentation frameworks the guide and the field use (C4, 4+1, view
families, arc42) with the repo's `docs/knowledge/`.

### C4 and 4+1

**From the guide.**

> * **C4** for visualizing software systems at different levels of zoom, from system context down to
>   containers and components.
> * **4+1** for organizing models around logical, development, process, and physical views, anchored
>   by concrete scenarios.

*From the guide:* [Producing Architectural Models › Using architecture frameworks for consistency](https://software-architecture-guild.com/guide/architecture/documentation/producing-architectural-models/#using-architecture-frameworks-for-consistency)

> A set of hierarchical diagrams - system context, containers, components, and code.

*From the source:* [The C4 model (Simon Brown)](https://c4model.com/)

![The C4 model's four zoom levels](patterns-book/figures/32-c4-a-generic.svg)

*Figure 32.1 — C4's four levels for an online shop: each diagram zooms into one box of the level before.*

**If we applied it.** Three diagrams would replace the ad-hoc ones: a system context (the user, the
app, Anthropic, AWS), containers (web, api, worker Lambdas, Postgres, the three queues, the bucket)
and components of the chat module (domain, services, infrastructure, queue handlers). Mermaid draws
all three; architecture.md's rings diagram is close to the component level today.

![Our system context and containers in C4](patterns-book/figures/32-c4-b-ours.svg)

*Figure 32.2 — Our app in C4: the system context, the containers (web, api, a worker Lambda per queue,
Postgres, three queues, the bucket) and `chat`'s components; the diagrams would be new.*

- **Outcome.** A reader finds the zoom level they need.
- **Cost.** Three diagrams to keep true; a rename touches them.
- **Check.** Questions in review that a diagram would answer.
- **Label: could**; the containers diagram first, as it changes least.

### View families

> Many architectures can be documented effectively by combining three families of views: static,
> dynamic, and allocation. Each family answers different questions about the same system.

*From the guide:* [Overview › Three core view families](https://software-architecture-guild.com/guide/architecture/documentation/overview-documenting-architecture/#three-core-view-families)

**Applied.** Static: architecture.md's rings and import table; dynamic: Chapter 9's sequence diagram
and the Run's state diagram; allocation: aws.md and the stack's shapes (process or Lambda per mode).
No change needed.

### arc42

> arc42 answers two questions in a pragmatic way: what should you document and communicate about
> your architecture, and how. Twelve sections, each with a clear purpose, tailorable to your
> specific needs.

*From the source:* [arc42 template overview](https://arc42.org/overview)

**If we applied it.** The twelve sections map onto our docs: goals and quality (none yet; Chapter
31), constraints (`CLAUDE.md`), context and building blocks (architecture.md), runtime (aws.md, Part
III), deployment (aws.md), cross-cutting concepts (`.claude/rules/`), decisions (decisions.md),
risks (roadmap.md's Later), glossary (glossary.md). Adopting the template would mean renaming files,
not writing new ones; the repo's rule of one owner per fact already holds. **Label: don't**; the
mapping is the value, and it fits in this paragraph.

### Documentation management

> A core rule: for any category of architecture knowledge, there should be a single canonical
> location. For example:
>
> * ADRs live in `/adrs` in the main repo.
> * Architecture descriptions live in `/architecture` in the same repo.
> * High-level diagrams live in a specific wiki space, linked from the description.
>
> This does not mean one tool for everything. It means one *obvious* place per type.

*From the guide:* [Documentation Management › Canonical sources and “one place to look.”](https://software-architecture-guild.com/guide/architecture/documentation/documentation-management/#canonical-sources-and-one-place-to-look)

**Applied.** The repo's table of owners: each fact has one home, every other file links it
([.claude/rules/workflow/claude-md.md](../../.claude/rules/workflow/claude-md.md)).

### Remember

- C4's containers diagram would help most (could); our view families are already covered.
- arc42's sections map onto our files one to one (don't adopt the template).
- One home per fact is the guide's "single canonical location", applied.

## Chapter 33. Validation and the architecture process

This chapter covers how an architecture is evaluated, how its risks and economics are weighed, how
flow is measured, how it is governed, and the guide's process and katas.

### Scenario-based evaluation

> Scenario-based evaluation is the backbone of modern architecture assessment. Instead of asking “Is
> the architecture good?”, you ask, “How does this architecture behave in these specific
> situations?”

*From the guide:* [Architecture Evaluation › Scenario-Based Evaluation](https://software-architecture-guild.com/guide/architecture/validation/architecture-evaluation/#scenario-based-evaluation)

**If we applied it.** Once a year, or before a style change, the team would take five scenarios (a
worker dies mid-reply, Aurora pauses, the provider rate-limits, a second listener is added, identity
gains OAuth) and walk each through the code and decisions, recording risks. **Label: could**; the
first three are already worked through in decisions; trigger: a style change.

### Risk analysis and risk storming

> * **Likelihood:** How probable is it that the risk will materialize within a meaningful timeframe?
> * **Impact:** What happens if it does—minor inconvenience, significant pain, or existential
>   threat?

*From the guide:* [Risk Analysis › Likelihood and Impact](https://software-architecture-guild.com/guide/architecture/validation/risk-analysis/#likelihood-and-impact)

> "risk-storming"; a quick, fun, collaborative, and visual technique for identifying risk that the
> whole team (architects, developers, testers, project managers, operational staff, etc) can take
> part in.

*From the source:* [Risk-storming (Simon Brown)](https://riskstorming.com/)

![Risk storming: mark, then rank](patterns-book/figures/33-risk-storming-a-generic.svg)

*Figure 33.1 — Risk storming: each person marks risks on a containers diagram, then the team places
them by likelihood and impact.*

**If we applied it.** On the containers diagram (Chapter 32), each person marks risks by likelihood
and impact. Known ones from the decisions would land at once: the api dying between commit and send
(low likelihood, high impact: a chat busy for good), dead-lettered replies with no reader (medium,
high), the model's 300 s cut on Node's `fetch` (low, medium).

![Our three known risks, ranked](patterns-book/figures/33-risk-storming-b-ours.svg)

*Figure 33.2 — Our known risks on the containers: the api dying between commit and send, dead-lettered
replies with no reader, and the model's 300 s cut, placed by likelihood and impact.*

- **Outcome.** Risks ranked, so the "should" list of Chapter 23 is ordered by evidence.
- **Cost.** An hour with the diagram.
- **Check.** Each high risk has an owner or a roadmap line.
- **Label: could**; trigger: before a deploy to real users.

### Economic analysis: options thinking

> Options thinking asks: what flexibility is this design buying or selling, and what is that
> flexibility likely to be worth?

*From the guide:* [Economic Analysis › Options Thinking](https://software-architecture-guild.com/guide/architecture/validation/economic-analysis/#options-thinking)

**Applied, in words.** The decisions' **Revisit when** and **If reversed** are options thinking: the
modular monolith keeps the option to extract a module, and each departure states what it sells
(Chapter 3). No costs are put in numbers. **Label: could** (numbers), when hosting costs matter.

### Flow metrics

> * **Deployment frequency** – how often you successfully deploy changes to production.
> * **Lead time for changes** – how long it takes a completed change to reach production.
> * **Change failure rate** – what fraction of deployments cause user-visible problems.
> * **Time to restore service** – how long it takes to recover when something breaks.

*From the guide:* [Architecture Metrics › Flow Metrics: How Change Moves Through the System](https://software-architecture-guild.com/guide/architecture/validation/architecture-metrics/#flow-metrics-how-change-moves-through-the-system)

**If we applied it.** The four numbers from git and CI: merges to `main` per week, time from a PR's
first commit to merge, reverted merges, time to fix a broken `main`. **Label: could**; trigger: real
deploys from CI.

### Governance

> * A small set of global principles and guardrails (for example, security policies, critical data
>   standards, core platform choices).
> * Strong local ownership of implementation details and internal design within domains.

*From the guide:* [Architecture Governance › Hybrid Governance](https://software-architecture-guild.com/guide/architecture/validation/architecture-governance/#hybrid-governance)

**Applied.** The guardrails are `.claude/rules/` and the guards of Chapter 8; ownership of a change
is the lab's (`.claude/skills/lab/SKILL.md`); the owner decides what binds. No change.

### The architecture process, katas, and choosing a style

> * Pilot the style in a single slice with real users and production-like data.
> * Set a review horizon (e.g., 3 months) tied to measurable outcomes.

*From the guide:* [Selecting a Style › Make style a small reversible bet](https://software-architecture-guild.com/guide/architecture/styles/selecting-a-style/#make-style-a-small-reversible-bet)

**Applied.** The repo's lab is its process; a style change (Chapter 26) would be piloted on one
slice through the strangler fig of Chapter 27. Katas are a training format; the repo's equivalent is
the owner's design reviews. **Label: don't** adopt a separate process.

### Pages of the guide and where this book treats them

| Guide page | Here |
|---|---|
| fundamentals: understanding, visualizing, styles, characteristics, process, sample | Chapters 3, 7, 32, 33 |
| characteristics: what is, identifying, catalog, addressing (tactics), modeling and analysis | Chapters 7, 31 |
| characteristics: availability, interoperability, modifiability, performance, scalability, security, testability, usability, measuring and governing | Chapters 8, 31 |
| styles: foundations, selecting, layered, modular, event-driven | Chapters 3, 33 |
| styles: microservices, service-based, space-based, orchestration-driven, microkernel, pipeline | Chapters 26, 28 |
| domains: what is DDD, business domain, modeling, building blocks, bounded contexts, integration, discovering, evolution, applying in practice, best practices | Chapters 6, 29, 30 |
| boundaries: modularity, component, coupling, dimensions, balancing, contracts, sharing, service, defining components, trade-off analysis | Chapters 4, 5, 7, 30 |
| boundaries: operational data, analytical data, distributed workflows | Chapters 5, 29 |
| documentation: overview, description, models, diagramming, management, ADRs | Chapters 8, 32 |
| validation: evaluation, governance, implementation and testing, metrics, reconstruction, economic, qualities, risk | Chapters 8, 31, 33 |

### Remember

- Scenario evaluation and risk storming would rank the known risks (could).
- Options thinking is in every decision's Revisit when; flow metrics wait for CI deploys (could).
- Governance and process are the rules and the lab; no new process.


---

# Part VIII. Implementing the patterns with Effect and Alchemy

The parts before this one say *which* patterns we use, should use, could use or reject. This part
says *with what*: for each pattern, the Effect module and the Alchemy resource that would carry it,
whether our local AWS emulator runs it, and what choosing that tool would gain, cost and tie us to.
It is organised as Part II is, by the guide's topics: styles, modularity and coupling, data and
transactions, integration and messaging, long flows, domain modelling, quality attributes and
governance.

![The guide's topics and their tools](patterns-book/figures/p8-overview.svg)

*Part VIII at a glance — Each of the guide's topics, the Effect tool and the Alchemy or AWS
resource that would carry it, and whether floci runs it.*

**The tools, at the versions we install.**

- **Effect 4.2.0** (`effect` in `package.json`'s catalog; source read in `repos/effect/`, whose
  `repos/effect/packages/effect/package.json` says `4.2.0`). In 4.x the unstable modules live
  under `effect/*` with no `unstable` segment: `effect/cluster`, `effect/workflow`, `effect/rpc`, `effect/sql`,
  `effect/eventlog`, `effect/persistence`, `effect/ai` (`repos/effect/MIGRATION.md`, "Unstable
  Module System": "Imports using `effect/unstable/<module>` must drop the `unstable` segment").
  Each such module is marked `@stability unstable`: "breaking changes in minor releases".
- **Alchemy 2.0.0-beta.88** (`@alchemy.run/aws` and `alchemy` in `node_modules/.bun/`;
  `repos/alchemy/packages/aws/package.json` says `2.0.0-beta.88`, and the latest vendoring commit is
  `ee3732c2e9` "Vendor Alchemy at 2.0.0-beta.88"). Alchemy ships more than AWS resources: a core
  model (resources, stacks, stages, bindings, event sources, sinks),
  `@alchemy.run/effect-cluster` (Effect Cluster deployed to Docker, AWS, Fly and others) and
  `@alchemy.run/domain` (a DDD framework). The last two are in the vendored source but **not
  installed** in our workspace.
- **floci**, the AWS emulator Alchemy runs for `alchemy dev`, pinned by Alchemy to
  `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6` ([roadmap.md:679-680](../knowledge/roadmap.md)).
  "Supported" below means Alchemy registers a local (floci) provider for the resource
  (`flociDual(...)` or `ProviderLayer.dual(...)` in `repos/alchemy/packages/aws/src/Providers.ts`)
  and, for delivery between services, that Alchemy's local-development guide says it works
  (`repos/alchemy/website/src/content/docs/aws/local-development.mdx`, "Event sources fire
  locally"). Anything past that is marked unverified.

**The website and our version.** The four pages the owner named ([core](https://alchemy.run/),
[domain](https://alchemy.run/domain/), [aws](https://alchemy.run/aws/),
[cluster](https://alchemy.run/cluster/), read 2026-12-10) name no release. Every concept they name
(stacks, resources, stages, bindings, providers; the domain's commands, aggregates, decisions,
events, views, projections, policies and sagas; the cluster's entities, runners, pools, database,
workflows, singletons and crons; the AWS categories) exists in the vendored beta.88 source and its
`website/` folder. Whether the live site already describes a later release is unverified; the
examples below are quoted from the vendored copy, so they match what we would install.

Each section has the same pieces:

1. **The clean pattern**, in one or two sentences, with its book chapter.
2. **From the source**: the tool's own doc or source example, copied as it is and short, with the
   file at the version above (and the public page where one exists).
3. **In our app**: today's code (`path:line`, only the needed lines), or a sketch in our names,
   marked "sketch, not compiled"; names a sketch invents are marked *new*.
4. **Outcome / Cost / Check**, as in Part VII, where **Cost** also names what the tool ties us to:
   Alchemy, AWS, an unstable Effect module, or floci. The book's label (applied, partly, should,
   could, don't) is repeated, never changed.

## Chapter 34. The map

This chapter gives the one table to read first: each pattern of the book, the tool that implements
it, and where it stands in our code.

Columns: the pattern and its chapter; the Effect tool; the Alchemy resource or AWS service; whether
floci runs it ("yes", "no", "unverified", or "n/a" for code that runs in the process); and the
book's label. "—" in the label column means the book has no label for it; this part proposes none.

| Pattern (chapter) | Effect | Alchemy / AWS | floci | Status |
|---|---|---|---|---|
| Ports and adapters (1) | `Context.Service`, `Layer` | bindings | n/a | applied |
| Composition root (2) | `Layer.provide` at a root | `Lambda.Function`, process | yes | applied |
| Modular monolith (3) | a `Layer` per module | one stack, three apps | yes | applied |
| Service-based (26) | the same layers, split | a `Lambda.Function` each | yes | partly (by role); by capability could |
| Microservices (26) | `HttpApi` / `Rpc` between | a Function and DB each | yes | don't |
| Space-based (26) | `effect/cluster` `Entity` | `ClusterAWS.EcsPool` | unverified | don't |
| Orchestration-driven (26) | `effect/workflow` | `Lambda.WorkflowFunction` | unverified | don't |
| Microkernel slice (24, 28) | `LanguageModel` layer | — | n/a | could |
| Pipeline (28) | `Stream` | a queue per stage | yes | don't |
| Contracts, Datatype Channel (4, 10) | `Schema.TaggedClass` | `SQS.Queue` per type | yes | applied |
| Messaging Gateway (11) | `MessageQueue.of` | — | n/a | applied |
| Message Translator (11) | `Schema.fromJsonString` | — | n/a | applied |
| Channel Adapter (11) | `RawQueue` layers | `SQS.SendMessage` binding | yes | applied |
| Point-to-Point Channel (10) | — | `SQS.Queue` | yes | applied |
| Polling Consumer (12) | `Schedule`, `FiberSet` | SQS long poll | yes | applied |
| Event-Driven Consumer (12) | the consumer | `Lambda.QueueEventSource` | yes | applied |
| Competing Consumers (12) | `Semaphore` (process) | Lambda concurrency | yes | applied |
| Service Activator (12) | `MessageQueue.on` | — | n/a | applied |
| Idempotent Receiver (13) | a guarded write | — | n/a | applied |
| Dead Letter Channel (13) | — | `redrivePolicy` | yes | applied |
| Publish-Subscribe (23) | (`PubSub` is in-process) | `SNS.Topic` + queues | yes, see 37 | should |
| Transactional Outbox (23) | `PersistedQueue` (SQL) | Aurora | yes | should |
| Process event source (24) | — | `SQSQueueEventSource` | yes | could |
| Request-Reply (24) | `Stream`, `Rpc` stream | Function URL | unverified | could |
| `ErrorReporter.ignore` (24) | `ErrorReporter` | — | n/a | could |
| Content-Based Router (25) | `Match` | `EventBridge.Rule` | yes | don't |
| Observer (25) | `PubSub` | — | n/a | don't |
| Saga (25, 29) | `Workflow.withCompensation` | `WorkflowFunction` | unverified | don't |
| Process manager (29) | `Workflow`, `DurableDeferred` | `WorkflowFunction` | unverified | partly (the Run's status); component don't |
| Event sourcing (29) | `EventLog`, `EventJournal` | Domain on a cluster | unverified | don't |
| CQRS (29) | views over a journal | Domain views | unverified | don't |
| API gateway (27) | `HttpApi` middleware | `Website.Router` | yes | partly |
| Rate limit at the edge (27) | `RateLimiter` | `CloudFront.Function` | yes | could |
| Backends for frontends (27) | `HttpApi` in the web | — | n/a | could |
| Strangler fig (27) | — | `Website.Router` routes | yes | could |
| Data product (29) | an SQL view | `Scheduler` + S3 | yes | could |
| Repository, Data Mapper (21) | `Model.Class`, `SqlClient` | `RDS.Aurora` | yes | applied |
| Retry with backoff (13) | `Schedule` | `maxReceiveCount` | yes | — |
| Spans (31) | `Effect.fn` | Alchemy telemetry | n/a | — |
| Claim check (10) | — | S3 + bucket events | yes | applied (ids only) |
| Ordered delivery (FIFO) | — | `SQS.Queue` `fifo: true` | unverified | — |
| Change data capture | — | DynamoDB / DSQL streams | DynamoDB yes | — |
| A sweep on a schedule | `ClusterCron`, `Schedule` | `Scheduler.every` | yes | — |

![A guide topic, its Effect tool, its AWS resource](patterns-book/figures/34-tool-map-a-generic.svg)

*Figure 34.1 — How the map reads: a pattern of the guide is carried in one process by an
Effect module, across processes by an Alchemy resource on AWS, and locally by floci when it
emulates that resource.*
![Our patterns by label and by floci support](patterns-book/figures/34-tool-map-b-ours.svg)

*Figure 34.2 — The map for our app: each pattern by its label (rows) and by whether floci
runs its tool (columns); both should patterns run on floci, while the durable workflow and
Effect Cluster are unverified.*

### Remember

- Effect 4.2.0's unstable modules import as `effect/workflow`, `effect/cluster` and so on, and may
  break in a minor release.
- Alchemy beta.88 ships three layers of tools: AWS resources, Effect Cluster hosting, and a DDD
  framework; only the first is installed.
- floci runs nearly every resource we would add; whether it runs a durable Lambda's execution or
  an Effect Cluster on ECS is unverified.

## Chapter 35. Styles

This chapter maps the guide's architecture styles to the tools that would carry each, and shows
that our modular monolith is already written in the tools a distributed style would use.

### The modular monolith, as layers and three apps

**The clean pattern.** One deployable codebase cut into modules with explicit interfaces, each
module owning its data ([guide › Modular
Monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/);
Chapter 3).

**From the source.** Effect's module boundary is a service with its layer; Effect's own advice:

```ts
// repos/effect/ai-docs/src/01_effect/07_pubsub/10_pubsub.ts (effect 4.2.0), the service shape
export class OrderEvents extends Context.Service<OrderEvents, {
  publish(event: OrderEvent): Effect.Effect<void>
  publishAll(events: ReadonlyArray<OrderEvent>): Effect.Effect<void>
  readonly subscribe: Stream.Stream<OrderEvent>
}>()("acme/OrderEvents") {
```

Alchemy's unit of deployment is a stack of resources; a Stack "groups resources together, wires up
providers, and tracks state across deploys"
([stack.mdx](https://alchemy.run/infrastructure-as-code/stack/), vendored
`website/src/content/docs/infrastructure-as-code/stack.mdx`).

**In our app.** Each module exports layers; each app merges them, and the root provides the
leaves:

```ts
// apps/worker/worker.layer.ts:15-16
export const WorkerServices = Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer).pipe(
  Layer.provide(DatabaseClient.layer),
```

```ts
// runtime/apps/worker.app.ts:17-19
const WorkerAppLambda = WorkerApp.layer.pipe(
  Layer.provide(DatabaseClient.layerClientFromAurora(Database)),
)
```

![Modules as layers, apps in one stack](patterns-book/figures/35-modular-monolith-a-generic.svg)

*Figure 35.1 — Modular monolith, generic: each module is a `Context.Service` with its
layer, each app merges the modules' layers at its root, and one Alchemy stack groups the
apps and their resources.*
![The worker's layers and its two roots](patterns-book/figures/35-modular-monolith-b-ours.svg)

*Figure 35.2 — In our app: the worker merges `ReplyChatService.layer` and
`TitleChatService.layer`; its process root and its Lambda root differ only in the leaves,
and a Lambda's layer reads no `Config` the stack owns.*

- **Outcome.** A module is a set of layers whose requirements `tsc` checks; the same layers run in a
  process (`layerProcess`) and on a Lambda (`layer` plus bindings).
- **Cost.** None new; the coupling already paid is to Alchemy's two phases: a Lambda's layer is
  built at plan time, so it may read no `Config` the stack owns (Chapter 25, "The environment as
  a service").
- **Check.** A module added touches its folder, its list in `application/`, and no root.
- **Label: applied.**

### Service-based and microservices, as a Function per capability

**The clean pattern.** A few coarse services by capability (service-based) or many independently
deployed services each owning its data (microservices) (Chapter 26).

**From the source.** In Alchemy a service is a `Lambda.Function` class; a caller reaches another
one through a binding. The RPC guide's steps:

```text
3. **Return `{ fetch }`** where `fetch` is the `HttpEffect` produced
   by `RpcServer.toHttpEffect`.
```

(vendored `website/src/content/docs/aws/apis/effect-rpc.mdx`; `RpcServer.toHttpEffect` in
`repos/effect/packages/effect/src/rpc/RpcServer.ts:1569`.)

**In our app.** Today one api Function serves every route
([api.app.ts:69-80](../../runtime/apps/api.app.ts#L69-L80)). The service-based split is a second
class beside it, over a layer cut by module (sketch, not compiled):

```ts
// runtime/apps/identity.app.ts (new, sketch)
export default class IdentityFunction extends Lambda.Function<IdentityFunction>()(
  'identity',
  Effect.gen(function* () {
    const { lambdaEnv } = yield* Database
    return { main: import.meta.url, functionUrl: true, env: lambdaEnv }
  }),
  /* IdentityApp.layer (new) as the api's ApiAppLambda is built */
) {}
```

- **Outcome.** Identity deploys and scales alone; a typed `Rpc` client between services keeps the
  contract in one `RpcGroup` value.
- **Cost.** A second cold start and bundle; the Router's routes split by path; for microservices, a
  database per service and the outbox of Chapter 37. Ties: none beyond today's Alchemy and Lambda.
- **Check.** Deploys per Function per week; changes that touch both Functions.
- **Labels: service-based could; microservices don't** (Chapter 26).

### Space-based and the actor model, as Effect Cluster entities

**The clean pattern.** Hot state lives in memory, partitioned by key, each partition owned by one
node; a persistence agent writes to the database later (Chapter 26). The actor model is its
smallest form: one addressable instance per id, one message at a time.

**From the source.** Effect Cluster's entity, as Effect's own example declares it:

```ts
// repos/effect/ai-docs/src/80_cluster/10_entities.ts:12-27 (effect 4.2.0)
export const Increment = Rpc.make("Increment", {
  payload: { amount: Schema.Int },
  success: Schema.Int
})
// ...
export const Counter = Entity.make("Counter", [Increment, GetCount])
```

Alchemy deploys the runners: "Postgres runs on RDS ... and runners run on ECS Fargate in the same
VPC" ([cluster/aws](https://alchemy.run/cluster/aws/), vendored
`website/src/content/docs/cluster/aws.mdx`):

```ts
// vendored website/src/content/docs/cluster/aws.mdx (alchemy 2.0.0-beta.88)
export const Database = ClusterAWS.Database("Cluster");

export const Default = ClusterAWS.EcsPool("Default", { replicas: 2 }).pipe(
  Layer.provide(Database),
);
```

**In our app.** A chat would be an entity keyed by `ChatId`, holding its newest Run in memory and
refusing a second ask while one is active, without the unique index the guarded write uses today
(sketch, not compiled):

```ts
// application/chat (new, sketch)
export const AskChat = Rpc.make('AskChat', { payload: { text: Schema.String }, success: Message })
export const ChatEntity = Entity.make('Chat', [AskChat]) // one instance per ChatId
```

![Entities by id on runners that share shards](patterns-book/figures/35-actor-model-a-generic.svg)

*Figure 35.3 — Effect Cluster, generic: one entity instance per id, one message at a time;
shards live on runners in an `EcsPool`, which agree on shard ownership through the cluster's
Postgres.*
![A guarded write vs a chat entity per ChatId](patterns-book/figures/35-actor-model-b-ours.svg)

*Figure 35.4 — In our app: today the active Run's unique index and guarded write decide a
race of two asks; a `ChatEntity` per `ChatId` would refuse the second ask in its mailbox, at
the price of always-on runners.*

- **Outcome.** "Chat busy" becomes the entity's sequential mailbox; the competing consumers of
  Chapter 12 stop racing on one Run.
- **Cost.** Long-running runners on ECS Fargate in a VPC, plus the cluster's own Postgres (an RDS
  instance; "A new RDS instance takes 10 to 15 minutes to create"): the end of scale-to-zero.
  Ties: `effect/cluster` (unstable), `@alchemy.run/effect-cluster` (not installed), ECS. floci
  emulates ECS and RDS, but a cluster on them locally is unverified; a Docker pool
  (`ClusterDocker.SwarmPool`, vendored `domain/effect-cluster.mdx`) is the documented local form.
- **Check.** p99 of an ask at peak; races on a Run (should be none by construction).
- **Label: don't** (Chapter 26): our load is the model's minutes, not the database's milliseconds.

### Orchestration-driven, as an Effect workflow on a durable Lambda

**The clean pattern.** A central orchestrator runs each business process as steps, tracks where
each one is, and recovers by retry or compensation (Chapter 26).

**From the source.** Alchemy hosts `effect/workflow` on Lambda durable functions:

```ts
// vendored website/src/content/docs/aws/compute/effect-workflows.mdx (alchemy 2.0.0-beta.88)
export class OrderWorkflows extends AWS.Lambda.WorkflowFunction<OrderWorkflows>()(
  "OrderWorkflows",
  { workflows: [PlaceOrder] },
) {}

export default OrderWorkflows.make(
  { main: import.meta.url, executionTimeout: "7 days" },
  PlaceOrderLive,
);
```

The guide calls each run "one durable execution of the function" and caps a run "up to a year"
(same file). The alternative, AWS Step Functions, is `StepFunctions.StateMachine` with an
Amazon States Language definition (`repos/alchemy/packages/aws/src/StepFunctions/StateMachine.ts`,
example "Invoke a Lambda Function").

**In our app.** Chapter 26 sketched the reply as a state machine; with Effect it stays TypeScript.
`ReplyChatService.reply` today:

```ts
// application/chat/services/reply-chat.service.ts:114-120
    const reply = Effect.fn('ReplyChatService.reply')(
      function* (where: ReplyChatWhere) {
        const started = yield* start(where)

        yield* answer(started).pipe(
          Effect.flatMap((answered) => complete(started, answered)),
          Effect.onError((cause) => failUnanswered(started, cause)),
```

The full sketch is in Chapter 38, "Saga and process manager".

- **Outcome.** Each step's result is stored; a worker that dies mid-reply resumes after its last
  finished step instead of failing the Run.
- **Cost.** See Chapter 38.
- **Label: don't** (Chapter 26): five steps, one transaction.

### Remember

- Our modular monolith is already Effect layers plus Alchemy Functions; a split is more Functions,
  not new tools.
- Space-based would arrive as Effect Cluster on ECS, at the price of always-on runners.
- Orchestration would arrive as an Effect workflow on a durable Lambda, not as Step Functions JSON.

## Chapter 36. Modularity and coupling

This chapter shows the tools that draw and hold module boundaries: services and layers for ports,
schemas for contracts, bindings for infrastructure, and a model layer as a plugin.

### Ports, adapters and the composition root

**The clean pattern.** The core declares what it needs (a port); an adapter implements it; one
place per process, the composition root, chooses the adapters (Chapters 1 and 2).

**From the source.** Effect: a service with a `layer` per implementation, chosen where the program
is run. Alchemy: a binding is an adapter generated from a resource; "you yield the resource and get
back a typed client" ([binding](https://alchemy.run/infrastructure-as-effects/binding/), vendored
`infrastructure-as-effects/binding.mdx`).

**In our app.** `RawQueue` is the port; its layers are the adapters, one per host:

```ts
// packages/aws/queue/raw-queue.ts:150-156
  static readonly layerSqsBinding = <R>(
    queues: Record.ReadonlyRecord<string, Effect.Effect<SqsQueue, never, R>>,
  ) =>
    Layer.effect(
      RawQueue,
      Effect.gen(function* () {
        const sendMessages = yield* Effect.all(Record.map(queues, (queue) => SendMessage(queue)))
```

The api's Lambda root picks it beside the database's binding:

```ts
// runtime/apps/api.app.ts:29-36
const ApiAppLambda = ApiApp.layer.pipe(
  Layer.provide([
    RawQueue.layerSqsBinding(AppMessageQueues),
    DatabaseClient.layerClientFromAurora(Database),
    Http.Platform,
    SecureCookieByStage,
  ]),
)
```

![A port with an SDK and a binding adapter](patterns-book/figures/36-binding-as-adapter-a-generic.svg)

*Figure 36.1 — A binding as an adapter, generic: the core declares a service; one layer
adapts an SDK client, another yields an Alchemy resource and gets back a typed client, with
the permission granted and the address read.*
![RawQueue and its two host adapters](patterns-book/figures/36-binding-as-adapter-b-ours.svg)

*Figure 36.2 — In our app: `RawQueue` is the port; the api's Lambda root provides
`layerSqsBinding`, one `SendMessage` binding per queue, and a process, where no binding
exists, provides `layerSqs`.*

- **Outcome.** One binding line grants the IAM permission, reads the address where the Function
  runs, and returns a client; the port keeps Alchemy out of the modules.
- **Cost.** The binding exists only inside an Alchemy runtime, so a process needs a second adapter
  (`layerSqs` over the SQS client). Ties: Alchemy's binding API (beta), confined to `runtime/` and
  `RawQueue`.
- **Check.** No module imports `@alchemy.run/*` (Biome's import rules, Chapter 8).
- **Label: applied.**

### Contracts: schemas on the wire

**The clean pattern.** A contract between parts is a published shape both sides validate; the
weaker the coupling it causes, the better (Chapter 4, "Contracts and stamp coupling").

**From the source.** Effect has three contract tools on one `Schema`: `Schema.TaggedClass` for a
message, `HttpApi` for REST, `Rpc`/`RpcGroup` for procedures; the RPC guide's rule is "Define
schemas outside the Function ... importable by both server and client" (vendored
`aws/apis/effect-rpc.mdx`).

**In our app.** The message's class is its contract and owns its queue:

```ts
// application/chat/infrastructure/chat-queue.messages.ts:19-23
export class UserMessageCreated extends QueueMessage<UserMessageCreated>()(
  'UserMessageCreated',
  ids,
  { name: 'user-message-created', ...replyDelivery },
) {}
```

and the codec on the wire is derived from it, never written by hand:

```ts
// packages/aws/queue/message-queue.ts:103-104
const buildCodec = (message: QueueMessageClass) =>
  Schema.fromJsonString(Schema.toCodecJson(message))
```

- **Outcome.** A field renamed in the class fails `tsc` at every sender and handler.
- **Cost.** The tag rides on the wire, so a rename strands messages in flight (decisions.md, Jobs
  as queue messages, "Cost"). Ties: Effect `Schema` (stable).
- **Check.** No hand-written JSON on a queue.
- **Label: applied** (Datatype Channel, Message Translator).

### The model as a plugin layer

**The clean pattern.** A core with extension points that plugins fill (microkernel, Chapter 28);
here, the language model provider.

**From the source.** Effect's `LanguageModel` is a service a provider layer fills, and
`ExecutionPlan` chains providers (`repos/effect/packages/effect/src/ExecutionPlan.ts`):

```ts
// repos/effect/ai-docs/src/71_ai/10_language-model.ts:7-10 (effect 4.2.0)
import { AnthropicClient, AnthropicLanguageModel } from "@effect/ai-anthropic"
import { OpenAiClient, OpenAiLanguageModel } from "@effect/ai-openai"
import { Config, Context, Effect, ExecutionPlan, Layer, Schema, Stream } from "effect"
import { AiError, LanguageModel, Model, type Response } from "effect/ai"
```

**In our app.** The assistant builds Anthropic's models itself, settings beside the prompts:

```ts
// application/chat/infrastructure/chat-assistant.llm.ts:117-124
    const replyModel = yield* AnthropicLanguageModel.make({
      model: models.replyModel,
      config: {
        system: ChatAssistantPrompt.reply,
        max_tokens: 16_000,
        cache_control: { type: 'ephemeral' },
      },
    })
```

The plugin form, and its cost (the prompts and settings move out), is Chapter 24's
"`ChatAssistant` over a `LanguageModel` layer". Alchemy adds Bedrock resources
(`repos/alchemy/packages/aws/src/Bedrock/`) for a provider inside AWS; Effect has a provider
package: `repos/effect/packages/ai/amazon-bedrock/package.json` names `@effect/ai-amazon-bedrock`
4.2.0 (vendored, not installed).

- **Outcome.** A second provider or a fallback (`ExecutionPlan`) without touching the assistant.
- **Cost.** Chapter 24's. Ties: `effect/ai` (unstable).
- **Check.** Files touched in `application/chat` when a provider is added.
- **Label: could.**

### Remember

- `Context.Service` plus a layer per host is our port and adapter; an Alchemy binding is one more
  adapter, kept in `runtime/` and `RawQueue`.
- `Schema` classes are the contracts; codecs are derived, never written.
- The model as a plugin is a `LanguageModel` layer; it waits for a second provider.

## Chapter 37. Data, transactions and messaging

This chapter covers where the data lives and how messages leave and arrive: Aurora and Effect SQL,
SQS with its dead-letter queues, the two "should" patterns (fan-out and the outbox), and the
AWS channels we do not use.

### The data at the centre: Aurora, `SqlClient`, `Model.Class`

**The clean pattern.** One operational database, each table written by one module, rows mapped to
models (Chapters 4 and 21).

**From the source.** Alchemy's Aurora resource is `RDS.Aurora`
(`repos/alchemy/packages/aws/src/RDS/Aurora.ts`); Effect's transaction is
`SqlClient.withTransaction` (`repos/effect/packages/effect/src/sql/SqlClient.ts`), and its model
is `Model.Class` (`repos/effect/packages/effect/src/schema/Model.ts`).

**In our app.** One transaction service over `SqlClient`:

```ts
// packages/db/db-transaction.ts:11-15
  make: Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    return {
      run: (self) =>
        sql.withTransaction(self).pipe(Effect.catchTag('SqlError', (error) => Effect.die(error))),
```

the models on `Model.Class`
([message.model.ts:20](../../application/chat/domain/message.model.ts#L20)),
Drizzle for queries (Chapter 21; [decisions.md](../knowledge/decisions.md) keeps it), and the
cluster declared by our template over `RDS.Aurora`
([aurora-database.template.ts:109](../../runtime/templates/aurora-database.template.ts#L109)).

- **Outcome.** Cross-module work is one local transaction (Chapter 5).
- **Cost.** Paid today: a VPC and an Aurora cluster per stage; floci's database certificate is not
  checked ([database.resource.ts:25-31](../../runtime/resources/database.resource.ts#L25-L31)).
  Ties: Aurora (RDS), Drizzle, `effect/sql` (unstable).
- **Label: applied.**

### Point-to-point queues, dead letters and retries: SQS

**The clean pattern.** One channel per message type, one consumer group each; a message that keeps
failing goes to a dead-letter channel; retries wait longer each time (Chapters 10 to 13).

**From the source.** Alchemy's consumer reports only the failed records:

```ts
// vendored website/src/content/docs/aws/messaging/sqs.mdx (alchemy 2.0.0-beta.88)
yield* AWS.SQS.consumeQueueMessages(Jobs, { batchSize: 10 }, (event) =>
  Effect.filter(
    event.Records,
    (record) =>
      handleJob(record.body).pipe(
        Effect.as(false),
        Effect.catchCause(() => Effect.succeed(true)),
      ),
    { concurrency: 4 },
  ).pipe(
```

**In our app.** The template declares a queue and its dead-letter queue from the message's class:

```ts
// runtime/templates/sqs-queue.template.ts:24-34
export const SQSQueue = <const Id extends string>(id: Id, delivery: QueueDelivery) => {
  const queue = Effect.gen(function* () {
    const deadLetter = yield* SQS.Queue(ResourceName.buildDeadLetter(id), {})
    return yield* SQS.Queue(id, {
      visibilityTimeout: delivery.visibilityTimeout,
      redrivePolicy: {
        deadLetterTargetArn: deadLetter.queueArn,
        maxReceiveCount: delivery.maxReceiveCount,
      },
    })
  })
```

and the process's poll retries a failed receive with an Effect `Schedule`:

```ts
// packages/aws/queue/raw-queue.ts:90-93
const receiveRetry = Schedule.min([
  Schedule.exponential('500 millis'),
  Schedule.spaced('5 seconds'),
])
```

![Retries, the dead-letter queue, redrive](patterns-book/figures/37-dead-letter-a-generic.svg)

*Figure 37.1 — Dead letter and redrive, generic: a failed record becomes visible again and
is retried; after `maxReceiveCount` receives it moves to the dead-letter queue, and a move
task sends it back.*
![Our queue, its dead-letter queue, no reader](patterns-book/figures/37-dead-letter-b-ours.svg)

*Figure 37.2 — In our app: `SQSQueue` builds each queue and its dead-letter queue from the
message class; nothing reads the dead-letter queue today, and `SQS.StartMessageMoveTask`
would be the reader.*

**The reader of the dead-letter queue** (Chapter 25, Question 3) has tools in the vendored source:
`SQS.StartMessageMoveTask` moves messages back from a dead-letter queue
(`repos/alchemy/packages/aws/src/SQS/StartMessageMoveTask.ts`), and `SQS.ListDeadLetterSourceQueues`
finds its sources; whether floci implements the move task is unverified.

**FIFO.** `SQS.Queue` takes `fifo: true` and `contentBasedDeduplication`
(`repos/alchemy/packages/aws/src/SQS/Queue.ts:138-158`). We need no order between messages: each
reply is keyed by its own Run, and the guarded write already settles duplicates. FIFO would also
cap throughput per message group. The book has no label for it; nothing here asks for one.

- **Outcome.** Each message type retries and dead-letters alone.
- **Cost.** Paid today: a queue, a dead-letter queue and a Lambda per message. Ties: SQS, Alchemy's
  `SQS.Queue` and `consumeQueueMessages`; our own poll loop (about 80 lines) for the process host.
- **Label: applied.**

### Publish-subscribe: SNS fan-out, EventBridge, or in-process `PubSub`

**The clean pattern.** One message, a copy to every subscriber, each with its own retries
(Chapter 23, **should**).

**From the source.** Three tools, three scopes. In process, Effect's `PubSub`:

```ts
// repos/effect/ai-docs/src/01_effect/07_pubsub/10_pubsub.ts (effect 4.2.0)
      const pubsub = yield* PubSub.bounded<OrderEvent>({
        capacity: 256,
```

Across processes, SNS with a queue per subscriber:

```ts
// repos/alchemy/packages/aws/src/SNS/Subscription.ts:76-87 (alchemy 2.0.0-beta.88)
 * **Example:** Fan Out a Topic to an SQS Queue
 * const topic = yield* SNS.Topic("Events");
 * const queue = yield* SQS.Queue("Notifications");
 *
 * const subscription = yield* Subscription("QueueSubscription", {
 *   topicArn: topic.topicArn,
 *   protocol: "sqs",
 *   endpoint: queue.queueArn,
```

Or an event bus with rules that route by content:

```ts
// vendored website/src/content/docs/aws/messaging/eventbridge.mdx (alchemy 2.0.0-beta.88)
yield* AWS.EventBridge.events(bus, { source: ["app.orders"] }).toQueue(audit);
```

**In our app.** Chapter 23 has the SNS sketch (runtime/templates/sns-topic.template.ts, new)
with a queue per listener. The choice between the three, for our app:

| Tool | Survives the api's crash | A listener's own DLQ | Routes by content | Fits a decision |
|---|---|---|---|---|
| `PubSub` | no | no | no | Observer: don't |
| SNS + SQS per listener | yes | yes | filter policy | **should** |
| EventBridge rule → SQS | yes | yes | yes | Router: don't |

![PubSub, SNS with queues, EventBridge rules](patterns-book/figures/37-fan-out-a-generic.svg)

*Figure 37.3 — Fan-out in three scopes: Effect's `PubSub` in one process, an SNS topic with
a queue per subscriber across processes, and an EventBridge bus routing by content.*
![The three fan-out tools rated for our app](patterns-book/figures/37-fan-out-b-ours.svg)

*Figure 37.4 — In our app: only SNS with a queue per listener survives the api's crash and
gives each listener its own dead-letter queue without routing by content; it is the should
of Chapter 23.*

- **Outcome.** A second listener of `UserMessageCreated` fails alone; the reply does not run again.
- **Cost.** A topic, and per listener a queue, a dead-letter queue and a Lambda. Ties: SNS. floci:
  Alchemy registers local providers for `SNS.Topic` and `SNS.Subscription` and its guide says "SNS
  subscriptions deliver"; delivery from SNS to SQS specifically is unverified.
- **Check.** A failing usage counter leaves the reply's Run `done`.
- **Label: should** (SNS); EventBridge and `PubSub`: don't (Chapter 25).

### The outbox: `PersistedQueue`, or a stream from the database

**The clean pattern.** Write the message to a table in the business transaction; a relay sends it
later (Chapter 23, **should**).

**From the source.** Effect 4.2.0 has a persisted queue whose own doc names this use:

> It is useful for durable handoffs, background jobs, outbox-style integrations, and work that
> should retry across fibers, process restarts, or multiple workers.

(`repos/effect/packages/effect/src/persistence/PersistedQueue.ts:1-9`; store over SQL:
`layerStoreSql`, `:2564`.) AWS's own form needs a database that emits changes: DynamoDB streams,
which Alchemy turns on as it subscribes a Function ("There's nothing to turn on first", vendored
`aws/messaging/dynamodb-streams.mdx`), or Aurora DSQL's CDC stream to Kinesis
(`repos/alchemy/packages/aws/src/DSQL/Stream.ts`). Aurora PostgreSQL has no Alchemy event source.

**In our app.** Today the send follows the commit:

```ts
// application/chat/services/ask-chat.service.ts:75-93 (trimmed)
      const { message, run } = yield* Effect.gen(function* () {
        // … messages.create, runs.create …
      }).pipe(transaction.run)
      // …
      const sent = yield* queue.send(event).pipe(failRunOnRefusal(run))
```

With `PersistedQueue` on our Postgres (sketch, not compiled; `outbox` and `OutboxRelay` are new):

```ts
// application/chat/services/ask-chat.service.ts (sketch)
const { message, run } = yield* Effect.gen(function* () {
  const message = yield* messages.create({ /* … */ })
  const run = yield* runs.create({ /* … */ })
  yield* outbox.offer(new UserMessageCreated({ /* … */ }))  // same SqlClient, same transaction
  return { message, run }
}).pipe(transaction.run)

// worker (sketch): the relay, one take per message, retried by the queue's own schedule
const OutboxRelay = outbox.take((event) => queue.send(event)).pipe(Effect.forever)
```

![A persisted queue with a relay, or a stream](patterns-book/figures/37-outbox-relay-a-generic.svg)

*Figure 37.5 — Outbox relay, generic: the business write and the offer commit in one
transaction and a relay sends each item later; on AWS the alternative is a change stream the
database emits.*
![AskChatService offering to an outbox, a relay](patterns-book/figures/37-outbox-relay-b-ours.svg)

*Figure 37.6 — In our app: `AskChatService` offers `UserMessageCreated` in the transaction
of the message and the Run, and a new `OutboxRelay` sends it; that `offer` joins our
transaction is unverified.*

- **Outcome.** A crash between commit and send loses nothing; the Run never stays `queued` for it.
- **Cost.** A table and its migrations (`layerMigrationsSql`), a relay that must run somewhere: a
  worker process, or a Lambda on `Scheduler.every` (a delay of up to one period);
  `effect/persistence` is unstable. Presumably `offer` joins our transaction, as both read the
  one `SqlClient` and `withTransaction` holds the connection for the fiber; unverified. The store's
  own `sql.withTransaction` (`PersistedQueue.ts:2109`) runs only inside `replaceExecuted`, the
  re-offer of a completed or failed id (`:2130`); a nested transaction is a savepoint
  (`SqlClient.ts:106`: "Retrying a nested transaction only retries its savepoint").
  The streams alternative means moving data to DynamoDB or DSQL: every data decision rewritten.
  Rewrites "Jobs as queue messages" either way.
- **Check.** Kill the api between commit and send in a test: the message arrives.
- **Label: should**, when the trigger of Chapter 23 appears.

### Claim check: S3 and bucket events

**The clean pattern.** Put a large payload in a store, send only a reference (EIP's Claim Check).
Chapter 10 covers it, and Appendix B labels it "applied (ids only)": our rule is that "a message
carries ids, never a user's text" (`packages/aws/queue/queue-message.ts:27`).

**From the source.**

```ts
// vendored website/src/content/docs/aws/messaging/s3-events.mdx (alchemy 2.0.0-beta.88)
    yield* AWS.S3.consumeBucketEvents(uploads, (stream) =>
      stream.pipe(Stream.runForEach((event) => Console.log(`${event.type}: ${event.key}`))),
    );
```

**In our app.** Our messages already carry ids and the database is the claim; the bucket's
attachments were removed (decisions.md › Attachments removed). A file upload would be the case:
the object's key in the message, the bytes in S3.

- **Outcome / Cost / Check.** Not applicable until files return. floci: S3 notifications fire per
  Alchemy's guide. **Label: applied (ids only)**, Chapter 10.

### Remember

- SQS with a dead-letter queue per message is used; `StartMessageMoveTask` is the tool for the
  missing dead-letter reader.
- Fan-out is SNS with a queue per listener; EventBridge and in-process `PubSub` stay rejected.
- The Effect-native outbox is `PersistedQueue` on our Postgres; whether it joins our transaction
  must be proved before it is chosen.

## Chapter 38. Long flows: workflows, sagas and schedules

This chapter covers the flows that outlive one handler: durable workflows, sagas with
compensation, process managers, and work that runs on a clock.

### Saga and process manager: `effect/workflow`

**The clean pattern.** A saga: local steps, each undone by a compensation if a later one fails. A
process manager: an explicit state of a process that decides the next step (Chapters 25 and 29).

**From the source.** Effect's workflow declares its payload and its idempotency key; each step is
an `Activity`, stored when it first completes:

```ts
// vendored website/src/content/docs/aws/compute/effect-workflows.mdx (alchemy 2.0.0-beta.88)
export const PlaceOrder = Workflow.make("PlaceOrder", {
  payload: { orderId: Schema.String },
  success: Schema.String,
  idempotencyKey: ({ orderId }) => orderId,
});
```

Compensation is one combinator:

> The compensation finalizer is called if the entire workflow fails, allowing you to perform
> cleanup or other actions based on the success value and the cause of the workflow failure.

(`Workflow.withCompensation`, `repos/effect/packages/effect/src/workflow/Workflow.ts:967-1000`; its
gotcha: "only registered for top-level effects in the workflow".) A process waits durably with
`DurableClock.sleep` and `DurableDeferred` (same folder). Alchemy's Domain builds its sagas on it:
"A saga is an Effect workflow" (vendored `domain/saga.mdx`).

**Three hosts for one workflow.**

| Host | Engine | Where | floci |
|---|---|---|---|
| `Lambda.WorkflowFunction` | Lambda durable functions | AWS | unverified |
| `ClusterWorkflowEngine.layer` | Effect Cluster | ECS + RDS | unverified |
| `WorkflowEngine.layerMemory` | memory, not durable | any process | n/a |

(`repos/alchemy/packages/aws/src/Lambda/WorkflowFunction.ts`;
`repos/effect/packages/effect/src/cluster/ClusterWorkflowEngine.ts:1308`;
`repos/effect/packages/effect/src/workflow/WorkflowEngine.ts:742`.)

**In our app.** The reply as a workflow keyed by its Run (sketch, not compiled; `ReplyWorkflow`,
`ReplyWorkflowLive`, `ReplyWorkflows` are new). `ReplyChatService` exposes only `{ reply }`
(`application/chat/services/reply-chat.service.ts:128`); `start`, `answer` and `complete` are local
constants in it (`:62`), so the service would have to expose them as new methods. The module uses
Effect's `toLayer` and imports nothing of Alchemy:

```ts
// application/chat (sketch)
export const ReplyWorkflow = Workflow.make('ReplyWorkflow', {
  payload: { chatId: ChatId, userId: UserId, messageId: MessageId },
  idempotencyKey: ({ messageId }) => messageId,
})

// replies.start, replies.answer, replies.complete: new methods of ReplyChatService
export const ReplyWorkflowLive = ReplyWorkflow.toLayer(
  Effect.fn(function* (where) {
    const replies = yield* ReplyChatService
    const started = yield* Activity.make({
      name: 'start', success: Run, execute: replies.start(where),
    })
    const answered = yield* Activity.make({
      name: 'answer', success: Answer, execute: replies.answer(started), // Answer: new
    })
    yield* Activity.make({ name: 'complete', execute: replies.complete(started, answered) })
  }),
)

// runtime/apps (sketch): the host, beside the worker's Functions
export class ReplyWorkflows extends Lambda.WorkflowFunction<ReplyWorkflows>()('reply-workflows', {
  workflows: [ReplyWorkflow],
}) {}

export default ReplyWorkflows.make({ main: import.meta.url }, ReplyWorkflowLive)
```

`ReplyWorkflow.toLayer` is Effect's (`repos/effect/packages/effect/src/workflow/Workflow.ts:142`);
the Alchemy part stays in `runtime/`. The default export is the form of the docs' "Host it in a
workflow function" (vendored `aws/compute/effect-workflows.mdx`). Alchemy's host type-checks that
every listed workflow is implemented through an `Implemented` marker that only its
`Workflows.layer` adds (`repos/alchemy/packages/alchemy/src/Workflows.ts:119`, `:167`), so the
runtime may have to add it; whether a bare `toLayer` layer compiles there is
unverified.

A saga appears only with the trigger Chapter 25 names, an external effect to undo; then the
step that commits it carries its undo, for example a paid action (new):
`chargeCredits.pipe(ReplyWorkflow.withCompensation((charge) => refund(charge)))`.

![A failed step runs compensations](patterns-book/figures/38-workflow-a-generic.svg)

*Figure 38.1 — Workflow, generic: `PlaceOrder` runs activities stored once; when `ShipOrder`
fails, the compensations run in reverse, `RefundCard` then `ReleaseStock`.*
![The reply today vs ReplyWorkflow](patterns-book/figures/38-workflow-b-ours.svg)

*Figure 38.2 — In our app: today a worker that dies after `start` leaves the Run to be failed;
as `ReplyWorkflow` on a `Lambda.WorkflowFunction`, the replay resumes at `answer`.*

- **Outcome.** A worker that dies mid-reply resumes after `start` instead of failing the Run;
  the Run's status keeps its meaning for the browser.
- **Cost.** The reply's uninterruptible start and its one transaction in `complete` become
  activities, each run once per execution; code outside an activity re-runs on replay and must be
  deterministic (`DurableFunctionImpl`'s doc, `repos/alchemy/packages/aws/src/Lambda/
  DurableFunction.ts`). The process host has no durable engine: `layerMemory` loses runs on a
  restart, so `MODE=dev` would differ from the Lambda. Ties: `effect/workflow` (unstable), Alchemy's
  `WorkflowFunction` (beta), AWS Lambda durable functions; Alchemy's own tests of it run on AWS,
  not floci (`repos/alchemy/packages/integration-tests/test/AWS/Lambda/WorkflowFunction.test.ts`).
- **Check.** Kill a worker after `start`: the reply completes on the next invocation.
- **Labels: saga don't** (revisit with an external effect to undo); **process manager don't** as
  a separate component (Chapter 29).

### Step Functions, for comparison

**From the source.**

```ts
// repos/alchemy/packages/aws/src/StepFunctions/StateMachine.ts:275-285 (alchemy 2.0.0-beta.88)
 * const machine = yield* StepFunctions.StateMachine("Pipeline", {
 *   definition: {
 *     StartAt: "Process",
 *     States: {
 *       Process: {
 *         Type: "Task",
 *         Resource: fn.functionArn,
 *         End: true,
```

- **Outcome.** Each execution's history in the AWS console; retries as configuration.
- **Cost.** State passed between steps as JSON outside `Schema`, a definition language beside
  TypeScript, a Lambda per step. floci: the resource has a local provider; running Task states
  that invoke a local Lambda is unverified.
- **Label: don't**, as orchestration-driven (Chapter 26); the Effect workflow above is the
  Effect-native form of the same idea.

### Work on a clock: `Scheduler`, `ClusterCron`, `Schedule`

**The clean pattern.** A job that runs at a time or every period, once across all instances; the
"sweep of active Runs" the roadmap names as an alternative to the outbox (Chapter 25, Question 2).

**From the source.**

```ts
// vendored website/src/content/docs/aws/messaging/eventbridge.mdx (alchemy 2.0.0-beta.88)
const report = yield* Report;
yield* AWS.Scheduler.every("5 minutes").toLambda(report);
```

On a cluster, `ClusterCron.make({ name, cron, execute })` and `Singleton.make(name, run)` run once
across runners (`repos/effect/packages/effect/src/cluster/ClusterCron.ts:91`,
`Singleton.ts:48`); in a process, `Effect.repeat` with a `Schedule`.

**In our app.** Nothing runs on a clock today. A sweep would be one Function (sketch, new names):
`yield* AWS.Scheduler.every('1 minute').toLambda(RunSweepFunction)`, reading active Runs.

- **Outcome.** A stuck Run is settled without a person.
- **Cost.** A Function and a schedule; the owner refused a rule by a Run's age, which narrows what
  the sweep may decide (Chapter 23). floci: `Scheduler.Schedule` has a local provider and fires per
  Alchemy's guide.
- **Label: —** (the roadmap's option, not a book pattern).

### Remember

- Saga, process manager and orchestration all map to `effect/workflow`; Alchemy hosts it on Lambda
  durable functions or on Effect Cluster.
- The workflow's cost here is determinism on replay and a process host with no durable engine.
- A schedule is `Scheduler.every` on AWS, `ClusterCron` on a cluster.

## Chapter 39. Domain modelling

This chapter compares our domain code with Alchemy's Domain framework and with Effect's event log,
the two tools that would carry event sourcing and CQRS.

### Our models, and Alchemy's Domain

**The clean pattern.** Aggregates that decide commands and emit events; views and projections that
answer reads; policies that react (Chapters 6 and 29).

**From the source.** Alchemy's Domain splits `decide` from `evolve`:

```ts
// vendored website/src/content/docs/domain/index.mdx (alchemy 2.0.0-beta.88)
decide: {
  DepositMoney: (account, cmd) =>
    account._tag !== "Open"
      ? new NotOpen()
      : [new MoneyDeposited({ amount: cmd.amount, balanceAfter: account.balance + cmd.amount })],
},
```

and "Keeping `evolve` separate from `decide` is what lets the state be derived from events"
(vendored `domain/aggregate.mdx`). It runs "on Cloudflare, Rivet or Effect Cluster"
([domain](https://alchemy.run/domain/)); its `AWS` export holds only a key store and KMS wrapping
(`repos/alchemy/packages/domain/src/AWS/index.ts`), not a host.

**In our app.** The Run's moves are pure functions over a row; the service writes the result:

```ts
// application/chat/services/reply-chat.service.ts:62-68
    const start = Effect.fnUntraced(function* (where: ReplyChatWhere) {
      const active = yield* runs.getOne({ ...where, status: activeRunStatuses })
      const queued = yield* RunPolicy.ensureUnstarted(active).pipe(
        Effect.onError((cause) => failUnanswered(active, cause)),
      )

      return yield* runs.update(queued, yield* RunMove.start(queued))
```

`RunMove.start` is our `decide`; `runs.update` writes state, not an event, so there is no
`evolve`.

![decide and evolve](patterns-book/figures/39-decide-evolve-a-generic.svg)

*Figure 39.1 — The decide and evolve pattern, generic: `decide` turns a command into events or
an error; the events are appended, and `evolve` folds them into the state.*
![RunMove.start: a row vs an event](patterns-book/figures/39-decide-evolve-b-ours.svg)

*Figure 39.2 — In our app: `RunMove.start` is our `decide`, and `runs.update` overwrites the row;
with Alchemy's Domain it would return `RunStarted`, folded by `evolve` on a non-Lambda host.*

- **Outcome.** Every Run's history kept; stories test the model in memory ("given this history,
  when this command, then these events").
- **Cost.** A new framework (not installed), event-sourced storage, and a host we do not run:
  Effect Cluster on ECS, Cloudflare or Rivet. Every data decision rewritten (Chapter 29). Ties:
  `@alchemy.run/domain` (beta), `effect/cluster`.
- **Check.** "Why did this reply fail twice?" answered from the stream alone.
- **Label: don't** (event sourcing and CQRS, Chapter 29).

### Effect's event log

**From the source.** `effect/eventlog` is a local-first journal:

> Writers send typed payloads through a client; the matching handler runs first, and the journal
> entry is committed only after the handler succeeds.

(`repos/effect/packages/effect/src/eventlog/EventLog.ts:1-8`; groups by `EventGroup.empty.add`,
handlers by `EventLog.group`; a SQL journal in `SqlEventJournal.ts`.) Its remotes, encryption and
compaction serve replicas on devices, not a server-side event store.

- **In our app.** It would fit a web client that works offline and syncs, which we do not have.
- **Label: don't** (as event sourcing, Chapter 29).

### Remember

- Our Run is a state row moved by pure functions; Alchemy's Domain is the event-sourced form of
  the same model, hosted outside Lambda.
- `effect/eventlog` is a sync journal for clients, not our event store.

## Chapter 40. Quality attributes

This chapter maps each quality attribute of Chapter 31 to the tool that serves it and says what we
already use.

### Availability and recovery

- **Effect.** `Schedule` for retries ([llm-call.ts:32-37](../../kernel/llm/llm-call.ts#L32-L37),
  the model's call honouring `retryAfter`); `Effect.uninterruptible` around a Run's start.
- **Alchemy / AWS.** A dead-letter queue per message; `SQS.StartMessageMoveTask` to redrive.
- **Missing.** No reader of the dead-letter queues (Chapter 13); the durable workflow of Chapter
  38 would remove a class of stuck Runs.

### Scalability and performance

- **Effect.** In a process, `Semaphore` and `FiberSet` bound the batches in flight
  ([raw-queue.ts:72-78](../../packages/aws/queue/raw-queue.ts#L72-L78)).
- **Alchemy / AWS.** Lambda scales per queue; Aurora Serverless v2 from 0 to 4 ACUs
  ([database.resource.ts:16-19](../../runtime/resources/database.resource.ts#L16-L19)).
- **Not needed.** Effect Cluster's sharding and RDS Proxy (`RDS.DBProxy`): no load calls for them.

### Security

**From the source.** "Each binding grants one permission and returns a client that can only make
that call" ([alchemy.run](https://alchemy.run/)).

- **In our app.** The api's Lambda gets `sqs:SendMessage` on its three queues only, by binding
  (`RawQueue.layerSqsBinding`).
- **Could.** A rate limit before the api runs: Effect's `RateLimiter` needs a shared store (memory
  or Redis, `repos/effect/packages/effect/src/persistence/RateLimiter.ts:1-9`); at the edge,
  `CloudFront.Function` on the Router's distribution. Both answer Chapter 27's "full API gateway"
  (could). Ties: Redis (ElastiCache, which floci emulates) or CloudFront Functions.

![Checks on the request path](patterns-book/figures/40-edge-checks-a-generic.svg)

*Figure 40.1 — Edge checks, generic: an edge function and a gateway reject a request before the
service; a per-client rate limit needs a store every instance shares.*
![Our checks and the rate limits to add](patterns-book/figures/40-edge-checks-b-ours.svg)

*Figure 40.2 — In our app: the Router routes only, the api checks identity, the binding allows
`sqs:SendMessage` on three queues; a rate limit could sit at the edge or in the api.*

### Observability

**From the source.** "Use `Effect.fn("name")` when the function should create a tracing span"
(`repos/effect/ai-docs/src/01_effect/01_basics/02_effect-fn.ts:8-9`). Alchemy: "OpenTelemetry is
built into every runtime — exporters are Layers" (vendored
`infrastructure-as-effects/telemetry.mdx`).

- **In our app.** 71 `Effect.fn('…')` spans in `application`, `kernel`, `packages` and `apps`
  (`grep -rn "Effect.fn('"`); no exporter layer is installed (no match for `Otlp` or
  `effect/observability`), so spans end in logs only.
- **Could.** An exporter layer at each root; `ErrorReporter.ignore` with the first reporter
  (Chapter 24).

### Testability and local parity

- **Effect.** A layer per test (`Transaction.layerTest`,
  [db-transaction.ts:22](../../packages/db/db-transaction.ts#L22));
  `WorkflowEngine.layerMemory` and the cluster's `TestRunner.layer` would test workflows and
  entities in memory.
- **Alchemy.** floci for the whole stack, and `Test.make({ dev: true })` to deploy a test's stack to
  it (vendored `aws/local-development.mdx`, "Test against the local stack").
- **Cost to watch.** Each tool this part adds widens the gap between floci and AWS: durable
  Lambdas and ECS-hosted clusters are the two whose run on floci is unverified.

### Remember

- Retries, dead letters and least-privilege bindings are in place; a dead-letter reader is not.
- Spans exist on every service method; nothing exports them.
- Every new AWS tool should be checked on floci before it is chosen.

## Chapter 41. Governance

This chapter shows how the tools turn decisions into checks, the guide's fitness functions
(Chapter 8).

**From the source.** Alchemy checks a workflow host against its implementations at compile time:
"The Layer must implement every workflow the function lists: leaving one out is a type error"
(vendored `aws/compute/effect-workflows.mdx`); its type is `ImplementsAll`
(`repos/alchemy/packages/aws/src/Lambda/WorkflowFunction.ts:52-54`).

**In our app.** The same idea, written by us for queues:

```ts
// packages/aws/queue/message-queue.ts:85-97 (trimmed)
type OnePerMessage<
  L extends ReadonlyArray<QueueMessageClass>,
  H extends ReadonlyArray<AnyHandler>,
> = H &
  ([Exclude<L[number], HandledMessage<H>>] extends [never]
    ? unknown
    : { readonly missing: Exclude<L[number], HandledMessage<H>> }) &
```

Alchemy's stages ("isolated instances of a Stack", vendored `environments/stages.mdx`) give each
worktree its own stage, which the repo's worktree rules build on.

- **Outcome.** A decision broken by code fails `tsc`, not review.
- **Cost.** Type-level checks cost compile time and readable errors; ties: none new.
- **Check.** `make check` fails on a message without a handler.
- **Label: applied** (fitness functions as configuration and types, Chapter 8).

### Remember

- Both Alchemy and our queue package encode "every listed thing has an implementation" in types.
- A stage per worktree is Alchemy's; keeping each worktree's floci state apart is ours.

## Chapter 42. Which tool, for each should and could

This chapter picks one tool for each pattern the book labels should or could, Effect-native first,
and gives its cost.

- **Publish-Subscribe (should)**: `SNS.Topic` + `SQSQueue` per listener. Why: no Effect tool crosses
  processes durably; keeps each listener's DLQ. Cost: a topic, queue, DLQ, Lambda each.
- **Transactional Outbox (should)**: `PersistedQueue` with `layerStoreSql`. Why: Effect-native, on
  our Postgres, no data move. Cost: unstable module; joins the transaction unproved.
- **`LanguageModel` layer (could)**: `effect/ai` `LanguageModel`, `ExecutionPlan`. Why:
  Effect-native; a fallback is one plan. Cost: prompts and settings move out.
- **`ErrorReporter.ignore` (could)**: `ErrorReporter` (`effect`). Why: core module. Cost: none until
  a reporter exists.
- **Process event source (could)**: Alchemy `SQSQueueEventSource`. Why: deletes our poll loop. Cost:
  waits on two blockers: Alchemy's receive loop dies on a failed receive (A13, marked "drop" in
  the inventory, no fix tracked), and the worker's process is not a host Alchemy runs (Chapter 24).
- **Request-Reply, streaming (could)**: a streamed `HttpServerResponse.stream` keyed by the Run
  (`effect/http`; fitting it into our `HttpApi` endpoint is unverified). Why: Effect-native, same
  api. Cost: a long-lived response per Run on a Lambda Function URL.
- **Traits checked by a decision model (could)**: `effect/ai` `DecisionModel`. Why: Effect-native.
  Cost: a second provider, as the vendored Effect has no Anthropic one (Chapter 24).
- **`GitHub.Secrets` (could)**: Alchemy's `@alchemy.run/github` package (vendored
  `repos/alchemy/packages/github/`). Why: the stack writes CI secrets. Cost: one more stack.
- **The bucket as a template instance (could)**: an `S3Bucket` template over `S3.Bucket`. Why: our
  template pattern. Cost: a pass-through until a second bucket.
- **Service-based split (partly, by role; by capability could)**: a `Lambda.Function` per
  capability. Why: same layers, one more root. Cost: cold starts, routes by path.
- **API gateway checks (could)**: `RateLimiter` in the api first. Why: Effect-native, testable.
  Cost: a shared store (Redis).
- **BFF (could)**: `HttpApi` client in the web server. Why: Effect-native; one contract. Cost: a
  second contract to keep.
- **Strangler fig (could)**: `Website.Router` routes. Why: already our edge. Cost: two
  implementations meanwhile.
- **Data product (could)**: SQL view + `Scheduler.every` export. Why: no new service. Cost: a schema
  promise.
- **Durable reply (no label)**: `effect/workflow` on `WorkflowFunction`. Why: Effect-native
  durability. Cost: unstable, durable Lambda, no floci proof.

![Effect-native or a cloud binding](patterns-book/figures/42-tool-choice-a-generic.svg)

*Figure 42.1 — Tool choice, generic: work that stays in one process or database takes an
Effect-native module; work that crosses processes, a cloud service through a binding.*
![A tool for each should and could](patterns-book/figures/42-tool-choice-b-ours.svg)

*Figure 42.2 — In our app: the tool for each should and could, Effect-native or AWS through
Alchemy, and whether floci runs it; the streamed and the durable reply are unproved.*

**Why Effect-native first.** The owner prefers `effect`/`@effect/*` over third-party tools; an
Effect module keeps the contract in `Schema`, the wiring in layers, and the tests in memory. The
exception is anything that must survive the process: there the tool is AWS (SNS, SQS, Aurora),
reached through an Alchemy binding behind one of our ports, so the lock-in stays in `runtime/` and
`packages/aws/`.

**What each pick couples us to.**

- **Unstable Effect modules** (`effect/workflow`, `effect/persistence`, `effect/cluster`,
  `effect/ai`): a minor release may break them; pin exact versions, as the catalog already does.
- **Alchemy beta**: `WorkflowFunction`, bindings and event sources may change between betas;
  our code already carries Alchemy workarounds (`WORKAROUND(alchemy-run/alchemy#…)` in
  `runtime/apps/api.app.ts`).
- **AWS**: SNS, SQS, Aurora and Lambda durable functions have no drop-in elsewhere; Effect
  workflows and Alchemy Domain also run on Cloudflare, which the app does not use.
- **floci**: every pick but the durable workflow has a local provider; that one needs proof first.


### Unverified points

1. Whether floci runs Lambda durable executions, so `WorkflowFunction` works under `alchemy dev`
   (Alchemy's local Function provider handles `durableConfig`; its workflow tests run on AWS).
2. Whether floci delivers SNS to SQS, and runs Step Functions Task states that invoke a local
   Lambda; and whether it implements `StartMessageMoveTask` and FIFO queues.
3. Whether an Effect Cluster on `ClusterAWS.EcsPool` runs on floci (ECS and RDS are emulated).
4. Whether `PersistedQueue.offer` over `layerStoreSql` joins the caller's `SqlClient`
   transaction (presumably yes).
5. Whether the live alchemy.run pages describe a release later than beta.88.

### Remember

- Fan-out: SNS. Outbox: `PersistedQueue` on Postgres, once its transaction is proved.
- Effect-native wherever the work stays in one process or one database; AWS through a binding
  where it must cross processes.
- The durable workflow is the most valuable unlabelled tool, and the least proved locally.


---

# Appendix A. Glossary

The words this book uses, the field each comes from, and what each must not be confused with. The
repo's own glossary, [glossary.md](../knowledge/glossary.md), wins where they differ.

| Term | Field | Meaning here | Not to confuse with | Source |
|---|---|---|---|---|
| 4+1 | documentation | four views (logical, development, process, physical) tied together by scenarios | C4 (zoom levels of one diagram family) | [guide](https://software-architecture-guild.com/guide/architecture/documentation/producing-architectural-models/#using-architecture-frameworks-for-consistency) |
| Activity | Effect | a named step of a workflow whose result is stored once | an Effect activity in general | `effect/workflow/Activity.ts` |
| Adapter (GoF) | design patterns | an object or `Layer` that makes one interface usable through another | the glossary's *adapter*, an implementation of a domain port (none exists today) | [refactoring.guru](https://refactoring.guru/design-patterns/adapter) |
| Aggregate | DDD | a cluster with one consistency boundary, changed only through its root; our Run with `RunMove` comes close | a database transaction; an aggregate root's class (our models hold no members) | [guide](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/) |
| Anti-corruption layer | DDD | a translator that keeps an upstream model out of ours: `ChatAssistant` before Anthropic's types | an Adapter in general (an ACL is one, at a model's edge) | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| API gateway | architecture | the single entry point that routes, and may check and combine, client requests; our CloudFront Router routes only | AWS's API Gateway product; an ACL | [microservices.io](https://microservices.io/patterns/apigateway.html) |
| arc42 | documentation | a twelve-section template for architecture documentation | C4 (diagrams, not a document template) | [arc42.org](https://arc42.org/overview) |
| Architecture decision record (ADR) | architecture | one recorded decision with its context, consequences and alternatives: an entry of `decisions.md` | a ticket's lab notes; an ADR folder (banned here) | [guide](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/) |
| Architecture style | architecture | a named macro-structure (modular monolith, layered, event-driven) that constrains how parts are organised | a pattern (smaller, local); a framework | [guide](https://software-architecture-guild.com/guide/architecture/styles/foundations/) |
| Backends for frontends (BFF) | architecture | a backend per kind of client, shaped for its screens | an API gateway shared by all clients | [Azure](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends) |
| Binding | Alchemy | one line that grants a permission and returns a typed client | a value bound in code | [alchemy.run](https://alchemy.run/infrastructure-as-effects/binding/) |
| C4 model | documentation | diagrams at four zoom levels: context, containers, components, code | a container in Docker's sense (C4's is a deployable or a store) | [c4model.com](https://c4model.com/) |
| Change data capture (CDC) | data | a stream of a database's committed changes | an event a service publishes | DynamoDB / DSQL streams |
| Channel Adapter | messaging | code that connects the app to a messaging system: `RawQueue`'s layers | a GoF adapter in general (it is one, specialised to a channel) | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ChannelAdapter.html) |
| Choreography | architecture | a workflow driven by events, each listener doing its part: our reply and title | orchestration; Effect's fibers | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/) |
| Claim check | EIP | send a reference; keep the payload in a store | a receipt | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/StoreInLibrary.html) |
| Composition root | architecture | the one place an app's object graph is assembled: `<App>App.layer*`, `runtime/apps/*.app.ts`, `runtime/app.stack.ts` | a module's `index.ts` entry | [Seemann](https://blog.ploeh.dk/2011/07/28/CompositionRoot/) |
| Conformist | DDD | downstream adopts upstream's model as it is: our use of SQS's and Alchemy's models | an Anti-corruption layer (which translates instead) | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| Consumer | messaging, this repo | `QueueMessageConsumer`: decodes each record, runs the handler, reports failures | a *handler* (the domain code it runs) | [message-queue.ts](../../packages/aws/queue/message-queue.ts) |
| Context map | DDD | the relationships between bounded contexts and the teams behind them | a module dependency graph | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| Coupling strength, distance, volatility | architecture | how much knowledge crosses a boundary, how far it travels, how often it changes | cohesion; a dependency count | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/) |
| CQRS | architecture | separate models for writes and reads | event sourcing (often paired, not required) | [guide](https://software-architecture-guild.com/guide/architecture/domains/bounded-contexts/) |
| Data ownership | architecture | one writer per dataset; here a rule has one owner while records are open | a database schema per module (we have one data layer) | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/) |
| Data product | data | a curated dataset a domain publishes for analysis | a table read by hand | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/managing-analytical-data/) |
| Dead-letter queue | AWS, messaging | the queue SQS moves a message to after `maxReceiveCount` failed deliveries | an invalid-message channel (we have none separate) | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DeadLetterChannel.html) |
| Durable function | AWS | a Lambda whose steps are checkpointed and replayed | a Lambda with retries | `Lambda/DurableFunction.ts` |
| Effect Cluster | Effect | entities by id on runners that share shards via Postgres | an ECS or Aurora cluster | `effect/cluster`, [alchemy.run/cluster](https://alchemy.run/cluster/) |
| Entity | Effect Cluster | one addressable instance per id, one message at a time | a database entity | `cluster/Entity.ts` |
| Event | this repo, messaging | a queue message stating a fact, `<Object><PastVerb>`; every chat message today | SQS's event (`SqsEvent`, the batch a Lambda receives); a DOM event | [glossary.md](../knowledge/glossary.md) |
| Event source | Alchemy | a binding that invokes a Function when a resource changes | event sourcing | `event-sources.mdx` |
| Event sourcing | architecture | storing every change as an event and rebuilding state from the stream | an event-driven style (events between parts, state still in rows) | [guide](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/) |
| EventStorming | DDD | a workshop that maps a process as events, commands, actors and policies | our queue messages (a few of its events) | [guide](https://software-architecture-guild.com/guide/architecture/domains/discovering-domains-and-contexts/) |
| Fitness function | architecture | an executable check of an architecture characteristic; here Biome, the linker and `tsc` | a unit test of behaviour; an architecture test written as code (none here) | [guide](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/) |
| floci | tooling | the AWS emulator `alchemy dev` runs (Alchemy's fork) | LocalStack | `aws/local-development.mdx` |
| Flow metrics | validation | deployment frequency, lead time, change failure rate, time to restore | test coverage | [guide](https://software-architecture-guild.com/guide/architecture/validation/architecture-metrics/) |
| Gateway | PoEAA | an object that hides an external system behind the app's words: `ChatAssistant` | Messaging Gateway (a gateway to a messaging system) | [PoEAA](https://martinfowler.com/eaaCatalog/gateway.html) |
| Goal–Question–Metric | validation | metrics derived from questions about a goal | a dashboard of what a tool measures | [guide](https://software-architecture-guild.com/guide/architecture/validation/measuring-system-qualities/) |
| Handler | this repo | code that ends one request or one queue message: `<Message>Handler.handle` | a *consumer* (the plumbing that calls it) | [glossary.md](../knowledge/glossary.md) |
| Host | this repo | where an app runs: a process (Bun) or a Lambda | a network host name | [architecture.md](../knowledge/architecture.md) |
| Idempotent | messaging | safe to receive or run more than once with the same outcome | free to run twice (a duplicate title still pays for a model call) | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html) |
| Job | this repo, messaging | a queue message asking for work, `<Verb><Object>`, a command; none today | a CI job; a Run | [glossary.md](../knowledge/glossary.md) |
| Layer | Effect | the value that builds a service from its dependencies | a module's layer (`domain/`, `services/`, `infrastructure/`); the data ring | [glossary.md](../knowledge/glossary.md) |
| Leaf | this repo | a service of ours with none of ours below it, reaching outside the process | a tree's leaf node | [glossary.md](../knowledge/glossary.md) |
| Messaging Gateway | messaging | `MessageQueue.of(list)`: a typed `send` that hides the queue | PoEAA Gateway (general) | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingGateway.html) |
| Microkernel | architecture | a small core with plugins at extension points | the repo's `kernel/` folder | [guide](https://software-architecture-guild.com/guide/architecture/styles/microkernel-monolith/) |
| Microservices | architecture | independently deployable services, each owning its data | our three processes over one database (service-based) | [guide](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/) |
| Mode | this repo | how a worktree's stage runs the apps: `dev`, `local`, `stack` | a stage's *kind*; Alchemy's provider mode (`local`, `live`) | [config-stage.ts](../../kernel/config/config-stage.ts) |
| Modular monolith | architecture | one codebase cut into modules by capability, each behind a contract | a monolith without boundaries; microservices | [guide](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/) |
| Open host service, published language | DDD | an upstream's public contract made for integration | an internal API | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| Orchestration | architecture | a workflow one coordinator runs step by step: our use cases | choreography; the orchestration-driven style | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/) |
| Partnership | DDD | two contexts whose teams coordinate changes and releases together: `chat` and `identity` | Customer–supplier (one side leads) | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| `PersistedQueue` | Effect | a queue stored in memory, SQL or Redis, at-least-once | `Queue` (in memory) | `persistence/PersistedQueue.ts` |
| Pipeline (pipes and filters) | architecture | stages that each do one job and pass typed data on | a CI pipeline | [guide](https://software-architecture-guild.com/guide/architecture/styles/pipeline-monolith/) |
| Port (Cockburn) | architecture | a contract at the app's boundary that adapters implement; here, the leaves an app's layer leaves open | the glossary's *port* (a `.port.ts` in `domain/`, none today); a TCP port | [Cockburn](https://alistair.cockburn.us/hexagonal-architecture/) |
| Process manager | architecture | a component holding a process's state and deciding its next step | a saga (linear, no branching) | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| Quality attribute scenario | architecture | a stimulus, an environment and a measurable response for one quality | a decision's Why line (prose, no measure) | [guide](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/) |
| Queue message | this repo | a class on `QueueMessage`, a schema plus its one queue | a chat *message* (the user's or the assistant's text) | [glossary.md](../knowledge/glossary.md) |
| Registry | PoEAA | a well-known object to find shared things: `AppQueueMessages` (static) | the talk's registering layers (filled at run time) | [PoEAA](https://martinfowler.com/eaaCatalog/registry.html) |
| Repository | PoEAA, this repo | one store's access, one verb each over a typed `where`: `ChatRepository` | a domain service (`ChatService`, which owns the model) | [PoEAA](https://martinfowler.com/eaaCatalog/repository.html) |
| Risk storming | validation | marking risks on architecture diagrams together, by likelihood and impact | a pre-mortem (imagined failure, no diagram) | [riskstorming.com](https://riskstorming.com/) |
| Run | this repo | the record of the work of answering one user message | the verb *run*; a *job* | [glossary.md](../knowledge/glossary.md) |
| Runner, pool | Effect Cluster | a process holding shards; a group of runners | a CI runner | `cluster/` |
| Saga | architecture | local transactions in sequence with compensations | a database transaction; Redux-saga | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/) |
| Separate ways | DDD | two contexts that do not integrate and each solve their need alone | a module with no dependency by accident | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| Service | Effect | a `Context.Service`: a typed key and the shape it provides | a *domain service* (one kind of service); a microservice | [effect services rule](../../.claude/rules/effect/services.md) |
| Service factory | the talk | a function that returns a service or schema class with statics attached | GoF Factory Method (needs a subclass override) | [talk, 0:00](https://youtu.be/_tSGby_q890?t=0) |
| Service mesh, sidecar | operations | a companion process per service, wired by a control plane, for operational policy | a shared library | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/) |
| Service-based architecture | architecture | a few coarse services, often over a shared database | microservices | [guide](https://software-architecture-guild.com/guide/architecture/styles/service-based/) |
| Shared kernel | DDD | a small slice of model two contexts share: `user`'s contract, `packages/*` | the repo's `kernel/` folder as a whole (wider than a DDD shared kernel) | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) |
| Sink | Alchemy | a binding for writing, as an Effect `Sink` | a log sink | `sinks.mdx` |
| Space-based architecture | architecture | hot state in an in-memory grid, persisted asynchronously | a cache in front of a database | [guide](https://software-architecture-guild.com/guide/architecture/styles/space-based/) |
| Stage | Alchemy | one copy of the stack: a worktree's (`dev` kind) or `prod`/`pr-<n>` (`deploy` kind) | a pipeline stage in CI | [config-stage.ts](../../kernel/config/config-stage.ts) |
| Stamp coupling | architecture | a consumer handed a whole structure where it needs a few fields | a contract (a stamp is a bad one) | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/) |
| Strangler fig | migration | replacing a system gradually, route by route | a rewrite | [martinfowler.com](https://martinfowler.com/bliki/StranglerFigApplication.html) |
| Strategy | GoF | one of interchangeable behaviours picked at run time; here a row of a `*ByKind` table | a configuration value (a row that is a plain value) | [refactoring.guru](https://refactoring.guru/design-patterns/strategy) |
| Subdomain (core, supporting, generic) | DDD | a part of the business by its value: `chat` core, `identity` generic by the guide's kinds | a module (code); a bounded context (a model) | [guide](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/) |
| Template | this repo | a class factory for a kind of resource in `runtime/templates/` (`SQSQueue`) | the e2e's template database; the whole repo ("the template") | [glossary.md](../knowledge/glossary.md) |
| Trait | the talk, traits.sh | a natural-language requirement about code, with subject, applicability and purpose | a TypeScript or Rust trait | [traits.sh](https://traits.sh/) |
| Transaction | this repo | `Transaction.run`: one database transaction around explicit writes | a Unit of Work (tracks changed objects) | [db-transaction.ts](../../packages/db/db-transaction.ts) |
| Ubiquitous language | DDD | one meaning per term, one term per meaning: `glossary.md` | a naming style guide alone | [guide](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/) |
| Visibility timeout | AWS | how long a received message stays hidden from other receivers | a Lambda timeout (ours is a minute below it) | [chat-queue.messages.ts](../../application/chat/infrastructure/chat-queue.messages.ts) |
| Workflow | Effect | a durable process of activities, keyed by an idempotency key | a CI workflow | `effect/workflow/Workflow.ts` |

# Appendix B. Pattern index

Every pattern the book discusses, its catalog entry, and where it lives in our code. **Status**:
applied, partly, should, could, don't.

| Pattern | Catalog | Status | Our code, or why not | Chapter |
|---|---|---|---|---|
| Modular monolith | [guide](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/) | applied, with four recorded departures | [architecture.md](../knowledge/architecture.md#the-three-rings), [decisions.md](../knowledge/decisions.md) | 3 |
| Layered monolith | [guide](https://software-architecture-guild.com/guide/architecture/styles/layered-monolith/) | applied (inside each module, and as the rings) | a module's `domain/`, `services/`, `infrastructure/` | 3 |
| Event-driven style | [guide](https://software-architecture-guild.com/guide/architecture/styles/event-driven/) | partly (events and idempotent consumers; no outbox) | Part III | 3 |
| Data ownership, one writer | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/) | departed: records open, rules called | [decisions.md](../knowledge/decisions.md#records-open-rules-called) | 4 |
| Deep modules | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/) | applied | [repositories.md](../../.claude/rules/drizzle/repositories.md), [minimal.md](../../.claude/rules/design/minimal.md) | 4 |
| Balancing coupling | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/) | applied (ids-only messages; use cases in one process) | Chapter 4 | 4 |
| Contracts, no stamp coupling | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/) | applied | [chat/contract/index.ts](../../application/chat/contract/index.ts) | 4 |
| Shared kernel | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) | applied (`user`'s contract, `packages/*`); `kernel/data` wider | `packages/`, `kernel/` | 4 |
| Transactions local to a module | [guide](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/) | departed: one transaction per use case | [decisions.md](../knowledge/decisions.md#use-cases-above-the-modules) | 5 |
| Orchestration and choreography | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/) | applied (use cases; events) | [ask-chat.use-case.ts](../../application/use-cases/chat/ask-chat.use-case.ts) | 5 |
| Outbox | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) | **should** (as Transactional Outbox) | — | 5, 23 |
| Trade-off: publish-subscribe vs point-to-point | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/) | point-to-point chosen; fan-out **should** with a second listener | [chat-queue.messages.ts](../../application/chat/infrastructure/chat-queue.messages.ts) | 5, 23 |
| Ubiquitous language | [guide](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/) | applied | [glossary.md](../knowledge/glossary.md) | 6 |
| Core, supporting, generic subdomains | [guide](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/) | could (label the modules) | — | 6 |
| Aggregates, domain events, repositories | [guide](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/) | partly (Run and `RunMove`; models hold no members; typed `where`) | [run-move.ts](../../application/chat/domain/run-move.ts) | 6 |
| Anti-corruption layer | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) | applied | [chat-assistant.llm.ts](../../application/chat/infrastructure/chat-assistant.llm.ts) | 6 |
| Quality attribute scenarios | [guide](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/) | could | — | 7 |
| Trade-off analysis | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/) | applied (Rejected and Cost fields, no matrix) | [decisions.md](../knowledge/decisions.md) | 7 |
| Architecture decision records | [guide](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/) | applied (one page, seven fields) | [decisions.md](../knowledge/decisions.md) | 8 |
| Fitness functions, static (conformance checks) | [guide](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/) | applied as configuration | [biome-imports.grit](../../.misc/lint/biome-imports.grit) | 8 |
| Fitness functions, dynamic | [guide](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/) | could | — | 8 |
| Ports and Adapters | [Cockburn](https://alistair.cockburn.us/hexagonal-architecture/) | applied (at the boundary) | leaves left open in [api.layer.ts](../../apps/api/api.layer.ts#L53-L62); `RawQueue` and its layers | 1 |
| Composition Root | [Seemann](https://blog.ploeh.dk/2011/07/28/CompositionRoot/) | applied | [api.layer.ts](../../apps/api/api.layer.ts), [worker.layer.ts](../../apps/worker/worker.layer.ts), [runtime/apps/](../../runtime/apps/), [app.stack.ts](../../runtime/app.stack.ts) | 2 |
| Message | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/Message.html) | applied | [queue-message.ts](../../packages/aws/queue/queue-message.ts) | 10 |
| Event Message | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventMessage.html) | applied (the reply's two with command semantics) | [chat-queue.messages.ts](../../application/chat/infrastructure/chat-queue.messages.ts) | 10 |
| Command Message | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CommandMessage.html) | partly (by behaviour, not by name) | `UserMessageCreated`, `MessageRetried` | 10 |
| Claim Check | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/StoreInLibrary.html) | applied (ids only) | [chat-queue.messages.ts#L10](../../application/chat/infrastructure/chat-queue.messages.ts#L10) | 10 |
| Point-to-Point Channel | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PointToPointChannel.html) | applied | [sqs-queue.template.ts](../../runtime/templates/sqs-queue.template.ts) | 10 |
| Datatype Channel | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DatatypeChannel.html) | applied | `OneQueueEach` in [message-queue.ts#L58-L62](../../packages/aws/queue/message-queue.ts#L69-L73) | 10 |
| Messaging Gateway | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingGateway.html) | applied | `MessageQueue.of`, [message-queue.ts#L134-L170](../../packages/aws/queue/message-queue.ts#L145-L181) | 11 |
| Message Translator | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageTranslator.html) | applied | `buildCodec`, [message-queue.ts#L91-L93](../../packages/aws/queue/message-queue.ts#L102-L104); poll's receive → `SqsEvent` | 11 |
| Channel Adapter | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ChannelAdapter.html) | applied | `RawQueue.layerSqs*`, [raw-queue.ts#L116-L167](../../packages/aws/queue/raw-queue.ts#L116-L167) | 11 |
| Polling Consumer | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PollingConsumer.html) | applied | `RawQueue.poll`, [raw-queue.ts#L192-L272](../../packages/aws/queue/raw-queue.ts#L192-L272) | 12 |
| Event-Driven Consumer | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventDrivenConsumer.html) | applied | `RawQueue.subscribe`, `MessageQueue.subscriber` | 12 |
| Competing Consumers | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CompetingConsumers.html) | applied (by Lambda's scaling; 10 fibers in a process) | [raw-queue.ts#L72-L78](../../packages/aws/queue/raw-queue.ts#L72-L78) | 12 |
| Service Activator | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingAdapter.html) | applied | `buildConsumer`, `MessageQueue.on`, [message-queue.ts#L95-L121](../../packages/aws/queue/message-queue.ts#L106-L132) | 12 |
| Message Dispatcher | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageDispatcher.html) | partly (by channel, not content) | `AppQueueHandlers` map; `WORKER_QUEUE` | 12 |
| Idempotent Receiver / Idempotent Consumer | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html), [microservices.io](https://microservices.io/patterns/communication-style/idempotent-consumer.html) | applied (by status, no processed-ids table) | [reply-chat.service.ts#L60-L69](../../application/chat/services/reply-chat.service.ts#L60-L69), [title-chat.service.ts#L33-L37](../../application/chat/services/title-chat.service.ts#L33-L37) | 13 |
| Dead Letter Channel | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DeadLetterChannel.html) | applied (nothing reads it) | [sqs-queue.template.ts#L26-L32](../../runtime/templates/sqs-queue.template.ts#L26-L32) | 13 |
| Invalid Message Channel | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/InvalidMessageChannel.html) | merged into the dead-letter queue | undecodable bodies reported failed | 13 |
| Publish-Subscribe Channel | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PublishSubscribeChannel.html) | **should** (second listener) | — | 23 |
| Transactional Outbox | [microservices.io](https://microservices.io/patterns/data/transactional-outbox.html) | **should** (stuck Run logged) | send after commit today | 23 |
| Request-Reply, Correlation Identifier | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/RequestReply.html), [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CorrelationIdentifier.html) | could (streaming) | a client reads the Run through the api | 24 |
| Content-Based Router | [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ContentBasedRouter.html) | don't | one type per channel | 25 |
| Saga | [microservices.io](https://microservices.io/patterns/data/saga.html) | don't (revisit with an undoable external effect) | one database, one local transaction | 25, 29 |
| Service factories | [talk 0:00](https://youtu.be/_tSGby_q890?t=0) | applied | `QueueMessage`, `MessageQueue.of`, `EffectClass` | 14 |
| The Layer is the plugin | [talk 3:57](https://youtu.be/_tSGby_q890?t=237) | partly (host leaves; not the model) | `<App>App.layer` + host layers | 14, 24 |
| Capabilities in metadata | [talk 8:20](https://youtu.be/_tSGby_q890?t=500) | don't | no optional capabilities | 14, 25 |
| Branching conversations | [talk 11:43](https://youtu.be/_tSGby_q890?t=703) | don't | history in Postgres | 15, 25 |
| Carrying context | [talk 15:50](https://youtu.be/_tSGby_q890?t=950) | applied | [message-queue.ts#L249-L254](../../packages/aws/queue/message-queue.ts#L262-L267) | 15 |
| Errors that render themselves | [talk 20:10](https://youtu.be/_tSGby_q890?t=1210) | applied (`httpApiStatus`); `ErrorReporter.ignore` could, with a reporter | [run.model.ts#L37-L46](../../application/chat/domain/run.model.ts#L37-L46) | 16, 24 |
| Atomic file writes | [talk 22:47](https://youtu.be/_tSGby_q890?t=1367) | applied (Alchemy's `writeFileAtomic`) | [runtime/common/app-env.ts#L70](../../runtime/common/app-env.ts#L70) | 16 |
| Variant schemas | [talk 26:00](https://youtu.be/_tSGby_q890?t=1560) | applied | `Model.Class`, [run.model.ts#L68-L90](../../application/chat/domain/run.model.ts#L68-L90) | 16 |
| Shared configuration | [talk 29:32](https://youtu.be/_tSGby_q890?t=1772) | partly (typed keys, config hook); env service don't; `GitHub.Secrets` could | [kernel/config/app-env.ts](../../kernel/config/app-env.ts) | 17, 24, 25 |
| Comparing AI models | [talk 34:22](https://youtu.be/_tSGby_q890?t=2062) | could | with `ChatAssistant` over layers | 18, 24 |
| Decision models | [talk 37:50](https://youtu.be/_tSGby_q890?t=2270) | could (judge, traits check) | — | 18, 24 |
| Dynamic meta-schemas | [talk 40:58](https://youtu.be/_tSGby_q890?t=2458) | don't | — | 16, 25 |
| Iframe RPC servers | [talk 43:30](https://youtu.be/_tSGby_q890?t=2610) | don't | — | 15, 25 |
| Registering layers | [talk 50:24](https://youtu.be/_tSGby_q890?t=3024) | don't | static `AppQueueHandlers` | 14, 25 |
| Agent traits | [talk 51:20](https://youtu.be/_tSGby_q890?t=3080) | partly (shape); per-edit check could | [.claude/rules/](../../.claude/rules/) | 18, 24 |
| Strategy | [GoF](https://refactoring.guru/design-patterns/strategy) | applied | `*ByKind` tables, `appsByShape` | 19 |
| Command | [GoF](https://refactoring.guru/design-patterns/command) | applied | [stage-command.ts](../../scripts/stage/stage-command.ts) | 19 |
| State | [GoF](https://refactoring.guru/design-patterns/state) | don't (a transition table instead) | [run-move.ts](../../application/chat/domain/run-move.ts) | 19, 25 |
| Adapter | [GoF](https://refactoring.guru/design-patterns/adapter) | applied | host layers of `RawQueue`, `DatabaseClient` | 20 |
| Decorator | [GoF](https://refactoring.guru/design-patterns/decorator) | applied (effect wrappers); service wrap is a rule, unused | `Transaction.run`, `LlmCall.ask`, `runAsRequestRoot` | 20 |
| Factory Method | [GoF](https://refactoring.guru/design-patterns/factory-method) | don't (our factories are class factories) | — | 20, 25 |
| Abstract Factory | [GoF](https://refactoring.guru/design-patterns/abstract-factory) | don't | — | 25 |
| Facade | [GoF](https://refactoring.guru/design-patterns/facade) | applied as Gateway | `ChatAssistant` | 21 |
| Mediator, Observer, Visitor, Template Method | [GoF](https://refactoring.guru/design-patterns/catalog) | don't | — | 25 |
| Service Layer | [PoEAA](https://martinfowler.com/eaaCatalog/serviceLayer.html) | applied | `application/*/services/`, `application/use-cases/` | 21 |
| Repository | [PoEAA](https://martinfowler.com/eaaCatalog/repository.html) | applied | `kernel/data/*/*.repository.ts` | 21 |
| Data Mapper | [PoEAA](https://martinfowler.com/eaaCatalog/dataMapper.html) | applied | `RowCodec` + `Model.Class` | 21 |
| Query Object | [PoEAA](https://martinfowler.com/eaaCatalog/queryObject.html) | partly (typed `where` objects) | `Where.encode`, `DbFilter` | 21 |
| Unit of Work | [PoEAA](https://martinfowler.com/eaaCatalog/unitOfWork.html) | don't | `Transaction.run` is not one | 21, 25 |
| Gateway | [PoEAA](https://martinfowler.com/eaaCatalog/gateway.html) | applied | `ChatAssistant`, `RawQueue` | 21 |
| Registry | [PoEAA](https://martinfowler.com/eaaCatalog/registry.html) | partly (static) | [queue-messages.ts](../../application/queue-messages.ts) | 21 |
| Microservices | [guide](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/) | don't | one team, shared transactions | 26 |
| Service-based architecture | [guide](https://software-architecture-guild.com/guide/architecture/styles/service-based/) | partly (by role); by capability could | `api`, `worker`, `web` over one Postgres | 26 |
| Space-based architecture | [guide](https://software-architecture-guild.com/guide/architecture/styles/space-based/) | don't | load is model latency | 26 |
| Orchestration-driven architecture | [guide](https://software-architecture-guild.com/guide/architecture/styles/orchestration-driven/) | don't | the reply is five steps in one function | 26 |
| API gateway | [microservices.io](https://microservices.io/patterns/apigateway.html) | partly (routing only); full could | CloudFront Router, [web.app.ts](../../runtime/apps/web.app.ts) | 27 |
| Backends for frontends | [Azure](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends) | could | one frontend | 27 |
| Service mesh, sidecar | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/) | don't | no service-to-service traffic | 27 |
| Strangler fig | [martinfowler.com](https://martinfowler.com/bliki/StranglerFigApplication.html) | could, with a split | — | 27 |
| Microkernel | [guide](https://software-architecture-guild.com/guide/architecture/styles/microkernel-monolith/) | could (model as plugin); full don't | [worker.layer.ts](../../apps/worker/worker.layer.ts) | 28 |
| Pipeline (pipes and filters) | [guide](https://software-architecture-guild.com/guide/architecture/styles/pipeline-monolith/) | don't | the reply's steps share a transaction | 28 |
| Event sourcing | [guide](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/) | don't | [run.table.ts](../../kernel/data/chat/run.table.ts) | 29 |
| CQRS | [guide](https://software-architecture-guild.com/guide/architecture/domains/bounded-contexts/) | don't | one nested read | 29 |
| Process manager | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) | partly (the Run's status); component don't | [run-move.ts](../../application/chat/domain/run-move.ts) | 29 |
| Splitting the operational database | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/managing-operational-data/) | don't | no disintegrator applies | 29 |
| Data product, data mesh | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/managing-analytical-data/) | could (a usage view); mesh don't | — | 29 |
| Context map (partnership, customer–supplier, conformist, OHS, separate ways) | [guide](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/) | applied (relationships); map document could | Chapter 30's table | 30 |
| EventStorming | [guide](https://software-architecture-guild.com/guide/architecture/domains/discovering-domains-and-contexts/) | could | — | 30 |
| Evolving the domain model | [guide](https://software-architecture-guild.com/guide/architecture/domains/domains-evolution/) | applied | `RunMove`, `ChatPolicy` | 30 |
| Code replication, shared services | [guide](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/) | replication applied (values); shared service don't | [application/CLAUDE.md](../../application/CLAUDE.md) | 30 |
| Quality attribute scenarios per attribute | [guide](https://software-architecture-guild.com/guide/architecture/characteristics/) | could | — | 31 |
| Goal–Question–Metric | [guide](https://software-architecture-guild.com/guide/architecture/validation/measuring-system-qualities/) | could | — | 31 |
| C4 model | [c4model.com](https://c4model.com/) | could | — | 32 |
| View families (static, dynamic, allocation) | [guide](https://software-architecture-guild.com/guide/architecture/documentation/overview-documenting-architecture/) | applied | architecture.md, aws.md | 32 |
| arc42 | [arc42.org](https://arc42.org/overview) | don't (mapping only) | — | 32 |
| Documentation management | [guide](https://software-architecture-guild.com/guide/architecture/documentation/documentation-management/) | applied | [claude-md.md](../../.claude/rules/workflow/claude-md.md), the table of owners | 32 |
| Scenario-based evaluation | [guide](https://software-architecture-guild.com/guide/architecture/validation/architecture-evaluation/) | could | — | 33 |
| Risk storming | [riskstorming.com](https://riskstorming.com/) | could | — | 33 |
| Options thinking | [guide](https://software-architecture-guild.com/guide/architecture/validation/economic-analysis/) | applied in words; numbers could | decisions' Revisit when | 33 |
| Flow metrics | [guide](https://software-architecture-guild.com/guide/architecture/validation/architecture-metrics/) | could | — | 33 |
| Hybrid governance | [guide](https://software-architecture-guild.com/guide/architecture/validation/architecture-governance/) | applied | `.claude/rules/`, the lab | 33 |
| The architecture process, katas | [guide](https://software-architecture-guild.com/guide/architecture/fundamentals/architecture-process/) | don't | the lab is the process | 33 |

# Appendix C. Sources

**Catalogs**

- Gregor Hohpe, Bobby Woolf, *Enterprise Integration Patterns* (Addison-Wesley, 2003); pattern pages
  at
  [enterpriseintegrationpatterns.com](https://www.enterpriseintegrationpatterns.com/patterns/messaging/).
- Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides, *Design Patterns* (Addison-Wesley,
  1994); explained at [refactoring.guru/design-patterns](https://refactoring.guru/design-patterns).
- Martin Fowler, *Patterns of Enterprise Application Architecture* (Addison-Wesley, 2002);
  [catalog](https://martinfowler.com/eaaCatalog/).
- Chris Richardson, [microservices.io/patterns](https://microservices.io/patterns/): Idempotent
  Consumer, Transactional Outbox, Saga.
- Alistair Cockburn, [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/).
- Mark Seemann, [Composition Root](https://blog.ploeh.dk/2011/07/28/CompositionRoot/).

**The guide** (Parts II and VII)

- Software Architecture Guild, [architecture
  guide](https://software-architecture-guild.com/guide/architecture/), read on 2026-12-10 from the
  site and from its source, the public repository
  [software-architecture-guild/software-architecture-guild.github.io](https://github.com/software-architecture-guild/software-architecture-guild.github.io)
  (branch `main`, commit `605a9c6`, `content/guide/architecture/`). The repository's license is MIT
  ("Copyright (c) 2024 Software Architecture Guild"); the site's footer reads "© 2026 Software
  Architecture Guild" and names no other terms. Part II quotes short passages, each copied unchanged
  from the page's Markdown source, attributed with a link to the page's section; the guide's
  diagrams are images and are linked, not copied.
- All 76 pages of the section were fetched (the index, seven section pages and 68 articles); of
  each, the headings, the definition and the examples were read, and of the pages below, the quoted
  sections in full. The articles quoted or mapped in Part II: [modular
  monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/),
  [layered
  monolith](https://software-architecture-guild.com/guide/architecture/styles/layered-monolith/),
  [event-driven](https://software-architecture-guild.com/guide/architecture/styles/event-driven/),
  [what is a
  component](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/),
  [what is
  modularity](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/),
  [balancing
  coupling](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/),
  [contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/),
  [managing distributed
  workflows](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/),
  [trade-off
  analysis](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/),
  [integration of bounded
  contexts](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/),
  [modeling the business
  domain](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/),
  [what is the business
  domain](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/),
  [domain model building
  blocks](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/),
  [what is an architecture
  characteristic](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/),
  [measuring and
  governing](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/),
  [architecture decision
  records](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/),
  [reconstruction and
  conformance](https://software-architecture-guild.com/guide/architecture/validation/architecture-reconstruction-and-conformance/);
  the others are listed in Chapter 8's table or bear on nothing in the repo.

- Software Architecture Guild guide pages quoted here for the first time: microservices-based,
  service-based, space-based, orchestration-driven, microkernel-monolith, pipeline-monolith,
  sharing, managing-operational-data, managing-analytical-data, bounded-contexts,
  discovering-domains-and-contexts, domains-evolution, availability, scalability, security,
  testability, usability, measuring-system-qualities, producing-architectural-models,
  overview-documenting-architecture, documentation-management, architecture-evaluation,
  risk-analysis, economic-analysis, architecture-metrics, architecture-governance, selecting-a-style
  (same license and source commit as Part II).

**Other sources** (Part VII)

- Chris Richardson, [Pattern: API Gateway / Backends for
  Frontends](https://microservices.io/patterns/apigateway.html), microservices.io ("Copyright © 2026
  Chris Richardson • All rights reserved"; one short quote).
- Microsoft, [Backends for Frontends
  pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends),
  Azure Architecture Center (the page names no license in its HTML; one short quote).
- Martin Fowler, [Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html),
  martinfowler.com ("© Martin Fowler"; one short quote).
- Simon Brown, [The C4 model](https://c4model.com/) (Creative Commons Attribution 4.0) and
  [Risk-storming](https://riskstorming.com/) (Creative Commons Attribution 4.0).
- [arc42 template overview](https://arc42.org/overview) (the site's footer names CC BY-SA 4.0; one
  short quote).

**Effect and Alchemy** (Part VIII)

- Effect 4.2.0, `repos/effect/` (vendored; `repos/effect/packages/effect/package.json` "4.2.0"),
  API at [effect.website/docs/v4/api/effect](https://effect.website/docs/v4/api/effect). Read:
  `MIGRATION.md` ("Unstable Module System"); `packages/effect/src/workflow/{Workflow,Activity,
  DurableClock,DurableDeferred,DurableQueue,WorkflowEngine}.ts`; `src/cluster/{Entity,Singleton,
  ClusterCron,ClusterWorkflowEngine,SingleRunner,HttpRunner}.ts`; `src/persistence/{PersistedQueue,
  RateLimiter}.ts`; `src/eventlog/{EventLog,EventGroup,EventJournal,SqlEventJournal}.ts`;
  `src/rpc/{RpcServer,RpcGroup}.ts`; `src/sql/SqlModel.ts`; `src/schema/Model.ts`;
  `ai-docs/src/` (01_effect, 06_schedule, 71_ai, 80_cluster).
- Alchemy 2.0.0-beta.88, `repos/alchemy/` (vendored): `repos/alchemy/packages/aws/src/` (SQS, SNS,
  EventBridge, StepFunctions, DynamoDB, Kinesis, Pipes, Scheduler, S3, RDS, DSQL, Lambda
  incl. `WorkflowFunction.ts`, `DurableFunction.ts`; `Providers.ts`; `Local/`),
  `repos/alchemy/packages/effect-cluster/src/AWS/`, `repos/alchemy/packages/domain/src/`,
  `repos/alchemy/packages/alchemy/src/Workflows.ts`,
  and `website/src/content/docs/` (aws/messaging, aws/compute/effect-workflows, aws/apis,
  aws/local-development, cluster, domain, infrastructure-as-code, infrastructure-as-effects,
  environments/stages).
- Alchemy's site, read 2026-12-10: [core](https://alchemy.run/),
  [domain](https://alchemy.run/domain/), [aws](https://alchemy.run/aws/),
  [cluster](https://alchemy.run/cluster/). No page names a version.
- floci: Alchemy's fork [alchemy-run/floci](https://github.com/alchemy-run/floci) of
  [floci](https://floci.io), image `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`
  (`docs/knowledge/roadmap.md:679-680`).

**The talk**

- Harry Solovay, "Advanced Effect Design Patterns", Effect Miami #3,
  [youtu.be/_tSGby_q890](https://youtu.be/_tSGby_q890). The talk's repository,
  [harrysolovay/effect-miami](https://github.com/harrysolovay/effect-miami) (default branch `main`,
  read at commit `936e06a`, its head when this was written), holds the slides (`slides.md`) and the
  speaker's `PATTERNS.md`. The video's auto-generated captions were used to check chapter times.
- **On quoting the talk.** The talk's repository has no license file, and its GitHub page names no
  license, so the book assumes no right of reuse beyond quotation: Part IV quotes only short blocks,
  each copied unchanged from the cited lines of `slides.md`, attributed with a link to those lines
  and to the minute of the video. Links to `slides.md` add `?plain=1`, so GitHub shows the lines
  rather than the rendered page.
- [traits.sh](https://traits.sh/), the traits tool the talk's last chapter shows.

**This repo**

- [architecture.md](../knowledge/architecture.md), [decisions.md](../knowledge/decisions.md),
  [glossary.md](../knowledge/glossary.md), [aws.md](../knowledge/aws.md),
  [roadmap.md](../knowledge/roadmap.md), [alchemy-native-apps.md](alchemy-native-apps.md).
- The vendored sources the book checks names against: `repos/effect` (Effect 4) and `repos/alchemy`
  (Alchemy, including `repos/alchemy/examples/`, `repos/alchemy/packages/aws/src/SNS/` and
  `repos/alchemy/packages/github/src/Secrets.ts`).
