# Decisions

The architecture decisions that bind the code today, one entry each: why it holds, what it costs,
what refuses a change that breaks it, and what a reversal would undo. **Read a decision before
changing a module boundary, the data layer, the kernel, a guard or anything a decision names,
and state the consequences first.** A change to a decision rewrites it in the same commit; a new
binding decision adds one. A decision binds the flow or unit it names, in the state the code has
today: it is no rule for another context, and one the code has left is cut, not kept as history.
The history, the dates and the rounds stay in `git log`.

Each decision has up to seven fields: **Why**, **Sources**, **Rejected**, **Cost**, **Guarded
by**, **If reversed** and **Revisit when**. The guide is the Software Architecture Guild's
[architecture guide](https://software-architecture-guild.com/guide/architecture/). A ticket a
decision names by its slug is found in `git log`: a finished ticket's folder is removed from
`docs/tickets/`. How the code is cut and what may import what:
[architecture.md › Dependency rules](architecture.md#dependency-rules).

**Where the app departs from the guide, on purpose:** one data layer for every module
([The data at the centre](#the-data-at-the-centre)), every module reading any record
([Records open, rules called](#records-open-rules-called)) and the HTTP layer outside the modules
([The API contract in rest-api](#the-api-contract-in-rest-api)).

## Modules

### Modules by capability

The behaviour is split by business capability, one module per capability, each in its subdomain
type's folder ([Subdomains](#subdomains)). `user` holds the user's model and id, which other
modules name. `identity` recognises a user by its secret, and it imports `user`, never the
reverse.

- **Why:** a module owns what changes together. Who a user is changes apart from how the api
  recognises one: a chat names its owner by id and needs nothing of the secret, so `chat` takes
  `user`'s model entry (its `UserId`), and a second way to sign in changes `identity` alone.
  `IdentityClaims` are what a request's credential claims (today a user's id, later, with OAuth, a
  token's claims) and a `User` the whole record that extends it, so the two keep two names.
- **Sources:** the guide's "a module's mission fits one sentence" and "what always changes
  together belongs in one module"
  ([defining-components](https://software-architecture-guild.com/guide/architecture/boundaries/defining-components/));
  the ticket's count of the imports.
- **Rejected:** a module per table: the guide's anemic modules. The user's model in `identity`:
  `chat`'s models would name an id of the module that holds the secrets and the sign-in. A
  service in `user` with no write of its own: it would only forward what `identity` asks of
  the `users` rows.
- **Cost:** `chat` is the largest module. `user`'s one service owns the `users` rows and their
  credential, and `identity` registers a user through it, a service shaped for one caller
  ([port-speaks-the-domain](../../.claude/rules/principles/modules.md#port-speaks-the-domain)).
- **Guarded by:** review; no tool sees a capability, nor `user` importing `identity`'s entry,
  which forms no cycle of files ([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).
- **If reversed:** modules split by table, and a flow over one capability spans several; `user`
  folded back into `identity`, every reader of the user's id imports `identity` again.
- **Revisit when:** files come back with a life outside a chat
  ([Files in the data layer](#files-in-the-data-layer)); they may take a module of their own.

### Subdomains

Each part of what the app does has a subdomain type, which decides how much modelling its module
gets ([domain-map.md › Problem space](domain-map.md#problem-space-subdomains)):

| Subdomain | Module | Subdomain type |
|---|---|---|
| A conversation: the ask, the reply and its Run, the context, the title | `chat` | core |
| A user's spend on the language model and its limit | `usage` | supporting |
| The price catalogue, read from the vendor's page | `usage` | supporting |
| The user directory | `user` | generic |
| Recognising a user by a credential | `identity` | generic |
| Language-model access, file storage | `kernel/llm`, `kernel/data/file` | generic |

- **Why:** each type picked by the guide's lenses, competitive advantage first, as
  [architecture.md › Add a module](architecture.md#add-a-module) asks them: core is where the
  product competes and gets the full tactical set; generic is solved by the industry and is bought
  or wrapped; supporting is needed and kept simple
  ([comparing subdomains](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#comparing-subdomains)).
  The conversation is the product; the price catalogue is glue we write, so supporting, not
  generic (the owner's word, 2026-12-15); recognising a user is generic (the owner's word,
  2026-12-15), and the user directory goes with it, as the lab's Knowledge settles
  (`application/generic/{user,identity}`, the ddd-structure ticket).
- **Rejected:** one level of modelling for every module: an aggregate and policies in `identity`
  steal effort from the core, and a transaction script in `chat` loses its rules in services.
- **Cost:** a subdomain type is a judgement; two readers may place a new area apart until it is
  written here.
- **Guarded by:** review, against this table.
- **If reversed:** every "how much structure?" question is argued again from nothing.
- **Revisit when:** the product competes on a supporting area (plans or tiers sold on the
  limit move `usage` toward core), or a generic area gets a vendor.

### Modules by subdomain type

A module sits in its subdomain type's folder, and an import's direction toward stability is a
review alert:
[depend-toward-stability](../../.claude/rules/principles/module-edges.md#depend-toward-stability),
[depend-toward-stability](../../.claude/rules/principles/module-edges.md#depend-toward-stability).

- **Why:** the folder tells a reader where the business invests before they open it, as the sort
  "is not about 'important vs unimportant'". What keeps a change of one module from reaching the
  others is the entry, a contract that hides the module's inner shape; the direction keeps a
  volatile module's change out of the stable ones.
- **Sources:** the guide's types of subdomains: core "where the company competes and
  differentiates", generic "already solved by the industry in a reusable way", supporting
  "necessary to deliver the service, but not the reason customers choose you"
  ([types of subdomains](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#types-of-subdomains));
  its solution strategy, "Core → built in-house with strong engineering and rich domain models."
  and "Generic → buy or adopt OSS; integrate carefully."
  ([comparing subdomains](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#comparing-subdomains));
  its modelling, "Core subdomain → rich domain model.", and a transaction script where "The area
  is supporting or generic, not core."
  ([modeling the business domain](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/));
  its volatility, "core subdomains are typically highly volatile, supporting and generic parts
  are less so", and its coupling, "High-volatility modules with contract coupling and short
  distances can evolve rapidly without harming the rest of the system." and "let core and
  fast-changing areas sit behind the most careful boundaries"
  ([dimensions of coupling](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/)),
  and "High volatility is not inherently bad; it just means you should be careful what it's
  coupled to and how."
  ([balancing coupling](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)).
- **Rejected:** a hard ban on a supporting or generic module importing a core one: the guide asks
  for a careful boundary around the core, its entry, not a ban on reaching it; the direction stays
  as a review alert. A lint ban on the direction: architecture rules live in `.claude/rules`, held
  by review. The subdomain type in the specifier (`@app-template/application/core/<module>`): a
  module whose subdomain type changes would change every import of it, though no reader's code
  changes. `apps/` split by subdomain type: an app serves every module.
- **Cost:** one more folder level, so each glob over a module's layers reads `application/*/*/`;
  the folder tells nothing of which module takes which, which
  [architecture.md › The context map](architecture.md#the-context-map) shows. An edge against
  the stable direction passes `make check` and is caught only by review.
- **Guarded by:** review, against
  [domain-lives-in-modules](../../.claude/rules/principles/modules.md#domain-lives-in-modules) for
  the folder and
  [depend-toward-stability](../../.claude/rules/principles/module-edges.md#depend-toward-stability)
  for the direction; the imports between modules by their own guards ([Module
  contracts](#module-contracts)).
- **If reversed:** the modules flat again under `application/`, and a reader learns a module's
  subdomain type from [Subdomains](#subdomains) alone.
- **Revisit when:** a module's subdomain type changes ([Subdomains](#subdomains)): its folder and
  its lines of `application/package.json` move.

### Use cases above the modules

Every use case lives in `application/use-cases/<module>/`, a folder the first one creates, above the
modules: synchronous, an order over modules' public services; transactions are local to a module,
each module's call committing in its own, none spanning two. A module may send an event, a fact its
commit made true, as a queue message, and any module's handler in the worker may listen to it
([Events as queue messages](#events-as-queue-messages)); a flow that orders two modules' writes is
still a use case, and a step that must undo another module's committed write is the flow's own
compensation. A check another module answers before one module's flow is no use case: the service
that module's entry exports calls the other's synchronously, then its own flow
([sync-call-or-event](../../.claude/rules/principles/module-flows.md#sync-call-or-event)). A use
case is an order of two modules' writes; it composes the modules' services and model rules and holds
nothing else: a rule, a read or a write stays in its module's models and services, and an order over
one module's services, a request's checks with the writes that commit together and the events sent
after them, sits in that module's `Messager` ([Composition: wrap or
compose](#composition-wrap-or-compose), [The chat's work in its
services](#the-chats-work-in-its-services),
[flow-commits-whole-or-writes-nothing](../../.claude/rules/principles/writes.md#flow-commits-whole-or-writes-nothing)).
The shape: [architecture.md › A use case](architecture.md#a-use-case).

- **Why:** one home for every flow, so a flow that grows a second module does not move; one path
  from the request to the last write, debuggable without following an event; a transaction per
  module keeps each module's writes its own, so a module can be extracted without unpicking a
  shared commit. A reaction needs none of the three: its sender does not wait for it and shares
  no write with it, so as an event it stays out of the sender's flow, which never names its
  listeners, and a second module listens without a change to the sender.
- **Sources:** the guide's "Transactions are local to a module; cross-module workflows coordinate
  with events or explicit orchestration through public APIs"
  ([styles/modular-monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/));
  the guide's "Async messaging does not magically reduce coupling strength"
  ([dimensions](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/));
  the owner's "Different modules could handle same event but in different way. We should allow it."
  (2026-11-27).
- **Rejected:** a module's own use cases in its `services/`, only the spanning ones above: two
  homes, and a flow moves when it grows a module. A reaction sent as a command its sender addresses:
  the sender would name each listener and change with each new one. A flow with an order
  over modules sent as events: its path from the request, through the queue, is hard to debug in
  production. One transaction over modules, which one database offers for free: it ties the
  modules' writes together, so neither can be extracted or change its database alone. A use case
  that reads or writes a repository itself: a second owner of the record's coding and guard,
  which the next flow copies (a Run's guarded write was coded twice).
- **Cost:** a module's flows live outside the module; a flow over modules commits in steps, so a
  failure after the first leaves its write, which the flow compensates or accepts. A service
  its entry exports that checks another module before its flow depends on that module's entry (chat's
  ask on usage's), an edge of the context map. A read or a write one flow
  needs becomes a service method first. An event's listener runs after its sender's commit, in the
  worker, so it sees the fact late, its failure reaches no one but the log, and an event a process
  dies before sending is lost.
- **Guarded by:** the rows of a module's layers in
  [architecture.md › Dependency rules](architecture.md#dependency-rules);
  `cross-module-flow-is-one-use-case` refuses a rule or a capability in a use case, and
  `sync-call-or-event` a reaction sent as a command and an ordered flow sent
  as events.
- **If reversed:** each reaction becomes a step of its sender's use case, run in the request, or a
  command its sender sends, and the sender names every listener.
- **Revisit when:** a module must be extracted into its own process, or a flow must outlive the
  request it starts in for a reason other than slow work; or a listener cannot afford an event
  lost between its sender's commit and its send (an outbox then).

### Use cases as services

A use case is a service:
[cross-module-flow-is-one-use-case](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case).
A handling over one exported service's method is no use case ([The chat's work in its
services](#the-chats-work-in-its-services)).

- **Why:** the Effect team structures behaviour as services, "modular, testable, and
  maintainable", and a use case is behaviour a handler calls as it calls any service. As a
  service its method requires nothing, so a handler's requirement is the use case alone, not
  every service of its flow; what it composes is named once, in its `make`; and a test, a wrap
  or a second implementation stands in for it by its tag.
- **Sources:** `repos/effect/LLMS.md › Writing Effect services` ("Prefer using services to
  encapsulate behaviour over other approaches"); the owner's decision of 2026-12-04 on the
  Effect team's rules, in the rules-traits ticket.
- **Rejected:** the function, an `Effect.fn` that yields what it composes with its type inferred:
  it writes no `Shape` and no layer, as `HttpRouter.serve` makes a handler's requirement per
  request the served layer's
  (`repos/effect/packages/effect/src/http/HttpRouter.ts:1343-1373`), but every service of the
  flow is then a requirement of each handler that calls it, and nothing stands in for the use
  case itself. The class with its `Shape` inferred from `make`: its layer and provide lists
  stay. The services provided in each handler group: a handler's own requirement is a
  request's (`repos/effect/packages/effect/src/http-api/HttpApiBuilder.ts:222-232`), which the
  group's provide never reaches, so `tsc` refuses the process. A use case per endpoint that reads
  the user's chat and then makes one call: a pass-through over one read, a unit of no purpose of
  its own for each such endpoint.
- **Cost:** a class, a key, a `Shape` and a layer per use case: its method's type is written in the
  `Shape` as well as in its body, and the process provides one more layer for each. Its method's
  type lists each error its flow raises
  ([Errors flat and declared](#errors-flat-and-declared)), so a new error is a `tsc` error at each
  endpoint that does not list it and at each queue handler that leaves it unsettled.
- **Guarded by:** `tsc`: a use case's layer the process does not provide, an error an endpoint
  does not list, a handler's failure at its queue's `listen`; review, by
  `transport-stays-in-the-handler`: a handler composing more than the user's record's read and
  one call.
- **If reversed:** each use case becomes an `Effect.fn` that yields what it composes, its type
  inferred, and the process provides the services each one reads.
- **Revisit when:** every use case's `Shape` and layer repeat what its body says, while no test,
  wrap or second implementation ever stands in for one.

### Errors flat and declared

Each failure a caller settles is its own tagged error, and a method declares exactly the errors its
body raises:
[error-channel-holds-what-callers-settle](../../.claude/rules/principles/failures.md#error-channel-holds-what-callers-settle).

- **Why:** a signature tells its caller what it must settle, and `tsc` checks it: a handler that
  raises an error its endpoint does not list, and a queue handler that leaves one unsettled
  (a queue's `listen` takes a handler that fails with nothing), fail typecheck, where a module's one
  error let a new reason through as a `500` in the api, or a defect in the worker, until review saw
  it. With no wrapper, an api handler needs no tail that unwraps, and a worker's tail lists only
  the errors its flow raises, as `Effect.catchTags` refuses a case for an error that cannot occur.
- **Sources:** the owner's decision of 2026-12-11 between three typechecked sketches of the chat's
  errors; `repos/effect/packages/effect/src/ai/AiError.ts` and `sql/SqlError.ts`, Effect's
  wrappers over the kinds of one source.
- **Rejected:** the module's one error over a `reason` union: every method named
  that one class whatever it raised, so `tsc` passed a reason an endpoint did not list, and each
  handler's tail unwrapped the reasons it served and died on the rest, some of which its flow
  never raised. That error narrowed per method to the reasons it raises (`ChatErrorOf<R>`): a cast
  at each raise site, and every handler still unwraps. An error per aggregate, each over its
  reasons (`ChatError`, `MessageError`, `RunError`): a wrapper over one class where an aggregate
  has one failure, which one name per failure refuses, and the same unwraps.
- **Cost:** a method that composes several flows declares a longer union, written in its `Shape`
  as its body raises it, and a new error edits the `Shape` of each method its flow reaches. A
  caller that settles every error of one module lists each by tag.
- **Guarded by:** `tsc`: an endpoint's and a middleware's error list, `listen`'s `never`,
  the keys of `Effect.catchTags`, and each `Shape`, which refuses a body that raises more; review,
  by `error-channel-holds-what-callers-settle`: a wrapper over kinds no caller handles as one, and a
  `Shape` that declares an error its body cannot raise.
- **If reversed:** a module's error over a `reason` union returns, each raise wraps its reason, and
  each handler's tail unwraps the reasons it serves and dies on the rest.
- **Revisit when:** a caller handles several errors of one source as one, which a wrapper of that
  source then holds.

### Module contracts

A module's public surface is its entries: `<module>/index.ts` (the services of `services/facade/`),
`domain/index.ts` (the light model entry), `/queues` and `/testing`, as
[module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)
requires. A module's `domain/`, the API contract and the web take another module only through its
model entry. An export of an entry changes by addition.

- **Why:** `chat` needs a few names of `user` and little else; one entry per module is all a
  caller must know, and the kernel's parts work the same way. The domain is the exception: the
  module's entry loads its services and, through them, the data layer and Drizzle into whatever
  imports it, so a model would carry them. A domain file imports only `effect`, ids and other
  models, so a model entry over its files loads no more than the domain does, and the
  models stay where their module's rules and services import them. An exported service is
  contract coupling, the lowest integration strength of the guide's four (intrusive, functional,
  model, contract): "the producer exposes an integration-specific model (a contract) that hides
  its internal shape". Coupling is balanced when "if one dimension is high, at least one of the
  others should be low": modules in one process sit close, so their strength is kept low where
  the producer is volatile. The services sit in the entry, the models in an entry of their own:
  a service loads the data layer, and the model entry stays light for the domain and the API
  contract, which take its models by value (chat's domain takes `UserId` from user's).
  The guide: "Prefer additive evolution of contracts and events"
  ([modular monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)).
- **Sources:** the guide's "design contracts around use cases, not around internal entity
  models"
  ([contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/));
  strength, distance and volatility
  ([dimensions of coupling](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/),
  [balancing coupling](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/));
  Spring Modulith's named interfaces and Packwerk's public folder (research); for the
  re-exports, the owner's word (2026-11-25).
- **Rejected:** an open entry re-exporting every layer through barrels: another module takes an
  inner service past the entry. The module's entry alone, the domain taking its names from it: a
  model loads the module's services, the data layer and Drizzle. Each file re-exported whole
  (`export *`): every helper and constant beside a model (`MessageText`, `maxTitleLength`) becomes
  a name others may take, and nothing tells the model entry from the domain. A list of which
  module may take which, held by `biome-imports.grit`, a new edge a line of it: the entries hold
  the coupling low, and the context map records the edges
  ([architecture.md › The context map](architecture.md#the-context-map)). The model entry as a
  file (`model.ts`, as the kernel's `./llm/model`): a model had two paths, and the entry's name
  told nothing of the folder it opens.
- **Cost:** a new edge between modules is no longer a visible line of a reviewed list; a cycle
  stays refused, by `noImportCycles` for value imports and by review for one through
  `import type`
  ([dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way)).
  A caller of a service and of a model imports two entries. A name a new reader needs is a line
  added to an entry first, and that the entry lists
  only names a reader takes is review's. An id lives in its model's `.util` file in `domain/`, as
  every other util does ([Utils apart from models](#utils-apart-from-models)). The entry loads
  its services and the data layer into every importer, so a domain, the API contract and the web
  take the model entry.
- **Guarded by:** the rows of a module's layers and of its entries in [architecture.md ›
  Dependency rules](architecture.md#dependency-rules); the domain's and the API contract's overrides
  admitting of `application/` only a model entry (`@app-template/application/*/domain`), the domain's
  tests a module's test support too; the model entry's admitting of its module only a model
  folder's `.model`, `-state` and `.util` files, never a policy or a move group, the entry, the
  services, the queues or the adapters; the entry's admitting of its module only a file of
  `services/facade/` and its assistant (`adapters/*.llm`);
  the plugin's rule of a module's entries, which refuses another module's subpath but `/domain`
  and, in tests, `/testing`; `module-publishes-a-small-surface` refuses a name past the
  entries, `dependencies-point-one-way` a cycle through the entries.
- **If reversed:** a module that imports another's entry reaches its services and
  models, and two modules can depend on each other with no tool noticing.
- **Revisit when:** a second module needs more of a module than its entry or model entry holds:
  grow the entry, never import past it.

### A module's layers

A module holds `domain/`, `services/`, `data/` once it writes a table (its tables' entities and
repositories, [The data at the centre](#the-data-at-the-centre)) and, once it reaches the
environment, `queues/` and `adapters/`, behind its entries ([Module contracts](#module-contracts));
its files reach each other through aliases that name the module (`#<module>/domain/*`). Its
`queues/` holds its events, each a `Schema.TaggedClass` of ids (`<module>.events.ts`), and beside
them its ports to the queues, a `MessageQueue.Class` per event (`<module>.queues.ts`): the module
declares what it sends where, which the chat's messager (`ChatMessager`) sends on
([Events as queue messages](#events-as-queue-messages)), and the SQS layer of `packages/aws/queue`,
which the entries provide, is the adapter. Its `adapters/` holds the services over a client, the
language model's for one ([The language model in the kernel](#the-language-model-in-the-kernel)),
and the adapters of its domain's ports. A repository is no port: a service calls its module's
`data/` repository directly.

- **Why:** `domain/` holds the rules as pure functions over values passed in, so what reads the data
  cannot sit there; it imports no part of the kernel, whose data layer would bring the backend into
  every importer of a model, so it declares its values itself, a value its table declares too
  ([Checks kept in the tables](#checks-kept-in-the-tables)), and keeps its own brands, models and
  refinements: the vocabulary is the domain's, and the data layer stays free of models ([The data at
  the centre](#the-data-at-the-centre)). The data layer's repository already is the contract a
  service needs, and a port with an adapter over it would repeat its methods; the aliases keep the
  layer in every import line, so each layer's Biome override matches the others by glob
  (`#*/services/**`). A handler and a use case call services, never a repository
  ([transport-stays-in-the-handler](../../.claude/rules/principles/flows.md#transport-stays-in-the-handler),
  [cross-module-flow-is-one-use-case](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case)),
  so each record has one owner every caller goes through.
- **Sources:** the guide's "Keep internal layering per module"
  ([styles/modular-monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/));
  `one-owner-per-record`.
- **Rejected:** ports in `domain/` with adapters over the data layer: two layers with the same
  methods. The same `#domain/*` aliases in every module: inside one workspace they would collide.
  The domain taking the data layer's schemas too: the tables would first declare a brand and a
  checked column for every id and constrained string, and own the domain's vocabulary, against
  [domain-lives-in-modules](../../.claude/rules/principles/modules.md#domain-lives-in-modules).
  A leaf package of shared values for the data layer and the domain: the values would leave
  the tables that check them, and the wire takes them through the domain's schemas.
  The domain taking the tables' values: the backend in every importer of a model. The queues'
  definitions in `services/`: the services' guard would admit
  `@app-template/packages/aws/queue`. `infrastructure/` for both queues and adapters: a queue
  class is a port, not an adapter.
- **Cost:** a service depends on the data layer directly, so its unit tests mock the data layer's
  repositories; a value both the domain and a table hold is declared twice, held in step at the
  service that codes the row ([Checks kept in the tables](#checks-kept-in-the-tables)); one entry
  opens the module whole, so another part's ban on a layer matches the names it imports, but
  the domain's, which admits only a model entry. A layer's override covers its tests, save
  the services' and the domain's, so what they need passes in its source too. A
  repository's method opens no transaction, and a service commits rows that span tables:
  [One way to open a transaction](#one-way-to-open-a-transaction). What passes every guard:
  [architecture.md › Known gaps](architecture.md#known-gaps).
- **Guarded by:** one Biome override per layer, matching every module by glob and covering the
  layer's tests, save the services' and the domain's, whose tests have one each, the domain's
  admitting of another module only its model entry and refusing every part of the kernel
  and test support, which its tests' alone admits, the
  services' admitting of `@app-template/packages/db` only `Transaction`, and neither
  `@app-template/packages/aws/queue` nor test support, nor their module's `queues/` or
  `adapters/`, and their tests' admitting test support and `queues/`; a service that sends on its
  module's `queues/` or calls one of its `adapters/` has an override of its own, which adds that
  folder or file alone
  ([The chat's work in its services](#the-chats-work-in-its-services)): the rows of a
  module's layers in [architecture.md › Dependency rules](architecture.md#dependency-rules);
  `transport-stays-in-the-handler`, a repository or the data layer in an app's handler.
- **If reversed:** a port per repository comes back with an adapter each that only delegates; a
  domain that imports the data layer's values drops its own copies, and its guard admits the
  values by name.
- **Revisit when:** a service needs a database or bucket the data layer cannot reach, or the data
  layer brands its ids and constrained strings itself, so the domain could take its schemas too.

### Layers by model folder

A module's layer folders are cut by entry and model:
[files-sit-with-what-changes-with-them](../../.claude/rules/principles/modules.md#files-sit-with-what-changes-with-them).

- **Why:** the facade lists what the module publishes, a model's files sit in one folder found by
  its name, and a setting changes with the unit whose intent it serves; the domain stays pure, so
  it holds no `Context.Service` with a layer. The owner, of the root by entry: "Why they not
  grouped well?", then yes to one folder per model.
- **Sources:** the owner's word on the ddd-structure lab; the spend-limits lab's L8.
- **Rejected:** a setting in `domain/`: a layer in the pure domain. The entry's services at the root
  of `services/` beside the model folders: the root mixes the published with folders. Facade as a
  class name or a role: a folder holds the contract, a service keeps its role's name ([Services
  named by role](#services-named-by-role)). A folder per role (`stores/`, `policies/`): a model's
  files would scatter over several folders. The shortest model name: a part that is itself a model
  (`<model>-<part>.model.ts`) would share its parent's folder. The domain's root by entry, the
  files the model entry exports from at the root: one model in two places, and a file moved when
  an outside reader began or stopped taking it.
- **Cost:** a folder of one file where a model has one inner file (chat's `assistant-reply/`,
  usage's `llm-usage-limit/` and `llm-usage-global-budget/`); a rename of a model moves its folder
  too, and a service moving in or out of the entry moves in or out of `facade/`.
- **Guarded by:** review, against `files-sit-with-what-changes-with-them` and
  `module-publishes-a-small-surface`; Biome's layer overrides match `application/*/*/<layer>/**`, so
  a file keeps its layer's bans in a model folder, the domain's but its `index.ts`, which the model
  entry's override holds: it admits any model folder's `.model`, `-state` and `.util` and refuses
  the rest of `domain/`, telling neither an inner model from a published one nor a file in the wrong
  folder, which review holds; the entry's override admits `#*/services/facade/**`.
- **If reversed:** the layers are flat again, and a reader tells a published file from an inner
  one by the entries alone; files placed by entry again put a model's files in two places, and
  the model entry's override goes back to refusing every model folder's file.
- **Revisit when:** a folder of one intent (a service and its setting) inside a model folder or
  `facade/`, which is the layout, nests another folder; or `facade/` holds more than a screen of
  files.

### The API contract in rest-api

The API contract is a workspace of its own, `apps/rest-api` (`@app-template/rest-api`), one of the
app's contracts the api imports ([Independent apps](#independent-apps)), laid out by folder as the
api is: a module's folder `apps/rest-api/<module>/` holds its group (`<module>.http.ts`), its wire
shapes apart (`<module>-api.model.ts`) and the definition of any middleware of its own with the key
it provides (`<module>.middleware.ts`: `IdentityMiddleware`, which provides identity's
`IdentityClaims` under the key `Identity`); `request/` holds the request's errors with their
middleware, `SchemaErrors` with its `RequestInvalidError`; a group of no module has a folder of its
own too (`health/`); `api.http.ts` assembles the groups and middlewares into one `Api`. Its entry
(`index.ts`) exports by name what the api reads: the `Api`, the middlewares with their keys and
errors, and a wire shape its mapper returns; its `/testing` the client the api's tests and the e2e
send with (`ApiClient`). The api's folder of the same name, `apps/api/<module>/`, holds what serves
it: the middleware's layer (`<module>-middleware.layer.ts`), the handlers and the mapper;
`apps/api/request/` the layer of `SchemaErrors`. It takes of a module only its models, ids, errors
and `ChatState`, the group a wire shape reads, through the module's model entry ([Module
contracts](#module-contracts)), never its entry, and no kernel part, package or use case, so it
loads no service, table or client; it is declared over the domain's schemas: ids, payload checks,
models and errors are the domain's own; an error's status is on its class, the annotation `{
httpApiStatus: <code> }` of `Schema.TaggedError`, and an endpoint or a middleware lists the bare
class; a wire shape is its model's json variant (`<Model>.json`), which leaves out what the model
keeps off the wire, with `.mapFields(…)` where the wire adds or swaps a field, named by an
`identifier` so the snapshot holds it once; a field the wire adds is set by the api's mapper
(`ChatMapper.build` sets `state` through `ChatState.build`), which a handler pipes on the model it
returns, in a lambda (`Effect.map((chat) => ChatMapper.build(chat))`, an argument of its `Effect.fn`
after the body). A field no client may see is declared so once, in its model ([Models with
variants](#models-with-variants)): a failed Run's `failure` is `Model.Sensitive`, so it stays in its
row, off the wire of `ApiRun` and `ApiMessage`. The contract's unit test writes
`apps/rest-api/openapi.json`; the web reads that file by path and keeps the client
`@effect/openapi-generator`'s command writes from it, checked in. Nothing of `application/` reaches
the browser, and the web declares no workspace of the app but `packages`.

- **Why:** the contract is what the api serves and its clients send, an app's contract as its
  queues are, so it sits beside them in `apps/`, apart from the code that serves it; a handler
  needs the assembled `Api`, which imports every group, so a module owning its handler would make
  a cycle. A folder of the api reaches the contract only through its entry and of the modules only
  its own, and the contract and the api share their folders' names, so one module's HTTP is two
  folders of one name. The contract has two readers as code, the api and the e2e's client: the
  web reads `openapi.json` by path. A contract that restated the domain declared each id,
  constrained string, status list and error a second time, held in step by a test that compared
  only exports of one name, over a module list no check saw; the browser needs none of it, since
  its generated client imports only `effect`. A json variant holds only the fields its model
  gives it, and a struct writes only its own fields, so a field stays off the wire with no code
  in a handler, and the domain's error classes encode themselves, so no handler translates one
  and no class marker internal to Effect is relied on. A failure's cause
  is the real error (the provider's text, SQS's error, a defect's trace): kept in the row, it
  stays with the Run as long as the Run does, where a log keeps it only for its retention and
  only for those who read the log; on the wire it could show a request id, a key's hint or a
  piece of the prompt, so every shape that carries a Run omits it.
- **Sources:** Effect's HTTP API guide, whose fixture group takes the domain's schemas
  (`repos/effect/ai-docs/src/51_http-server/fixtures/api/Users.ts`) and gives an error its
  status both on the domain's class
  (`repos/effect/ai-docs/src/51_http-server/fixtures/domain/UserErrors.ts`) and at an endpoint
  with `HttpApiSchema.status`; the api takes the first form, which `HttpApiBuilder` and `OpenApi`
  read from the class's annotations when no listing sets one (`resolveHttpApiStatus` in
  `effect/src/http-api/HttpApiSchema.ts`); moving the statuses there left the snapshot and the
  web's client as they were under `make api-snapshot`. Departs from the guide's "design
  contracts around use cases, not around internal entity models"
  ([contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)):
  the wire is the models' encoded side, held by the snapshot test; a renamed model field renames
  the wire field with no handler edit, and the contract's snapshot test stops it.
- **Rejected:** the contract in the api, each group beside its handlers in its module's folder
  `apps/api/<module>/`: one workspace for an endpoint's change, but the contract read as the api's
  inner files, not an app's contract beside the queues. A group in its module's `adapters/`, which
  no cycle forbids, as a group imports only `effect`, the domain and a sibling group: every
  process that imports the module, the workers too, would load the groups and `effect/http-api`.
  The contract as a workspace importing only `effect`: the twins, a test to hold
  them, guards for a browser that no longer imports it. A status per listing
  (`<Error>.pipe(HttpApiSchema.status(…))` at each endpoint and middleware): it kept HTTP out of
  `domain/`, but repeated one error's status at every listing, each a place to forget it. A status
  on the class only for an error HTTP alone raises, at the listing for the rest: two forms for one
  fact. A constant per error with its status: a second name for
  one class, the alias `callback-is-a-lambda` refuses. A `pick`
  of the wire's fields: every field listed again. Each wire shape omitting by name what stays
  off (`<Model>.mapFields(Struct.omit([…]))`): every shape that nests the record repeats the
  omission, where the model's field now says it once. A client generated at build time:
  typecheck and the editor would need a step first. The client held by a vitest file snapshot of
  the generator's output: a test and `@effect/vitest` in the web, where the generator's command
  and `cmp` check the same. The web importing the api's `Api`: it would install the api and the
  modules. The api's tests on the web's generated client: they assert the domain's brands,
  `DateTime` and error classes. The snapshot in a folder below the apps: the contract's test would
  write outside its workspace. A name per endpoint (`OpenApi.Identifier`): an operationId is
  unique across groups, so it repeats its group anyway. A translation per handler, an identity
  `buildApi<Model>`: `tsc` refuses the drift without them. The field read from the model's
  getter (`chat.status`): a member on a model that holds none
  ([Rules as pure functions](#rules-as-pure-functions)), and a wire field resting on the struct
  encoder reading a getter. The failure's cause in the worker's
  log alone, kept out of the Run's model: lost once the log rolls over, and apart from the Run it
  belongs to. The contract in the `application` workspace behind an entry of its own,
  `@app-template/application/http-api`: an entry with one importer, the api, a group a workspace
  away from its handler, and a ban of that entry in each override of the modules' layers.
  One folder for the whole contract: a module's group apart from the folder its handler has.
  The middlewares' layers in their definitions' files: the contract would import identity's
  authenticator and the api's error mapping. The modules'
  entries with a ban by name (`Service`, `Queue`, `Assistant`, `Repository`): it held the names
  the contract took, not what the entries loaded, so importing the contract loaded every
  module's services and Drizzle, and a namespace import (`import * as`) passed it.
- **Cost:** an endpoint's change touches two workspaces, its group and wire shapes in
  `apps/rest-api/<module>/`, its handler and mapper in `apps/api/<module>/`; a second manifest and
  package name hold files that import only `effect` and the modules' model entries. The web's
  client knows no brands, `DateTime`, `Option` or error classes (ids and dates
  are strings, an absent value `null`, an error a struct with `_tag`), and checks only what JSON
  Schema carries, so it can pass what the api refuses with a `400`: a text measured in code points
  where the api counts UTF-16 units, a rename's title the snapshot gives as a bare string; a media
  type's pattern, whose `i` flag JSON Schema lacks, is left out. A model's encoded side is its row's
  ([Entity names](#entity-names)), and the wire is its json variant's under Effect's JSON codec: but
  for the times, which that variant encodes as strings, a row form changed for the database changes
  the wire too, unless the wire shape swaps the field. A field added to a model, a secret included,
  reaches the wire unless the model declares it `Model.Sensitive`; the snapshot test stops it until
  `make api-snapshot` writes it into the diff, and only review of that diff refuses it. A domain
  error names a transport status (`httpApiStatus`), a fact of HTTP in a `domain/` the worker loads
  too, though as a plain key it imports nothing of `effect/http-api`; an error has one status across
  every endpoint that lists it, so an endpoint that needs another status needs another class; and a
  class without the key, or with it misspelled (`httpApiStatsu`), which `tsc` passes as
  `Annotations` takes any key (a wrong value's type fails `TS2769`), responds with `500`: past `make
  api-snapshot`, only a handler test that asserts that class's status stops it. A group whose every
  endpoint needs a user goes in `api.http.ts`'s first `.add(…)`, before
  `.middleware(IdentityMiddleware)`, and one that needs it on some endpoints puts the middleware on
  those: past it, only a handler that reads `Identity` fails `tsc`. The web's endpoints are
  `<group><Endpoint>`, the components follow the domain's classes (`IdentityUnknownErrorEncoded`)
  and the wire shapes' identifiers (`ApiChat`), and a schema returned in more than one form, the
  bare one and each `.pipe(HttpApiSchema.status(…))` counting as one, gets a numbered component
  (`<Class>Encoded_2`), which a wire shape's `identifier` avoids (`ApiRun` for the Run's three). Two
  checked-in files move with every wire change, and the web keeps a generator, with its command's
  peer `@effect/platform-node` pinned. Keeping the cause off the wire takes the Run's
  `Model.Sensitive` field, a message's wire shape that nests `ApiRun` in place of its select-only
  Run, and two assertions that it stays off (`listMessages`, `getRun`); a new shape built over the
  Run itself, not its json variant, or a new listing of an error with a cause, would carry it, which
  only review of the snapshot diff holds. A wire field the mapper sets is a function per model that
  has one, and a handler that returns the model without it fails `tsc`. A name a group needs of a
  module is a line in that module's model entry first, and a name the api needs of the contract
  a line in the contract's entry. Only the api, and the e2e's client through `/testing`, import
  the contract as code: a second client takes the snapshot, as the web does. `bun build
  apps/rest-api/api.http.ts --target bun --metafile` lists no input file of a service, a queue, an
  adapter, the kernel, `packages/db` or Drizzle. No check repeats that build: a model entry that
  re-exported a service's file would
  load it again, which the model entries' override refuses and only review of a domain file's
  imports holds past it; a mechanical check of that bundle is left to the web framework's work (the
  owner's word, 2026-11-25), and so is one of the browser's: the `apps/web/**` override and the
  web's manifest, which declares no workspace but `packages`, refuse a direct import of the app, but
  nothing refuses a server import that reaches the bundle through a package they admit
  (`packages/ui` importing `packages/db`).
- **Guarded by:** `HttpApiBuilder` and `Identity` under `tsc` (a field the wire adds that the
  handler's result lacks fails `TS2322` at each handler that returns it unmapped, and a group past
  `.middleware(IdentityMiddleware)` whose handler reads `Identity`, `TS377004`); the contract's
  snapshot test, and the api's handler tests of the `400`, `401`, `404` and `409` an error's class gives;
  `make api-client-check`, which compares the client with what the generator's command writes
  from the snapshot (`make api-snapshot` rewrites both); the web's manifest, which declares
  `packages` alone, so an import of the app fails `TS2307`; the `apps/web/**` override; the
  contract's override (`apps/rest-api/**`, its tests aside), which admits only `effect`, a
  module's model entry (`@app-template/application/*/domain`) and the contract's own files, so a
  group loads no api, module entry, kernel part or package, and `tsc`, which refuses a name the
  model entry does not export (`TS2305`) and, by the Effect plugin's override of
  `tsconfig.base.json`, the clock, `fetch` and `process.env` in the contract, as in
  `application/`; the api folders' clause of `biome-imports.grit`, which admits in
  `apps/api/<folder>/` of the api only that folder's files and of the modules only the folder's
  own module's entry and model entry; the apps' clause, which admits `@app-template/rest-api` in
  the api alone of the processes; and `TS2307` for a workspace whose manifest does not declare it.
- **If reversed:** the contract back in the api, each group in its handler's folder: one workspace
  less, the api's `#api/…` imports again, and the snapshot in the api's folder, the path the web and
  `make api-snapshot` read. The contract in `application/` takes an entry of its own and a ban of it
  in each override of a module's layers, and each handler imports it across workspaces. A workspace
  again restates the domain's ids, checks, models and errors with a test to compare them, and the
  web imports it instead of the generated client. The status alone reversed: each error class loses
  its `httpApiStatus` and every listing pipes `HttpApiSchema.status(…)` again.
- **Revisit when:** the web needs a brand, a `DateTime`, an `Option` or an error class on its
  side; a client, the web's included, takes the contract as code (`HttpApiClient.make(Api)`),
  which needs it to load no service or database; a model's row form must
  differ from what the wire carries; a client must show a failure's cause; or one error needs
  two statuses at two endpoints; or a second process serves HTTP from the same contract.

### A failed Run keeps its text

A failed Run's `failure` holds only `cause`, the full text of what ended it: `Cause.pretty` of
the cause that ended the Run (an `LlmError`, SQS's `QueueError`, a defect, an interrupt), or a
fixed sentence for a Run whose worker died.

- **Why:** no reader used a `reason`: the web never read it. The full text is what an operator
  needs, and every path already has it.
- **Sources:** the owner's call in the design audit.
- **Rejected:** a `reason`, the failure's tag, beside the text: a stored and wire value no reader
  branches on, with a placeholder where nothing names the end.
- **Cost:** a client tells a failed Run only by its status, not the language model's refusal from an
  error; bringing a reason back changes the wire contract and the column's shape.
- **Guarded by:** `RunFailure`'s schema in the data layer; the api's tests that a failed Run's
  wire has no failure.
- **If reversed:** `reason` returns to `RunFailure` in `kernel/data/chat/run.table.ts` and to
  the Run's wire shapes, with each path naming its tag.
- **Revisit when:** a client must tell one failure from another.

### Records open, rules called

Each table has one writer: the module that owns it, through its services; another module writes
it only through what that module's entry exports. A module may read any record (the owner's word
on reads across modules' tables: "Don't care. Allow it."). A rule another module owns is called,
never copied
([one-source-per-fact](../../.claude/rules/principles/simplicity.md#one-source-per-fact)).

- **Why:** the guide's "There is no cross-module data write—one writer per dataset": a table's
  guard and coding live in one module, so a write past its rules (a user stored without its
  credential) has no path; a rule kept in one place changes in one place.
- **Sources:** the guide's modular monolith page
  ([styles/modular-monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/));
  the guide's "Duplication is sometimes the cheapest way to stay decoupled"
  ([sharing](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/)).
- **Rejected:** the repositories open to every module for writes.
- **Cost:** a table's writes sit behind its module's entry, so a flow that writes two modules'
  tables makes two calls, each committing its own transaction; a service an
  entry exports is one more way to call another module's rule, chosen where a use case would
  have to wrap the services whose flow the call sits inside.
- **Guarded by:** the repositories in their module's `data/`, which another module cannot import
  (`biome-imports.grit`, a part reaches another only through its entries); `one-source-per-fact`
  refuses a copied rule.
- **If reversed:** a module writes another's tables again, and the owner's guards and coding
  repeat in each writer.
- **Revisit when:** a read across modules' tables needs the owner's rule, or a module is to be
  extracted.

### Composition: wrap or compose

Every unit, a model's function, a domain service, a util or a use case, starts simple and keeps
the one purpose it was made for. A change edits a unit only to fix it or to extend that purpose; any
other change is a new unit that wraps it (the same interface, adding one responsibility around
its calls for every holder) or composes it (a new name built from it, for the callers that need
what it adds). A use case composes services, ports and model rules and holds only its flow.
Minimal means less code inside each unit and no dead code, never fewer units. The rule:
`unit-keeps-one-purpose`, and `minimal.md` beside it.

- **Why:** a unit with one purpose has one reason to change, so a fix lands in one place and its
  tests stay its own; a new purpose added as a new unit leaves the tested units and their callers as
  they were. A composed unit's name says what it returns, so a caller picks it by name.
- **Sources:** the owner's principle (2026-11-19): wrap or compose, and change a unit only for a
  fix or an extension of its first intention, for models and utils as for services; Robert C.
  Martin, "each software module should have one and only one reason to change"
  ([The Single Responsibility
  Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)),
  and "You should be able to extend the behavior of a system without having to modify that
  system"
  ([The Open Closed
  Principle](https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html));
  Gamma et al., *Design Patterns* (1994): "Favor object composition over class inheritance", and
  the Decorator, also known as Wrapper; `repos/effect/LLMS.md`: "Build focused service layers,
  then compose them with `Layer.provide` and `Layer.provideMerge`", and its services'
  `layerNoDeps` with a `layer` over it (`repos/effect/ai-docs/src/01_effect/03_services/`).
- **Rejected:** folding a unit into another for its line count or its single caller: neither says
  anything of the purpose the unit holds, and the fold edits a tested unit for a purpose not its
  own. One service per model: one unit with several reasons to change. A flag or an option added
  to a unit for one caller: the unit then serves two callers.
  Every dependency of a service left open, the services it is composed over included, each
  process and test layer providing them below it: every root repeats the services' graph in
  levels of provides. An api handler group alone wires its own services so, by the owner's choice
  ([the rule](../../.claude/rules/principles/services.md#unit-closes-over-its-own-dependencies)).
- **Cost:** more units, files and layers, and longer provide lists; Gamma et al. name the price,
  "more objects (if fewer classes)". Whether a change extends a unit's purpose or adds another is
  judgement: review decides it, and the owner settles a dispute. A service composed over others
  carries them in its `layer`
  ([layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service)),
  so a wrap or a double of a composed-over service given at a root beside the holder's `layer` does
  not reach the holder: it must go under the holder's `layerNoDeps`. A rule over the reads that one
  flow applies is piped there, and a flow that forgets the pipe skips it; a rule every reader must
  apply is a service named for it.
- **Guarded by:** review, by `unit-keeps-one-purpose`, which `make review-rules` prints
  for every TypeScript diff, and by `one-owner-per-record`; `noImportCycles` refuses a unit below that
  imports the one over it. Nothing refuses a fold. `tsc` refuses a root that leaves a service's
  dependency unprovided; nothing refuses a wrap given at a root beside a holder's `layer`, which
  keeps the unwrapped service it carries.
- **If reversed:** a new purpose edits the unit nearest to it, and each unit's tests gain cases for
  purposes not its own. Services that leave their composed-over services open again
  make each root and test layer provide those below them, a level per depth of the graph.
- **Revisit when:** a chain of wraps over one unit grows so long that a caller cannot tell from the
  names which unit holds a rule; or two units change together in every change, so they hold one
  purpose, which the owner then merges; or a rule over the reads must reach every reader, so a
  service
  named for it takes the pipe; or the first wrap of a composed-over service, which each root and
  test that gives it must put under the holder's `layerNoDeps`.

### Services named by role

A module's service is named `[<Actor>]<Model>[<Aspect>]<Role>`, its file the kebab form with
`.service.ts`, its role one of a closed list, each picked by the first question its row answers yes
([name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role)):
`ChatStore` owns the chat's records, `ChatAggregator` writes the chat's aggregate, `ChatMessager`
records an ask and sends it on, `ChatReplier` does a reply's work, `LlmUsagePeriodCalculator`
decides a period. A Store is the service over one model's records; the Database and the Bucket are
where records live ([glossary.md › Store](glossary.md#architecture-language)). A new role is a row
of that table and its verb in `verb-marks-the-kind-of-work`, added in the commit of the unit that
needs it. A check that guards creating a model sits in the one unit that creates it, its Aggregator,
else the caller of its Store's `create`, a read it makes inside the creating transaction; a
concurrent create may still overshoot it
([concurrent-rule-is-a-guard-in-the-write](../../.claude/rules/principles/writes.md#concurrent-rule-is-a-guard-in-the-write)).
One actor's reads and acts on one aggregate are one `<Actor><Root>Controller`, its children's reads
its methods (`UserChatController.getMessages`, `getRun`), not a service per child model
([one-unit-per-actor-and-aggregate](../../.claude/rules/principles/flows.md#one-unit-per-actor-and-aggregate)).

- **Why:** the owner, 2026-12-15: "Read meanings of these services and add suffex, like Chat is
  more live store … Reade them as SOLID/GRASP and give them name." A role says what a caller
  holds and may do (GRASP's Controller, Information Expert, Creator, Pure Fabrication; one reason
  to change each), so a reader and a reviewer judge a unit by its name, where `<Model>Service`
  said nothing and `<Verb><Model>Service` only the method. One controller per aggregate and actor,
  the owner on joining the user's chats, messages and Runs: "ok, lets it be for now"; a handler
  group then depends on one unit per resource, and every read and act of the actor passes the
  owner in that unit, never in a handler.
- **Sources:** Craig Larman, *Applying UML and Patterns*, GRASP; Robert C. Martin,
  [The Single Responsibility
  Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html);
  the owner's names of 2026-12-15; the owner, 2026-12-16, asked for a domain-oriented name of the
  service that records an ask: "put ChatMessager".
- **Rejected:** `<Model>Service` and `<Verb><Model>Service`: no role in the name. A lint of the
  role suffix (a grit pattern over class names): the owner, "Skip it". `Guard` as a role: the
  glossary's Guard is a check by configuration. One controller per child model (a user's chats,
  messages and Runs each their own): the chat's handler group took three units for one resource.
  A Limiter for a check of the module's own records before a create: the check leaves the
  transaction that writes what it counts. `Dispatcher` (or the agent noun `Asker`) for the role
  that records a command and sends its event: the owner chose the domain-oriented `Messager`.
- **Cost:** a new kind of service is a table row and a verb before its file; the first-yes order
  is a judgement a reviewer checks. A controller's
  cohesion is logical, below communicational: its methods share one actor and one aggregate, not
  the stored values they read (a child's read takes its child's `Store` alone, an ask the root's
  `Store`, another module's check and the `Messager`), so each method may change for its own
  reason, the price of one unit per resource.
- **Guarded by:** review: `name-carries-its-role`, and the reviewer's Design pass,
  which checks each new or renamed service's role; no tool reads a class's suffix.
- **If reversed:** the `Service` suffix returns and the role table goes; a reader learns a
  service's purpose from its methods again.
- **Revisit when:** a role keeps one unit for long and another role could absorb it, or a unit
  fits two rows; a controller grows past its aggregate's children, when joining or splitting it
  is the owner's call ("ok, lets it be for now").

### Rules as pure functions

A business rule is a pure static of its model's group of its kind (`RunPolicy.ensureUnstarted`,
`RunMove.start`, `RunState.isActive`), beside the model and not on it, typed over the fields it
reads; a service composed over a `<Model>Store`, or a use case, only reads, calls it and writes, and
the `<Model>Store` holds none
([business-rule-is-pure](../../.claude/rules/principles/business-rules.md#business-rule-is-pure),
[business-rule-is-pure](../../.claude/rules/principles/business-rules.md#business-rule-is-pure)).
Every exported function that is not a service, in any folder, is a static of a group, so each call
reads `<Group>.<verb>`
([operations-grouped-by-meaning](../../.claude/rules/typescript/typescript.md#operations-grouped-by-meaning)).

- **Why:** a pure piece is tested with plain values and no layer, and a new rule combines pieces
  that are already tested instead of repeating their logic; a service reads as reads and writes.
  The rule applies to any value of the shape it takes, wherever it comes from (`RunMove.start({
  ...run })` and `RunState.isActive({ status })` compile), and the model stays a model: its
  fields, variants and codecs. A group names the kind of a rule at its call, so a reader tells a
  check from a move by the class alone. `this` in a static is the class only when called on it:
  passed as a value (`const ensure = RunPolicy.ensureRetryable`), it is `undefined`.
- **Sources:** the owner's review of the members (2026-11-25): "models should stay model but
  could injected into methods. Because we could have anywhere chat (any shape) and these methods
  could be applied as clean functions and business rules"; the owner's word (2026-12-14):
  "Business logic (policies, etc) should not be used inside base service (which wrap
  repositories)".
- **Rejected:** the check written inline in the service's body: only a layer over fakes tests it,
  and the next service that needs it copies it. The rule's body moved into the class: it would apply
  to the class's instances alone, never to a variant or another shape. Members over the functions
  (`run.start()`, a getter `chat.status`), a shape this decision held before: two names per rule, a
  getter that `Equal.equals` and `Hash` call, and a wire field read from a getter. The rules as
  plain exported functions in the model's file: a model's file read as rules beside its schemas, and
  a function's kind only in its name. The function typed over the class (`(run: Run)`): a struct of
  the same fields would fail to compile once the class has any member. A group file with a suffix of
  its own (`.policy`): a new row of `name-carries-its-role` for what `<owner>-<what>.ts` names.
- **Cost:** a class per kind, which Biome's `complexity/noStaticOnlyClass` refuses, so one
  override in `.misc/lint/biome.base.json` turns it off for the folders and files that hold such
  groups, and a static-only class anywhere else stays refused; a static declared after one that
  reads it at load is `undefined`, so a group orders its statics.
  Each rule's signature names the fields it reads, a check that returns its record a type
  parameter, and a model with moves one exported `<Model>Fields` type; a combination keeps its
  name however few its callers ([Composition: wrap or compose](#composition-wrap-or-compose)).
- **Guarded by:** review, by `business-rule-is-pure` and
  `business-rule-is-pure`; the groups'
  unit tests, in `__tests__/domain/<model>/<group file>.test.ts`, calling the rules with plain structs,
  which `make typecheck` refuses once a rule is typed over the class, and passing a static as a
  value (`move: RunMove.start`); the model's test that two records of the same fields are equal.
- **If reversed:** the groups go and their statics become functions of the model's file, or
  members of the class; with the rules out of the domain, they move back into the services'
  bodies, and their tests need layers.
- **Revisit when:** a group outgrows one file, or a rule needs more than its record.

### Utils apart from models

One `<model>.util.ts` per model that needs one holds the model's branded id and the pure steps with
no domain meaning that the module's code shares (`MessageText.isBlank` in `message.util.ts`),
importing only `effect`, `packages/schema` and other util files, never a model
([name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role), its `.util`
row).

- **Why:** a reader of a model sees only the rules it states, where `Option` and `Array` plumbing
  beside them read as rules; a util generic over its types is tested once with plain values, and a
  rule over it only for what it adds. One util file per model, not per value: a reader finds a
  model's id and its helpers by the model's name, and an id is the same leaf as a helper (it
  imports no model, a model imports it). The domain is the
  most restricted importer, so a util there reaches every layer of its module.
- **Sources:** `unit-keeps-one-purpose`; `effect-module-for-the-shape`
  (write with effect's modules).
- **Rejected:** `*.lib.ts`: "lib" is on Package's avoid list. Utils in `packages/` from the start:
  the domain's guard would admit a package for helpers one module calls. A `utils.ts` per module: a
  file with no value in its name collects anything. A util file per value (`text.util.ts`,
  `id.util.ts`): a value's name a reader has to guess. A separate `<model>.id.ts` per aggregate,
  as `repos/alchemy`'s examples do: two kinds of leaf file for one role. A rename of a built-in
  (`Effect.fromOption`): a second name for one call.
- **Cost:** a judgement per function, rule or util, which review makes and the owner settles; a
  helper two models share sits in one of them, the one that calls it first, and the other imports
  that util file. A util a second workspace needs moves into a package, and the domain's Biome
  override then admits that package by name, as it admits `@app-template/packages/schema` for
  `SchemaId.build`.
- **Guarded by:** review, by `name-carries-its-role`; Biome's `noImportCycles`
  refuses
  a util that imports a model importing it back; nothing refuses a rule written in a util.
- **If reversed:** the utils go back into the model files beside the rules they serve, and each
  aggregate's ids back into an `.id` file.
- **Revisit when:** a util is needed outside one module, or a util starts to import a model, so
  it was a rule.

### Models with variants

A domain model is a `Model.Class` of `effect/schema` over one field list, and a service codes its
rows through the statics of `packages/schema`'s `RowCodec`, which take the model
([effect-model-variants](../../.claude/rules/data/models.md#effect-model-variants),
[storage-crossed-in-one-place](../../.claude/rules/data/models.md#storage-crossed-in-one-place)).
`makeUpdate` drops from its input the keys the update variant renews, found by Effect's own marker,
never by name: a field the select variant holds whose update field is `Overrideable`, typed with the
`Override` brand (`updatedAt` of a Chat and a Run), one rule for the type and the run time, so the
variant moves it to now whatever the caller passes, fields or a record as read, and keeps any other
value the type accepts. Its `set` and `row` hold the input's fields and the renewed keys alone, so a
write sends the columns it changes, and a column another writer changed between a service's read and
its write keeps that writer's value ([database.md › Guards](database.md#guards)).

- **Why:** as a `Schema.Class` a model said only what a read returns, so what a write and the
  wire needed sat beside it: a struct of the model's own fields for a write to encode, an id
  generator each service yielded in its `make`, a `DateTime.now` in each service that wrote a
  record, and a wire shape per model that omitted by name what no client may see. A variant
  states each of those once, in the field's declaration: a new field says in one place whether
  an update may set it and whether it reaches the wire, and a service's create reads as build,
  encode, insert.
- **Sources:** the owner's choice among three versions built on the same models, this one and
  the two of Rejected; `repos/effect/packages/effect/src/schema/Model.ts`; the trial recorded in
  [roadmap.md](roadmap.md) under "Effect SQL and `Model.Class` in place of Drizzle".
- **Rejected:** variants of our own from
  `VariantSchema.make` (select, insert, update), with our own fields for the id, the times, a
  field written once and one only read: the same unstable module underneath, the fields `Model`
  ships written again and kept by us in `packages/schema`, and no json variant, so each wire
  shape still omitted by name. A plain `Schema.Class` with constructor defaults for the id and
  the times: one shape for every use, so an update's set was the whole record encoded, the
  fields written once included, and nothing in a field's declaration kept it out of an update or
  off the wire. The ids kept on a generator over `SecureRandom` that a service yields in its
  `make`, beside the variants: a test could fix an id, for a generator in every service and an
  id passed to each insert by hand. The codec built at each call
  (`SchemaCodec.decode(Schema.Option(<Model>))`, `SchemaCodec.encode(<Model>.insert)`): the read's
  shape or the
  variant spelled again in every call, where `RowCodec` names it once. The codec statics on each
  model (`<Model>.decodeOne = SchemaCodec.decode(Schema.Option(this))`): each model imported
  `packages/schema`'s codecs and held a static per shape its service coded, where a model imports
  only `effect`, ids and other models. The omit of `updatedAt` by its name (`makeUpdateWith`): a
  renewed field of another name kept its old value, where the marker finds it. A static per step
  (`encodeInsert` beside `insert.makeEffect`): two calls at each write for one act. The omit of
  `updatedAt` in the Run's static alone: a Chat made from a record as read kept its old
  `updatedAt` in the row, as the Chat's model test showed before the omit.
- **Cost:** an id no longer comes through the `SecureRandom` service: `Model.UuidV7Insert` reads
  `globalThis.crypto`, so no test layer fixes one, and a test asserts an id's form (`isUuidV7`)
  and builds its expected record with it. Each time is its own read of the clock, so on a live
  clock a new record's `createdAt` and `updatedAt` can fall on either side of a millisecond, and
  nothing may rely on their being equal. `Model` and
  `VariantSchema` are `@stability unstable`, so an Effect release may change them
  (`repos/effect/MIGRATION.md › Unstable Module System`). A constructor default applies in the
  update variant too, so `makeUpdate` makes the whole value and keeps of it the input's keys and
  the renewed ones; generic over the model, its types name none of the variant's keys, so
  `RowCodec` asserts the kept shape, the variant's fields optional and the renewed ones present.
  A record as read still writes every column it holds, safe only under a `where` that holds the
  field each rival write moves, as a Run's status. A model carries six variants and the app
  reads four of them (the class, `insert`, `update`, `json`). A service still names its model
  at each read and write and builds the record it returns from what the variant made. The
  type finds a renewed key by its brand; a brand leaves the AST as it is, so the run time reads it
  off the schemas `Overrideable` composes (`schema.to.identifier`): an Effect release that builds
  `Overrideable` otherwise renews nothing, and `RowCodec`'s test of a record as read fails.
- **Guarded by:** `tsc` at each service's insert, where the repository takes the table's full
  row ([Entity names](#entity-names)); the services' unit tests, which assert a new id's form
  and each write's row or set; the api's snapshot test and its two assertions that a failure
  stays off the wire; `RowCodec`'s types, which refuse a row of another shape, a field written
  once and a kept field of another type, no test pinning them; `RowCodec`'s test that a field
  the input leaves out stays off the row, though the variant defaults it; review, by
  `storage-crossed-in-one-place`. Nothing mechanical refuses a `new <Model>(…)` with an id
  or a time made by hand, nor a record as read passed to an update under a `where` no rival write
  breaks.
- **If reversed:** the models are `Schema.Class` again: a struct of each model's own fields
  returns for its writes, an id generator over `SecureRandom` for its ids and a `DateTime.now` in
  each service for its times, and each wire shape omits by name what no client may see.
- **Revisit when:** an Effect release changes or drops `Model` or `VariantSchema`; a test or a
  flow must fix a record's id before its insert; a rule needs a new record's two times equal; or
  a model gains a second stored form its variants cannot state.

### A Run's guarded moves

A Run's status moves are plain transitions, the statics of `RunMove` (`RunMove.start(run)`,
`RunMove.complete(run, replyId, usage)`, `RunMove.fail(run, cause)`, each named for the move it
makes, not the status it reaches, as the started Run's stored status stays `generating`,
[Rules as pure functions](#rules-as-pure-functions)). Each is written through
`RunStore.update(from, to)`: it writes `to`, the Run the move made, under the id and the status
of `from`, the Run the caller read or last wrote, so a caller hands over the two Runs it holds,
never a `where` (`runs.update(run, yield* RunMove.start(run))`). `update` stamps `updatedAt`, and a
write whose guard matches no Run dies in `RunRepository.update`. `RunMove.fail` takes the `Cause`
that ended the work and keeps its full text (`Cause.pretty`). The chat's moves are
`ChatAggregator`'s: its `fail` writes `RunMove.fail` through `update`, and its `start` reads the
message's active Run through `RunStore.getOne({ userMessageId, chatId, userId, status:
activeRunStatuses })`, `RunNotFoundError` by the message when it has none, refuses one some
worker started through `RunPolicy.ensureUnstarted(run)`, `RunStartedError`, failing that Run as it
was read, and writes the start. The api fails the Run it stored and sent: a refused send's
`aggregates.fail(run, Cause.fail(error))`, written under `queued`, so a Run a worker settled
meanwhile, as SQS took the message after all, dies on the write's guard and the request responds
with `500`; it never reads, fails or returns another Run of the message. The worker's
`ChatReplier.reply` starts the Run through `aggregates.start(where)` in one uninterruptible step.
The method is uninterruptible but for the answer, and the answer's tail (`Effect.onError`) fails
exactly the Run the start wrote, `aggregates.fail(started, cause)` under `generating`, on whatever
ends the answer, an interrupt included. A move the model's table refuses
dies with `RunStatusInvalidError`: every caller moves a Run it has just read or moved, so a refusal
is a bug, and a race dies on the write's guard instead. A reply writes the Run twice, `generating`
then `done` (or `failed`), and a client polling it sees only `queued`, `generating` and the end.

- **Why:** the guard on the status read is part of a move's write, so the service that owns the
  Run's records holds it once, in `update`: it takes the guard from the Run the caller holds, so a
  caller can neither forget it nor name a status of its own. The move is the model's and the write
  the service's plain update, one method for both, and a move that takes an argument
  (`RunMove.complete(run, replyId, usage)`) needs no lambda at the call. The worker's tail holds
  the Run its start wrote, so it fails that Run alone: a reply that dies after its Run was failed
  elsewhere and retried fails no later Run, and a delivery that loses the start to a rival dies
  before its tail exists, leaving the rival's reply to finish. The failure's text and the rule
  that a reply takes
  only an unstarted Run are the Run's, so the model holds them and the reply's start calls the rule
  ([The chat's work in its services](#the-chats-work-in-its-services)). One started status: a
  status of its own before `generating` lasted one read of the chat's history, and no code branched
  on it.
- **Sources:** the owner's call in the design audit (2026-11-21): the moves without a service of
  their own, written by the caller through `RunStore`, and the tail failing the Run the body
  holds; the owner's call of a service's `where` in model values alone (2026-11-24); the owner's
  review of the members (2026-11-25): "I think we could set these methos, but instead move we
  could use simple update function"; [Composition: wrap or compose](#composition-wrap-or-compose),
  a guarded write of its records being the unit's own purpose; the owner's call of the message as
  the worker's one key; the owner's call of one read, `getOne(where)`, and one `RunNotFoundError`
  carrying the read's key (2026-11-21); the owner's refusal, for the api, of a refused send that
  fails a later retry's Run (2026-11-21).
- **Rejected:** each caller writing the guard (`update(moved, { id, status: [run.status] })`):
  the guard repeated at each site, where one could drop it. The tail failing the message's active
  Run, read again or written by the message (`{ userMessageId, status: active }`): a reply that
  died after its Run was failed and retried failed the retry's Run, and a write by the message
  still needs a Run for the transition. The start inside the guarded region, or plain before it:
  an interrupt between its write and the handler left the Run started until the next delivery.
  `RunStartedError` failing no Run: a dead worker's Run would stay `generating` and its chat busy
  for good. The moves as named methods of `RunStore` (`start`, `fail`): the plain store would know
  each transition. The api failing by the message: a refusal that arrives after SQS took the
  message, a worker failed the Run and the user retried failed the retry's Run, and the request
  responded with it. The api's refused send on a settled Run returning the Run as the request
  created it: the write's miss is a defect the code cannot tell from a chat deleted meanwhile, and
  catching it hides a bug. The reply's read and `RunPolicy.ensureUnstarted` in the event's
  handler: a rule's call in a flow. The check folded into `RunMove.start`: a transition of two
  conditions, against the model's pieces of one each. The refusal as a typed failure: it rode
  every signature, no caller could raise it, and each one turned it into a defect. An error with a
  `reason` per read: no caller tells the reads apart.
- **Cost:** the start's read and write hold off an interrupt, so a shutdown waits for them. The
  start fails a dead worker's Run itself, a second place beside the tail that fails a Run. A Run
  settled or deleted under the reply makes the tail's write die, so an assistant's error on a Run
  whose chat was deleted meanwhile ends the handling as a defect, which the queue's `MessageQueue`
  consumer logs, not as the handler's warning; a dead worker's Run settled between its read and its
  failure dies the same way. `update` takes two Runs a caller could mismatch: a `to` made from
  another Run than `from` writes that Run's status, failure and reply onto `from`'s row, and the Run
  it returns carries `to`'s id; only the call's form (`runs.update(run, yield* RunMove.<move>(run,
  …))`), the block of `business-rule-is-pure` and review hold it.
  `RunStore.update`'s form departs from the other services' `update(to, where)`. A where that fits
  both of `RunWhere`'s members compiles, and is read under every field it holds. The api's `404` for
  a Run carries `where: { id }`, and its schema lists the `userMessageId` key the api never sends. A
  refused send whose message SQS took after all, once a worker settled the Run, responds with `500`.
- **Guarded by:** `RunStore`'s unit test: `update` writes each move's Run under the id and the
  status of the Run it moved from, an update of a Run moved since dies on the write's guard,
  `getOne` that finds no Run fails `RunNotFoundError` with the read's key alone, by `id` or by
  `userMessageId`, and reads under the filter its `where` names, a user's by `id` or a message's
  by its statuses; the groups' tests of the moves, a refused one dying, `RunMove.fail`'s full
  text, and `RunPolicy.ensureUnstarted`; `ChatAggregator`'s: `start` of a generating Run fails
  `RunStartedError`, failing that Run, and `fail` writes the Run failed under the status it was
  read in; `ChatReplier`'s: an interrupt while the start reads
  still starts the Run and then fails it, a reply that dies after its Run was failed elsewhere and
  retried fails no Run, a delivery losing the start to a rival fails none; `ChatMessager`'s, a
  refused send that fails the Run it stored by its id, reading no Run, and one whose Run a worker
  settled that dies on the guard; review, by `business-rule-is-pure`.
- **If reversed:** `RunStore.move(run, transition)` returns over `update(to, where)`, the
  callers passing the transition, a lambda where it takes an argument; with the moves out of the
  callers, `MoveRunService` returns over `RunStore`, holding the guard, the reply's start and
  `fail`.
- **Revisit when:** a move needs a guard other than the status read and the model's rule.

## The kernel and the data

### One kernel

One kernel workspace, `@app-template/kernel`, with one entry per part
([architecture.md › The three rings](architecture.md#the-three-rings) lists them), holds the data
and the boundary's configured clients and no service rule; `packages/*` is configurable and knows
no app.

- **Why:** the settings and the clients' wiring are one kind of code: this app's tools and
  data. One workspace keeps one manifest and one project.
- **Sources:** the guide's "Keep the kernel tiny" and "shared 'domain' utilities are treated as a
  smell"
  ([integration-of-bounded-contexts](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/),
  [styles/modular-monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)).
- **Rejected:** a package per kernel part: a manifest per part for one app's tools. The AWS
  resources and their naming rule (`ResourceName`) in the kernel: no app reads them at runtime,
  as the bindings hand a Lambda its physical names, and the kernel cannot import `runtime/` (a
  `tsc -b` cycle); they live with the stack in `runtime/resources/` and
  `runtime/common/resource-name.ts`. A module's services re-exported by an app's entry for
  `runtime`, so it would import no module: the app's entry would carry names the app itself never
  uses.
- **Cost:** one manifest declares every client's dependency, so the linker no longer stops a module
  reaching a kernel part it does not use, and inside the kernel the data's direction rests on Biome,
  not on `tsc -b`. One entry per part opens a part whole, so the layers that may take only its
  tables and the bucket are held by the imported names (`*FromConfig`, `DatabaseClient`).
- **Guarded by:** the kernel's, `packages/*`'s and `runtime`'s rows of
  [architecture.md › Dependency rules](architecture.md#dependency-rules), what their *Refused by*
  leaves to review held by `dependencies-point-one-way`; `modules.md` beside it refuses
  a service rule or a model in the kernel.
- **If reversed:** split into packages, the kernel's parts gain a manifest and a project each;
  with service rules in it, the kernel becomes the shared domain the guide calls a smell.
- **Revisit when:** a kernel part grows dependencies most modules must not reach; `/data` is the
  first candidate for a workspace of its own.

### The language model in the kernel

`kernel/llm` configures Anthropic's client (`LlmClient.layerClientFromKey`: the key given, a
10-minute wait for a byte, and metered, each request's usage handed to the record a caller gives
`LlmUsageMeter.withRequestUsageRecorder` around its calls, by default nowhere, the recorder's tag
internal to the part and the record knowing no user; `layerClientFromConfig` over it, the key of
`ANTHROPIC_API_KEY`). It declares the meter generic over its owner, `LlmUsageMeter`
(`billTo(owner)` piped on the calls it bills), in `@app-template/kernel/llm/model`, which loads
no client: the module that owns the price and the row extends `LlmUsageMeter.Class` with its
owner's type and implements it by `LlmUsageMeter.make` over how one owner's request is recorded
(usage's `UserLlmUsageMeter`, its owner `{ userId, purpose }`, which its entry exports), so a
script or a worker with ids of its own meters with its own owner. It holds the
app's call policy in three pieces, `LlmCall.retry`, `LlmCall.failAsLlmError` and
`LlmCall.ensureFinished`, and `LlmCall.ask`, their composition in the one order `tsc` admits, a
caller piping `ask` or the pieces it needs
([parts and a preset](../../.claude/rules/principles/functions.md#plumbing-is-functions-and-a-preset)),
with its one final error,
`LlmError`, behind an entry of its own, `@app-template/kernel/llm/model`, that loads no client. Over
it `chat`'s `adapters/` holds one assistant for the chat, `ChatAssistant`, a `Context.Service`
with its `static layer` and a method per output asked of the language model: `reply`, the chat's
next message from its context, `summarise`, the summary of what a cut leaves out, and
`proposeTitle`, the chat's title from its opening text. Its `make` builds a model per output with
`AnthropicLanguageModel.make`, of the reply's model (the reply's and the summary's) or the title's,
named by its layer's argument, each with its request settings; every method pipes `LlmCall.ask` and
fails with its `LlmError`. The prompts are the statics of a class of their own,
`ChatAssistantPrompt`, as a service's `make` cannot read a static of its own class: the class sits
in its own base expression, which `tsc` refuses (TS2506). The domain keeps what the assistant
takes (`Message`) and what its reply returns (`AssistantReply`), which the model entry exports to
the tests' doubles; the title's schema is declared beside the assistant, and a failed Run keeps
the error's full text ([A failed Run keeps its text](#a-failed-run-keeps-its-text)); no port
stands in front of the service. A service of the chat's worker yields the assistant, a unit test
swaps its layer for one fake, and the suite builds its layer over a recording client.

- **Why:** one source for how the chat speaks to a language model: its prompts, its models and
  their request settings read in one file, so a change to one output is made beside the others it
  must agree with; the owner's call. With one
  implementation, a port in `domain/` and an adapter constant only restated the service's
  shape: the class with its `layer` is the contract, and `Layer.succeed` of the same class is
  the double. The call policy is the app's for any model call, not chat's, so it lives once
  beside the client and a second module that asks a model pipes the same function; its error
  goes with it, so every caller names the same outcome and no module restates it. One error, not
  one per way the answer ended: no code branches on which, so a refusal reads from the cause's
  text (`finish reason content-filter`), as every other end does. The
  kernel configures the client from its settings, and the assistant,
  which holds Anthropic's request settings anyway, builds its models where it uses them; the
  client stays a leaf the worker provides once.
- **Sources:** `docs/knowledge/ai.md`; `layers-are-statics-of-their-service` (a service's layers
  are statics, the client a leaf left open); `name-and-body-say-one-thing` (5: a unit
  below functional cohesion names its kind).
- **Rejected:** an assistant per output (a reply's and a title's service, each with its fake):
  each caller then saw only its method, but how the chat speaks to the model was spread over two
  files that had to agree. One `Assistant` port with one adapter (`AssistantLlmFromConfig`): an
  interface with one implementation. A base class or a shared service holding the retries: an
  inheritance or a third service for what one function does. The assistant closing the client
  in its `layer`: a leaf the rule leaves open. A builder in `kernel/llm` taking
  a purpose: its parameter was typed by Anthropic's request settings, so the assistant held one
  provider's settings all the same. The module's own errors passed to `LlmCall.ask` as two
  constructors: every module that asks a model would declare the same error again and a mapping
  for it, and the domain's guard, which admits no kernel error, would gain nothing by it. Each
  method mapping `AiError` with its own `mapError`: the retry and finish-reason policy copied per
  method. A `packages/` workspace for the policy: a tool for every app for some 40 lines of this
  app's policy.
- **Cost:** every reader of `ChatAssistant` sees all three methods, held together only by their kind
  (logical cohesion: the chat's calls to a language model), and its one fake scripts each, one a
  case leaves out dying on its first call; the guard no longer tells one service's
  assistant from another's, so nothing but review keeps the title generator off `reply`. The
  worker's handlers match the assistant's error by its tag (`'LlmError'`) and import
  nothing of `kernel/llm`. The `application/use-cases/**` override, the layer's guard, which
  the first use case adds, covers the use cases; it admits `@app-template/kernel/llm/model`, for
  names matching `Llm…Error` only, so a use case may name a kernel error; the domain's admits none.
  A use case that names one imports a class whose file names the provider's package, so loading it loads
  `@effect/ai-anthropic`; a second provider adds a `layer<Variant>` to the assistant, not a
  second adapter of one port. `@effect/ai-anthropic` is a runtime dependency of the `application`
  workspace and of the kernel. An operator tells a refusal from any other end only by the
  cause's text, not by a tag. No test checks the 10-minute wait, nor a request setting beside
  the model.
- **Guarded by:** the rows of a module's `domain/`, `services/` and `adapters/` and of
  `use-cases` in [architecture.md › Dependency rules](architecture.md#dependency-rules) (the
  domain and the use cases take of `kernel/llm` only `/model`'s errors, by name; no service but
  `ChatReplier`, `ChatContextBuilder` and `ChatTitleGenerator` import the `.llm` file, so only
  they reach the assistant; a use case reaches it through the module's entry, which nothing
  refuses);
  the assistant's suite over a recording client.
- **If reversed:** a port comes back in `domain/` with an adapter constant that only builds the
  same shape, with a fake branch per method; errors
  back in a module mean the module's own pair and a mapping for `LlmCall.ask` to take.
- **Revisit when:** a second provider lands, or a domain service other than a worker's, which may
  not import `adapters/`, needs an assistant: then a port in `domain/` returns for that
  call.

### The data at the centre

`kernel/data` holds the database's tables and relations, one `DatabaseClient` over every table, and
the bucket's objects with their repository; it imports only `packages/*` and takes its clients from
the context. The tables stay in `public` with their foreign keys. Where a table's repository and
entity live, and who writes the table: [Records open, rules called](#records-open-rules-called).

- **Why:** the data is the app's source of truth; one place declares the database and the bucket,
  joins and foreign keys included, and every module's services read what they need; the domain
  declares its own values ([Checks kept in the tables](#checks-kept-in-the-tables)).
- **Sources:** departs from the guide's "share a physical database, but not each other's tables"
  ([styles/modular-monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/))
  and "The service that writes to a table owns that table"
  ([managing-operational-data](https://software-architecture-guild.com/guide/architecture/boundaries/managing-operational-data/)).
- **Rejected:** a Postgres schema and a typed Drizzle per module, no key across modules:
  boundaries on data the app reads as one. The tables, repositories and models together in the
  kernel: a shared domain, the guide's coupling magnet.
- **Cost:** most features change `kernel/data`; a table's value is the domain's too, so changing
  it changes the model's declaration; a module can be extracted only with its tables
  carved out of the data layer.
- **Guarded by:** the `kernel/data` row of
  [architecture.md › Dependency rules](architecture.md#dependency-rules);
  `domain-lives-in-modules` refuses a model or a service rule there; the repositories' e2e.
- **If reversed:** a schema and a Drizzle per module, one migration; every join and foreign key
  across modules becomes a read through the owner.
- **Revisit when:** a module is to be extracted, or two modules' data stop being read together.

### Entity names

The data layer's names end in `Entity` (`ChatEntity`, its `Where` and `Set`);
its repositories are `<Name>Repository`; a table lives in `<name>.table.ts`, its entities in
`<name>.entity.ts`. An entity is the shape every read returns, so `ChatEntity` and
`MessageEntity` nest their Run. The domain's records are models, and a model is the
codec of its own row: its encoded side is the row of its one table, the rules read its type side
only, and its service codes its row through `RowCodec`'s statics, which take the model, over
the generic `SchemaCodec.encode` and `SchemaCodec.decode`, a read through the model in the
read's shape and a write through its insert or update variant
([Models with variants](#models-with-variants)), with no mapper per model. A second stored
form of a model brings back a mapper that lays the model's schemas over that form's columns.

- **Why:** a reader tells the data's view from the domain's by the name alone, and a table from its
  entity by the file; tables that import only tables leave the entities free to nest one another
  without an import cycle. A stored field is declared in the table and the model, which the wire
  takes as it is, with no third list in a mapper.
- **Sources:** the ticket's naming survey; `name-carries-its-role`.
- **Rejected:** a flat entity beside a second one with its Run: a second name for the one
  shape every read returns. The service composing a chat from two repositories: two queries and a
  grouping where one relational read serves. A mapper that lays the model's schemas over the
  columns (`<Model>FromEntity`): a second list of the model's fields. A mapper beside the model
  that only names its codec pair (`encode<Model>`, `decode<Model>`): a second unit per model for
  what `RowCodec` holds once for every model.
- **Cost:** a table has two files where it had one. A model's declaration says how its row stores
  a value (`null`, a `Date`), and a column the model lacks is dropped by a read. A service names
  its model at each read and write (`RowCodec.decodeOne(<Model>)`), and a read of another shape
  adds a static to `RowCodec`, for every model.
- **Guarded by:** `name-carries-its-role`; the `kernel/data/**` override keeps models out;
  the repository's `insert`, which takes the table's full row, so a column the model lacks or a
  model field its row cannot take fails typecheck at the service's insert.
- **If reversed:** a rename, and the tables back into the entity files, where nesting reads
  bring the import cycle back; each mapper lays the model's schemas over its columns again, and
  every call of a model's codec moves to its mapper, each named by `tsc` at its insert or read.
- **Revisit when:** a table needs a read shape other than its entity's.

### Checks kept in the tables

The tables keep their checks: the data layer declares the enums' values and the checks' limits
and patterns for its tables, and a model declares its own for its schemas, never importing the
table's; a service, which imports both, holds the two in step.

- **Why:** the database stays a guard against any writer, as the partial unique index already
  is. A model that imported the table's value would load the data layer, and with it the
  backend, into every importer of the model.
- **Sources:** the guide's "Foreign keys, views, triggers, and logical invariants encode coupling
  between tables"
  ([managing-operational-data](https://software-architecture-guild.com/guide/architecture/boundaries/managing-operational-data/));
  the owner's words for the values (2026-11-25): "if model will import kernel data this is
  wrong, it very easy to include backend", settled as the model declaring its values itself and
  the table its own ("lets for now").
- **Rejected:** the checks dropped, the rule only in the modules: the database would accept a
  row the app never writes. The model importing the table's value: the data layer in every
  importer of a model. A leaf package of values both import: the values would leave the tables
  that check them.
- **Cost:** a rule lives twice, as a check and as a model's refinement, and each value twice, in
  the table and in the model; the model's side may add to the check (trimming every whitespace,
  capping a title's length, which only the domain caps), never accept less. A field a JSON
  column's shape makes optional on one side alone passes every check, harmless as a decode drops
  the extra key.
- **Guarded by:** `make typecheck` at the service that codes the row, where the repository takes
  and returns the table's row: an enum's value or a required field of a JSON column's shape
  changed on one side fails there; the active statuses, which only the index's predicate reads,
  by a case of `run-store.service.test.ts` that compares the domain's list with the kernel's; the
  data layer's e2e check the table's side ([tooling.md › Tests](tooling.md#tests));
  `make migration-check`.
- **If reversed:** a migration drops a check, and a writer past the services can store a row no
  model decodes.
- **Revisit when:** a rule cannot be a check, or a model needs a value its table cannot state.

### Guards in the write, no lock

A rule two writers could break between a read and a write is a guard in the write itself (a
partial unique index, an `UPDATE … WHERE` on the state read), and no read takes a lock. A write
that misses the row it names dies, so the loser of a race writes nothing and rolls back whole.

- **Why:** the checks run as pure functions over a plain read, before every write; a lock would
  tie the check to the transaction and hold rows while other work runs.
- **Sources:** [database.md › Guards](database.md#guards);
  [flow-commits-whole-or-writes-nothing](../../.claude/rules/principles/writes.md#flow-commits-whole-or-writes-nothing).
- **Rejected:** a `FOR UPDATE` read before the check: the loser would wait and then get its
  domain error, but the read would carry an option that changes its contract.
- **Cost:** a loser that read before the winner committed dies with a `500`, not a typed refusal; a
  loser that reads after it gets its `409`.
- **Guarded by:** the repositories' writes die on a missed row, each with its e2e; the e2e race
  of two asks of one chat asserts one stored, one refused.
- **If reversed:** the reads take `forUpdate` again, and a check whose loser must get a domain
  error waits on the winner's commit.
- **Revisit when:** a race's `500` reaches users often enough to need its own refusal.

### One way to open a transaction

A transaction opens only through the `Transaction` service of `@app-template/packages/db`, its
`run` piped on the writes it commits or passed as their function's last argument, and a
repository's method is one statement that opens none. Rows of one module that commit together,
one table's each, are a method each, which the module's service holding them commits in one
`run`.

- **Why:** one place decides what commits together, the module's service that orders the writes,
  never a repository below it. Services of one module nest: a `run` inside a `run` is a savepoint
  of the outer one, so a service that commits its rows inside another's transaction of the same
  module leaves that transaction whole.
- **Sources:** Effect SQL's `withTransaction`, which `Transaction.layer` wraps:
  `makeWithTransaction` "uses savepoints for nested transactions"
  (`node_modules/.bun/effect@4.2.1/node_modules/effect/src/sql/SqlClient.ts:674-675`, its
  `SAVEPOINT` at `:391` and `:411`); the cases of `Transaction` that nest a `run` in a `run`
  (`packages/db/__e2e__/db-transaction.e2e.ts`); the owner's words "use single transaction" and
  "allow transaction in services if it doesn't breake upper transactions".
- **Rejected:** a repository method that opens its own transaction for one record's rows in two
  tables, as `UserRepository.insert` did for a user and its credential: two ways to open one, and
  the service could not see or extend what commits together.
- **Cost:** `UserRepository.insert` is callable without `insertCredential`, so a caller that
  leaves the second out stores a user with no credential. The traces change shape:
  `UserRepository.insert` is one statement's span and `UserRepository.insertCredential` a span of
  its own, both under the `sql.transaction` span the service's `run` opens.
- **Guarded by:** `UserStore.create` being the one caller of `insert` and `insertCredential`; the
  api's e2e of a refused credential (`apps/e2e/api/identity.e2e.ts`), which keeps no user; the
  cases of `Transaction` that nest a `run` in a `run`; the services' Biome override, which admits
  of `@app-template/packages/db` only `Transaction`
  ([A module's layers](#a-modules-layers)); `repository-question-is-a-where`, in review, a
  repository that opens a transaction.
- **If reversed:** a repository opens a transaction for the rows it writes together, and a
  service holding it can neither add a write to them nor see from its own code what commits.
- **Revisit when:** a record's rows in several tables are written by more than one service, so
  one caller no longer guards the pair; or a second database joins whose writes cannot run inside
  a Postgres transaction.

### A where's two forms

A repository's `where` is Drizzle's relational filter object with its key required (`Keyed`); a
service's `where` is model values alone, which `Where.encode` (`kernel/data/data-where.ts`) turns
into that object, so no service writes a Drizzle operator. Rules:
[drizzle-where-is-its-filter](../../.claude/rules/data/repositories.md#drizzle-where-is-its-filter).

- **Why:** the least code of ours: Drizzle types and renders the filter, and a service's caller
  speaks the model's values.
- **Sources:** [database.md › Repositories](database.md#repositories);
  `drizzle-where-is-its-filter`.
- **Rejected:** an encoder of our own that builds every where's SQL itself, in place of
  Drizzle's filter object (PR #58, closed).
- **Cost:** `DbFilter.encode` holds one type assertion over `relationsFilterToSQL`, a function of
  Drizzle's rc line; a record handed whole from a variable compiles and makes every field a
  condition.
- **Guarded by:** `Keyed` and `exactOptionalPropertyTypes` at typecheck; the repositories' e2e.
- **If reversed:** each service writes Drizzle's operators, or an encoder of ours builds every
  where's SQL in place of Drizzle's filter object.
- **Revisit when:** Drizzle's filter object changes shape, or a service needs a condition model
  values cannot say (a pattern).

### State from the newest Run

A chat has no state column: `ChatState.build` derives the chat's state from its newest Run,
which every read of a chat nests, and the wire carries it as the chat's `state`; a Run keeps its
stored `status`. Any other value another table implies is a column the
transactions that change it move (`implied-value-is-stored`).

- **Why:** the Run's status holds the state already; a column would be its second copy, written by
  each
  of the Run's moves (its creation, a retry, `generating`, `done`, `failed`) in that
  move's transaction, and one forgotten write lets the two drift. The derived one costs no query,
  since the read nests the Run: the rules (`ChatPolicy.ensureNoActiveRun`) take that Run alone, not
  the chat, the api's mapper sets the chat's `state` on the wire from it, and a client derives it
  the same way from the Run it reads.
- **Sources:** the owner's choice, in the Knowledge of the reply-run lab; the word:
  [glossary.md › State](glossary.md#architecture-language).
- **Rejected:** a `chats.status` column moved by every Run move: a write in each and a drift to
  keep a value that one row already gives.
- **Cost:** a query over chats by state joins each chat's newest Run, and a read that needs the
  state has to nest that Run.
- **Guarded by:** review, by `invariant-held-by-the-database`; nothing mechanical.
- **If reversed:** a migration adds the column, each Run move writes it in its transaction, and
  `ChatState.build` moves from the reads to the writes.
- **Revisit when:** a read lists or filters chats by state, or reads a chat's state without its
  Run.

### Clients from the context

The data layer takes its clients from the context: `DatabaseClient` needs `PgClient` and
`FileRepository` needs `S3Bucket`. An app's class in `apps/` (`ApiApp`, `WorkersApp`) holds its
`layer`, the same on every host, which leaves open what only the host knows. A process closes it
over the settings the stack writes (`layerProcess`, read through `AppEnv`); a Lambda's init
(`<App>AppLambda` in `runtime/apps/<app>.app.ts`) closes it over Alchemy's bindings, which declare
the resource, grant the Lambda its IAM and read the address where it runs, each a static of the
client's class ([One class per client, every host's
layer](#one-class-per-client-every-hosts-layer)). How the layers are wired:
[layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service),
[architecture.md › Add a database, bucket or queue
client](architecture.md#add-a-database-bucket-or-queue-client).

- **Why:** the resource and its use are declared in one place, the binding, which grants the
  Lambda exactly what it reads; no variable's name is written twice, and the database's password
  leaves the Lambdas' environment. `make app-start MODE=stack` runs the same Lambdas a deploy runs.
- **Sources:** the owner (2026-12-08): option A, one stack; the plan of
  `refactor/alchemy-native-apps`; the pool per invocation by Alchemy's doctrine (2026-12-06).
- **Rejected:** the stack binding each Lambda's environment
  (``bind`AppEnv`({ env, policyStatements })``) and an init built under `runtimeOnly`: a
  variable's name written twice and a hand-written IAM statement per send.
- **Cost:** every request reads the master user's secret from Secrets Manager before its pool
  opens ([research/alchemy-native-apps.md](../research/alchemy-native-apps.md)); no test builds
  `<App>AppLambda`, which `make app-start MODE=stack` alone runs; `layerProcess` and
  `WorkersApp.pollProcess` sit on the class every Lambda imports, so a Lambda's init can name them.
- **Guarded by:** the layers' requirements in `tsc -b`; `effect/layers.md` and review; `make
  app-start`'s chat flow in each mode, `MODE=stack` included, by hand.
- **If reversed:** the stack binds each Lambda's environment again and the init is built only
  where the Lambda runs.
- **Revisit when:** Alchemy binds a process as it binds a Lambda.

### One class per client, every host's layer

A client's class holds the layer of each host that provides it: `DatabaseClient`
(`kernel/data/database.client.ts`) `layerClientFromUrl` for a process and `layerClientFromAurora`
for a Lambda; an app's list of queues, `Queues` (`packages/aws/queue`), `layerSendFromUrls` and
`layerSendFromBinding`, and its handlers' `poll` and `consume`, the event source's implementation
left to the host (`Lambda.QueueEventSource`). The resources stay declared in `runtime/` (`Database`,
`SQSQueue`) and reach the client as arguments, so a process's entry and a Lambda's read as mirrors
over the same classes.

Imports point down, and a resource reaches a lower ring only as an argument. Below `runtime/`,
Alchemy is imported only as a binding's files (its contract, its `*Http` layer, an event source's
contract, `@alchemy.run/sql/Postgres`) and a resource's type, by a file's subpath
(`@alchemy.run/aws/RDS/Connect`, `@alchemy.run/aws/SQS/SendMessage`), inside a static of a
client's class in `kernel/` or `packages/`, or a method of a queue list's class (`Queues`,
`QueueHandlers`), a resource as its argument: never a barrel, a resource's constructor, a provider,
`Stage`, a host (`Lambda/*`, `alchemy/Http`) or a name `runtime/` declares, and never in `apps/`
or `application/`. In `runtime/`, the stack's static graph imports no process's app, only the
app's queues with their handlers (`@app-template/queues`), and only a Lambda's entry imports an
app's entry
([architecture.md › Dependency rules](architecture.md#dependency-rules)).

- **Why:** one concept, one class: a reader finds every way the app gets a database's client or
  sends to a queue in one file, and a host's layer changes beside the others; one search for
  `ApiApp` finds the app's layer, its process's and its Lambda's.
- **Sources:** the owner (2026-12-08), reversing "Alchemy is imported in `runtime/` alone", and
  the apps' classes with one direction of imports, the first option of a design study of static
  layers on the api and the worker.
- **Rejected:** two classes with mirrored names, the tag in `packages/`/`kernel/` and its binding
  layer in `runtime/common/`, the binding passed as an argument: one concept in two files. A
  `layerLambda` static on the app's class: Alchemy in each app's manifest, as an app cannot
  resolve Alchemy's tags. Bun's server inside `layerProcess`: a class's statics are bundled whole,
  so the server would join every Lambda's bundle. The layers on the resource classes
  (`<Name>Queue.layerSender`): more files that `alchemy dev` re-plans on, and two queues would
  give two layers of one tag. Both hosts' layers in `runtime/`: a process would load the Lambda's
  entry.
- **Cost:** importing `@app-template/kernel/data` or `@app-template/packages/aws/queue` loads
  Alchemy's modules, in both processes and in the unit tests that import them; the figures:
  [research › One home per setting, fetch everywhere, labelled
  workarounds](../research/alchemy-native-apps.md#one-home-per-setting-fetch-everywhere-labelled-workarounds).
- **Guarded by:** review; the manifests (`kernel` and `packages` declare `@alchemy.run/aws`,
  `kernel` `@alchemy.run/sql`; an app declares neither, so TS2307 refuses its import); the check
  `git grep -n "from '@alchemy.run\|from 'alchemy" -- '*.ts' ':!repos' ':!runtime'`, whose lines
  name a binding's or a resource's file alone. No Biome guard: no barrel or constructor has slipped
  in.
- **If reversed:** the binding layers move back to `runtime/common/` as functions over the tags,
  and the two workspaces drop Alchemy.
- **Revisit when:** a process's reload or the unit tests' time grows noticeably, or a file
  subpath moves in an Alchemy release.

### A tree's stage runs the apps by mode

One stack, `runtime/app.stack.ts`, declares the resources once, then the apps by the stage's
shape (`appsByShape`). A deploy's stage (`prod`, `pr-<n>`, by `AlchemyStage.buildKind`) runs the
Lambdas on AWS. A tree's runs `APP_MODE`: `dev`, the default, the api and the worker as
processes; `local`, the resources alone, the apps started by hand; `stack`, the Lambdas in floci.
Modes and commands: [tooling.md › Run and debug](tooling.md#run-and-debug).

- **Why:** a save shows as a process in 0.40 s at the median, against 3.95 s on a Lambda; a
  debugger attaches to a process; and `stack` keeps a local run of what a deploy runs. One stack
  keeps one state, so a switch of mode replaces the apps' rows alone and the resources keep their
  data
  ([research › Verification of the run
  modes](../research/alchemy-native-apps.md#verification-of-the-run-modes-one-tree-and-two)).
- **Sources:** the owner (2026-12-08): the four modes, the file, the commands, the inspector on
  by default; the design and its probes in
  [research/alchemy-native-apps.md](../research/alchemy-native-apps.md).
- **Rejected:** the Lambdas as the one dev shape (the costs above); three stack files of one name
  over shared resources: three entries the scripts must know, and one that drifts to another name
  doubles the resources; two stacks joined by a handle: the Lambdas' bindings need the resources'
  objects, so a deploy would declare them twice.
- **Cost:** the mode is an environment variable outside the type system, and a `MODE` exported
  in the shell reaches `make app-start`; two entries per app (the Lambda's and the process's)
  list the leaves each provides; nothing runs the Lambda files by habit but `MODE=stack`; every
  `dev` start waits 5 s for the worker's `Command.Dev`, which names no port; an inspector's port
  another process holds leaves the app running and the debugger unreachable.
- **Guarded by:** typecheck of both entries; the scripts' tests of `start-app`'s `APP_MODE`; the
  test of `AppEnvResource.buildPorts`; `make app-start` in each mode, by hand.
- **If reversed:** the stack runs one shape again, and the process entries go.
- **Revisit when:** `alchemy dev` watches only what a shape declares, or reloads a Lambda as fast
  as a process.

### The processes' settings in an env file

In `dev` and `local` the stack writes what a process reaches to `.alchemy/app.env` (mode 0600) as
a resource of its own, `AppEnvResource.File` (`runtime/common/app-env.ts`), and each process reads
it by `bun --env-file`; each key is a member of `AppEnvKey` (`kernel/config/app-env.ts`), checked
by tsc on both sides. How: [tooling.md › Environment](tooling.md#environment).

- **Why:** a process runs outside Alchemy's plan, so no binding reaches it, and a start by hand
  (`make api-dev`) needs the values without the stack running; a file Bun reads needs no code in
  the app, its `Config` reads the environment, and the AWS SDK its own keys.
- **Sources:** the owner (2026-12-08): the file; the owner (2026-12-09): key types and `Config`
  statics, and one log line at a process's start; the runs in
  [research/alchemy-native-apps.md](../research/alchemy-native-apps.md); Alchemy at the pinned
  version, which exports no outputs to a file (no such flag in its CLI).
- **Rejected:** Alchemy's state file (`.alchemy/state/…/__stack_output__.json`), a private format
  that wraps a `Redacted` value as `{"__redacted__": …}`
  (`repos/alchemy/packages/alchemy/src/State/StateEncoding.ts`); `alchemy state read --reveal`, a
  wrapper that waits for a run that never exits; SSM Parameter Store, a client and a dependency in
  each app, which still needs floci's address, region and stage before it can ask (a design note,
  no run).
- **Cost:** the file holds the database's password in clear, mode 0600, as the stage's state beside
  it does; a file older than the stage fails as a connection error; Bun passes over a missing
  `--env-file` without a word, so a missing setting's `ConfigError` names the key alone, and the
  log line before it says whether the file was read; the web's Vite config reads its two keys by
  name, as the web declares no kernel, and fails with its own hint; the shell wins over the file
  under `make api-dev`, the record over the shell under `make app-start`; the scripts still remove
  the file on a reset and before a `stack` start, for one the earlier `Command.Exec` wrote.
- **Guarded by:** typecheck of the record (`satisfies Record<AppEnvKey, …>`) and of each key an
  app or a script reads or writes (`satisfies AppEnvKey`, `AlchemyStageKey`); the writer's unit
  test (the values Bun reads back, mode 0600, the file gone after a destroy); `logSource`'s unit
  test, both ways; the scripts' tests of the removals.
- **If reversed:** the processes read their settings another way, and `AppEnv` goes.
- **Revisit when:** Alchemy writes a stack's outputs to a file, or binds a process as it binds a
  Lambda.

### The database's password from Alchemy.Random

The database's master password is an `Alchemy.Random` the stage's state keeps, put with the user
in a `SecretsManager.Secret` the cluster takes whole (`AuroraDatabase` in
`runtime/templates/aurora-database.template.ts`). A Lambda reads it
where it runs, through Alchemy's `RDS.Connect` bound to the cluster and that secret
(`DatabaseClient.layerClientFromAurora`); the e2e stack still returns the master user's `url`.

- **Why:** one way on floci and AWS, the same secret and the same binding, with no mode of the
  stage deciding it.
- **Sources:** the owner (2026-12-05, `refactor/app-config-env`; 2026-12-08, option A).
- **Rejected:** the secret RDS manages: floci's stand-in for it differs from AWS's. The master URL
  bound into each Lambda's environment, the previous form: the password then sat in every
  Lambda's environment.
- **Cost:** the password lives in the stage's state (as plain text, as Alchemy writes a
  `Redacted` value) and is read from Secrets Manager on each invocation; it is rotated by us, a
  new `Alchemy.Random` and a deploy, not by RDS.
- **Guarded by:** `AuroraMasterUser.buildSecretString`'s test; the e2e's setup, which connects
  with the `url` the e2e stack returns; `make app-start MODE=stack`'s first statement, by hand.
- **If reversed:** the stack binds the master URL into each Lambda again.
- **Revisit when:** a stage on AWS needs the password rotated on a schedule.

### Files in the data layer

Files are `FileEntity` and `FileRepository` in the data layer, over the `S3Bucket` in the
context. A file is one entity read from its object's metadata, with its signed URL as a field;
only `download` reads the bytes, returning `DownloadedFileEntity`, the entity with them. The data
layer declares the key; the bucket is the caller's, its name an argument of `S3Bucket.layer`.
No app wires the files and the stack declares no bucket: a bucket waits for the design that
stores files, which declares and names it (with its rule aborting incomplete uploads); kept is
the generic core, so a redesign rebuilds no S3 streaming or signing. A declared bucket gets
Alchemy's physical name per stage through a binding; the e2e uses a bucket of its own
(`layerS3BucketTest`).

- **Why:** a caller reads and writes through one kind of repository, whether the database or the
  bucket holds the data; the objects stay in their bucket under their keys.
- **Sources:** the ticket's design; `docs/knowledge/aws.md`.
- **Rejected:** a bucket port in `chat` with an S3 adapter: a module's adapter over data every
  module may need. The bucket's name and lifecycle in the data layer: the name depends on the
  stage, a configuration the data does not read. A verb per signed URL: a caller then asks for
  presence through a URL, one call per file. Removing the file core with the attachments: a
  redesign would rebuild the S3 streaming and signing that work. Keeping the bucket, or renaming
  it `files`: a deployed resource named and configured for a feature not yet designed.
- **Cost:** one interface over a bucket that joins no transaction: the bytes are stored before the
  row that binds them and deleted once the rows are gone. Every read signs a URL, which sends no
  request.
- **Guarded by:** the repository's doc comment and `flow-commits-whole-or-writes-nothing` (the
  order); the
  file repository's e2e; the `runtime` row of
  [architecture.md › Dependency rules](architecture.md#dependency-rules).
- **If reversed:** the port goes back into `chat`'s `domain/` with its adapter in
  `adapters/`, and a second module needing files imports chat.
- **Revisit when:** the redesign of attachments, or `assistant-files`, needs files outside a chat.

### Events as queue messages

A queue message is an event, and no table holds it: it states a fact its sender's commit made true,
as an event message does in messaging, and the work it starts keeps its own record, the Run, which
the worker reads to handle it once, to settle a Run whose worker died and to write a failure; each
listener's work keeps its own record (the chat's title). What would be a command is named as its
fact: `OrderPlaced`, not `ShipOrder`. One message, one queue: each message is a `Schema.TaggedClass`
of ids, in its module's
`queues/<module>.events.ts`, and its queue a class (`<Message>Queue`, `MessageQueue.Class`) that
names it and how it delivers, in its module's `queues/<module>.queues.ts`; the queue's class is
the service of its send, whose `send` takes only
its message, encodes it by its schema and logs a send SQS refuses; the
`Messager` that writes its record sends it after its commit, so every delivery finds its
record. An event is named `<Object><PastVerb>`, never after a listener, a method, its queue or one
step of the work; its class's tag, its queue and its handler take its name, and each listener its
one handler in the worker runs is named for its own work. Its sender settles a refused send where
the fact's work must not be lost (the reply's sender fails the Run) and ignores it otherwise, as
`send` logs it. Who does the work of each chat event: [The chat's work in its
services](#the-chats-work-in-its-services). The
handlers live with the queues, `apps/queues/<module>/`, and reach the module through its entry;
`AppQueues` (`apps/queues/queues.ts`), one chain, lists every module's queues, each through the
module's light `/queues` entry, gives each queue its one handler and the services the handlers
read; the stack creates the queues, their URLs and the workers' Lambdas from its list
(`AppQueues.queues`), and the workers run each pair by a poll or on a Lambda's event source
([Queues as classes, after Context.Service and
Rpc](#queues-as-classes-after-contextservice-and-rpc)). A consumer runs its message's
handler, which fails with nothing (`MessageQueue.buildConsume` takes a handler whose error is
`never`): one that dies is logged once (`queue message failed`, under the `queue`), and its record
is reported in `batchItemFailures`, as is a body that does not decode; every other record is
acknowledged; what a redelivery then runs: [aws.md › Queues](aws.md#queues).

- **Why:** every duty a message's row would hold already sits on the work's record; a row beside it
  is a
  second status for one piece of work. The send after the commit needs no relay and no sweep, and
  a missing record means a deleted chat. A refused send is the one cause of a stuck reply a
  handler can catch, so its Run fails at once and the user sees the failure with its retry. A
  send is the method of its queue's service, not a function with the queue in its requirements,
  so a caller takes the queue in its `make` and no method carries a service in its `R`. One
  message, one queue, its name on the message's class, keeps the class the one holder of
  everything about it: a search for the class finds its senders, its handler and its queue; every
  queue, its dead-letter queue, its Lambda, the api's binding and `QUEUE_URLS` are derived from
  `AppQueues`, so a new message touches its module alone (its class, its queue, its handler), tsc
  asking for the handler. Each queue takes its own visibility and `maxReceiveCount` and its own
  throughput, and a module's messages share no dead-letter queue. The handlers sit with the
  queues in `apps/queues`, above the module's services, as a use case does, and not in a module's
  `queues/`, which imports no service. An event's name is its sender's fact, so a listener added
  later renames nothing, and the sender names no work of a listener's. A handler's defect is a
  bug, which recurs on each delivery, or a passing database error, as every repository dies on
  one (`DbQuery.orDie`); its record returns to the queue, so a passing error is retried after the
  visibility timeout and a bug's record is kept in the dead-letter queue after three deliveries,
  instead of lost. One handler per queue, given by its class, puts the handler among the queue
  class's references, so a search for the class finds its handler too, and the poll's type
  refuses a queue left with no handler.
- **Sources:** the reply-run lab (L2), its review of what each reader of `jobs` used it for; the
  design audit's research on naming a queue's message (EIP's Command, Document and Event Messages,
  NServiceBus, MassTransit, the job frameworks); the owner's call that an acknowledged failed
  record is a loss of stored data, so it returns in `batchItemFailures`, as Alchemy's SQS guide
  shows (2026-12-03); the owner's choice of events alone, no command beside them (2026-12-12).
- **Rejected:** jobs (command messages) beside events: in this app every queue has one handler, so
  a command and an event with one handler work the same; the sender settles a refused send either
  way (the reply fails its Run); the owner chose events alone. A table of queue messages in the
  data layer, a row per message beside its work's record (an outbox): a second status for one
  piece of work, written in the same transaction. The send last inside the transaction: SQS may
  deliver it before the commit shows the record, and the worker skips it as a deleted chat's,
  leaving the reply queued. A stuck Run that a retry may take after an age: a rule by time, and a
  Run that reads queued while it is lost. A sweep resending unsent work: a schedule and a route of
  its own, and a reply up to a minute late. Retries with a delay per attempt: a failed reply the
  user waits on through every attempt, and code that counts them. The message's text in the
  event: no listener reads it; it would put the user's text in the queue and in the log of a body
  that fails to decode, and tie the ask's length limit to SQS's message size. A record whose
  handler died acknowledged, a retry left to the handler: a bug's or a database error's record
  lost with no trace but the log. One queue per module, its events told apart by `_tag` in a
  union: one visibility, throughput and dead-letter queue for every event of a module, and another
  module's events need their own queue, Lambda and root rows by hand. `QUEUE_URLS` as JSON: Bun's
  `--env-file` keeps the `\"` the env file's writer escapes, so it reads back broken; it is
  `<name>=<url>` pairs joined by commas (`Config.Record`). Handlers keyed by the event's tag as a
  string, several per event by id: a key no reference search reaches.
- **Cost:** a process that dies between the commit and the send leaves the Run queued and its chat
  busy ([roadmap.md › Later](roadmap.md#later)). `UserMessageCreated` and `MessageRetried` are
  events whose sender depends on their being heard: it fails the Run on a refused send, and with no
  listener the Run stays queued; a listener added to either hears every user message or retry,
  beside the reply. A refused send responds with `202`, so a client reads the failure from the Run's
  status, not the response's. A send inside its transaction would send before the commit, which no
  check refuses: the rule in `flow-commits-whole-or-writes-nothing` and review hold it. A
  queue's name changes only as a new queue, as SQS renames none: each stack's next deploy replaces
  it, and what the old one held is lost. The class's tag rides on the wire, so renaming an event
  strands the messages in flight under the old tag: they no longer decode and are dead-lettered
  after three deliveries. Each message costs a queue, a dead-letter queue, a Lambda with its event
  source mapping, its IAM statements and its own cold starts. Every worker Lambda's bundle holds
  every handler, as they share one file, and whatever imports the queues loads their handlers and
  the services they read: the stack's static graph, and the api, which sends. The handlers'
  routing has no unit test, as the chain's services cannot be doubled without the database's
  client and `SqlClient`, whose members `Layer.mock` asks for; the e2e journey runs each queue's
  handler. A handler's failure runs it again on the next delivery, so it is safe to run twice,
  and a bug's record waits in the dead-letter queue, which nothing reads. Every repository dies on
  a database error, so while the database is unavailable through three deliveries a reply's
  handler can neither run nor write the Run's failure: its record is dead-lettered and the Run
  stays active, its chat refusing every ask, until the Run is repaired by hand.
- **Guarded by:** `tsc` (a send of another queue's message, a send with a queue's service
  missing, a queue unhandled or handled twice); the unit tests of `MessageQueue`, `Queues` and
  `QueuePoll.poll`; the unit tests of
  `ChatMessager` and of the create flow; the stand's e2e journey over real queues; the messager's
  Biome override, which admits its module's `queues/` and none of its `adapters/`, and
  nothing of `@app-template/packages/aws/queue`; `biome-imports.grit`, which refuses another app in
  the api but the contracts and any subpath of the workers in `runtime`;
  `TS2307` for a module's file in `apps/queues`, which `application/package.json` does not export;
  the `queues/` and `use-cases` rows of [architecture.md › Dependency
  rules](architecture.md#dependency-rules).
- **If reversed:** commands come back beside events, each with the question which of the two a
  new message is; a table of queue messages and its repository in the data layer, and a sender
  over both.
- **Revisit when:** the logs show replies stuck by a process that died before its send, or by a
  database error under a reply's handling; the open way out of the second is a retry of the
  failure's write inside the process.

### Queues as classes, after Context.Service and Rpc

A queue is a class that carries its one message's schema and its delivery,
`class <Message>Queue extends MessageQueue.Class<<Message>Queue>()(name, { message,
visibilityTimeout, maxReceiveCount }) {}`, as Effect declares a service (`Context.Service`) and a
schema (`Schema.Class`); `PersistedQueue.make({ name, schema })`
(`repos/effect/packages/effect/src/persistence/PersistedQueue.ts:204`) is the nearest queue. The
class is the `Context.Service` of its send: a module's service yields it in its `make` and calls
`send`. The app lists its queues once, `AppQueues = Queues.make(<Queue>, …)` in
`apps/queues/queues.ts`, and every other piece is derived from that list, as a chain
read top to bottom:

```ts
// apps/queues: the queues, who handles each, over which services
AppQueues = Queues.make(<Queue>, …)
  .handle(<Queue>, (message) => <Handler>.handle(message))
  .handle(…)
  .provide(<the services the handlers read, each by its layer>)
// apps/workers and runtime: a long poll or a Lambda per queue
AppQueues.map((handled) => WorkersApp.pollProcess(handled))
AppQueues.map((handled) => LambdaWorker(handled, { main, leaves, env }))
// runtime/templates: LambdaWorker runs handled.consume((queue) => SQSQueue(queue), leaves)
// runtime: where each queue is, and the api's sends
AppQueues.queues.map((queue) => SQSQueue(queue))                  // the stack's queues, in every shape
AppQueues.queues.layerSendFromBinding((queue) => SQSQueue(queue))  // a Lambda; layerSendFromUrls a process
```

The handlers are a list of pairs, each a queue with its handler (`HandledQueue`), in the list's
order, so nothing looks a handler up by a queue's name: `poll` runs each pair at its queue's URL,
`map` gives each pair, typed by its own class, for the stack to declare its Lambda, and `fromConfig`
decodes a worker Lambda's queue name by `Config.Literals` over the pairs' names and gives its pair.
`provide` builds the services once for every pair, as `RpcGroup.toHandlers` captures the build's
context (`repos/effect/packages/effect/src/rpc/RpcGroup.ts:312`), and a pair's `consume` builds them
once on a Lambda's init. The precedents' mechanisms: what it brands, each send's service by its
queue's class; what it refuses at compile time, each under a readable key, a queue not in the list
(`notInTheList`), handled twice (`handledTwice`), a poll or a Lambda with a queue unhandled
(`noHandlerFor`), two queues of one name in the list, a record of URLs missing a queue,
a send with no host's service, a message of another queue and a handler that fails or takes another
message; what it captures, the services at build, each run's own scope, log annotations and span per
batch; what a missing piece says, its key, or the requirement left open as Effect's; what it
provides itself, each queue's run of its handler on a batch, never the services its handlers read
nor the leaves they reach, which each host provides. SQS's failures in a poll are defects, so a
poll's error is its services' alone. The URLs a process reads from `QUEUE_URLS` are decoded once at
its entry by the list's names (`AppQueues.queues.decodeUrls`), and a worker Lambda's pair from
`WORKER_QUEUE` by them (`AppQueues.fromConfig`), so no code reads a queue by a string. The
SQS queue with its dead-letter queue is declared by one template, `SQSQueue(queue)` in
`runtime/templates/`, which every site calls, as Alchemy keeps a logical id's first props and passes
over a later one's without a word (`repos/alchemy/packages/alchemy/src/Resource.ts:515`).

- **Why:** the owner's request (2026-12-12) for an API in Effect's way, minimal and composable,
  with no read by key, and one place to see how the queues are composed and provided to the
  processes, the Lambdas and the stack. A send's service per queue makes the api's host prove at
  compile time that it binds every queue its services send to; the list makes the worker prove it
  handles each queue once, and the stack create each queue in every shape.
- **Sources:** the owner's request for an Effect-style API with no read by key and one place to
  see the composition (2026-12-12).
- **Rejected:** queue groups after `HttpApiGroup` (`MessageQueue.group`, `contract`, `handlers`,
  `of`), whose dispatch looked a consumer up by queue name; a message class that carries its queue;
  a single sender keyed by queue name, whose binding was a lookup. The queue's Alchemy resource on
  its class: a stack declaration inside `packages/`, against [One class per client, every host's
  layer](#one-class-per-client-every-hosts-layer). A list of listeners per module merged by hand:
  a listener given twice is not refused and the last one wins. Each handler as its queue's
  listener Layer, keyed by the queue's name and read back from the context by that name in a poll
  and a Lambda, the form of `RpcServer`: the owner chose a list of pairs, which needs no key and no
  context entry per queue. An `Effect.provide` of the Lambda's
  leaves around `consume`: it builds them in a scope closed as the init's effect ends
  (`Effect.provide` is `scopedWith`, `repos/effect/packages/effect/src/internal/layer.ts:15`),
  where `consume` builds its Layer on the init's scope, which lives as long as the Lambda.
- **Cost:** two names per message, its class and its queue's class, and the queue's class named
  again in `AppQueues`, in its list and its `.handle(…)`. `Queues` and `QueueHandlers` hold casts,
  each a `WORKAROUND(no issue)` naming what tsc cannot see while a type is open: the shared-name
  check, a pair added as the list's, a pair given back as its own queue's, a handler typed again
  over the services `provide` adds, and a complete set of handlers. A worker Lambda's pair is found
  by `Arr.findFirst` over the pairs, its miss a `ConfigError` that the decoded name cannot reach.
  The host's layer of the sends types its context once through `Context.makeUnsafe`, as
  `RpcGroup.toHandlers` does. Every worker Lambda builds every handler's services, though it runs
  one queue.
- **Guarded by:** `tsc`, by the types of `Queues` and `MessageQueue`, no test pinning their
  refusals; the stand's e2e
  journey; `make app-start MODE=stack`, by hand, for the Lambdas.
- **If reversed:** a list per module again, a listener Layer per queue keyed by its name, merged
  by hand, and the queue's resource on its class.
- **Revisit when:** a queue carries two kinds of message, a worker Lambda's cold start grows with
  the handlers it builds and does not run, or Effect ships an SQS queue of its own.

### The chat's work in its services

A chat's queue messages are split at the queue: `ChatMessager`, in the api, stores a request and
sends its events after the commit ([Events as queue messages](#events-as-queue-messages)), a new
chat's `ChatInitialized` among them, and the worker does each one's work in a service of its own.
Each is the last grouping of the module's logic before the worker's handler of the event: its class
is named for its role ([Services named by role](#services-named-by-role)) and its main method for
its verb, any other method named for its own act in the model's words. An event's handler is named
for the event, `<Event>Handler.handle`, or, when several events ask the same work, for that work,
one handler entered once per event (`ReplyToMessageHandler.handle`, of both reply events, over
`ChatReplier.reply`; `ChatInitializedHandler.handle` over `ChatTitleGenerator.title`): a handler per
event that only forwarded to the shared work was a file each and named nothing the work's name did
not; the worker's `<Model><Role>.<verb>` does that work.

```text
api:    ChatMessager.ask ──────────▶ UserMessageCreated ─▶ ReplyToMessageHandler.handle ──▶
          ChatReplier.reply
          └─ new chat ─────────────▶ ChatInitialized ────▶ ChatInitializedHandler.handle ─▶
          ChatTitleGenerator.title
        ChatMessager.retry ───────────▶ MessageRetried ─────▶ (the same)
```

The worker's service holds the work's rule: `ChatReplier.reply` moves the message's active Run to
`generating` if unstarted, in one uninterruptible step, then runs the model's calls (the chat's
context, the assistant's reply and the summary of a context over its limit) with no transaction
open, and then one short transaction writing the cut, the assistant's message and the Run's
`done`; one tail fails the Run the start wrote on whatever ends the answer. The service reports
each refusal as a typed error and logs nothing; each queue handler ends its work in one tail,
skipping or ending on each typed error and logging each end once with its cause, an interrupt
included; a defect is the queue's `MessageQueue` consumer's to log. Each service takes what its
process provides in its `make` ([Composition: wrap or compose](#composition-wrap-or-compose)).

- **Why:** each piece of work runs in one service: the rule a reply keeps (an unstarted Run only),
  the
  moves it makes and the handler that fails the Run on what ends the answer, the rule's refusal
  included, so a dead worker's Run is failed inside the service that holds the rule. The service
  reports each refusal as a typed error, so the work's end, a policy of the handling (skip, end,
  die),
  and every log of it sit in its handler's one tail, and the service logs nothing: the work's end is
  the transport's policy, as an HTTP status is the api's. A Run the start finds settled or gone has
  nothing to fail; one settled under the answer makes the tail's write die ([A Run's guarded
  moves](#a-runs-guarded-moves)). The split follows the processes: what the api provides (the
  queue's sender) is the messager's alone, what the worker provides (the assistant) the worker's
  services', so each process builds only its side, and each service's guard admits only its own
  folder: the messager's `queues/`, the worker services' the assistant in `adapters/`. Each
  worker service is functional, one purpose: the reply's and the title's
  services' callers and reasons to change (the Run's life, the
  title's policy) are disjoint. `ChatMessager`'s two methods share the reply's send and its
  settlement and the Run's create, so one unit holds them.
- **Sources:** the owner's call in the design audit, the reply in its work's service; the owner's
  split at the queue (2026-11-21); the owner's call that the reply's model calls run outside any
  transaction and its writes in one short one ("Fix transaction. so it will not block database",
  2026-12-04); the owner's call that a service takes what its process
  provides in its `make`, so its methods require nothing.
- **Rejected:** the reply in its event's handler, the service only sending: the Run's rule and moves
  composed in a flow, and its work's statuses in two units. A use case per event between the
  handler and the service, holding only the work's end: a unit that adds only logs, where the
  use-case layer is kept for a flow over several services. One service sending the events and
  doing their work: each process would provide the other's requirement, and one guard would admit
  both the queue file and the `.llm` file. One worker service for both kinds of work,
  `{ replyMessage, replyTitle }`: temporal cohesion, two units under one name, and a Reply that
  titles, which the glossary's Reply excludes. Each method requiring its assistant or the sender,
  so the module's test layer built without one and a case provided its own per call: a method's
  type carried its process's dependency, against Effect's guidance that a service's operations
  require nothing. One transaction across the model's calls, the reply's and the summary's: each
  reply in flight held a pooled Postgres connection and an open transaction for minutes at worst,
  so concurrent replies could drain `PgPool`'s 10 connections
  (`repos/effect/packages/sql/pg/src/PgPool.ts:235`), and RDS Proxy could not share a connection
  pinned by a transaction.
- **Cost:** three services and three Biome overrides, each of one process. `ChatReplier` comes
  near a use case in reach (a transaction, an assistant, other models' services): its own Biome
  override admits it by its path, and review keeps it to the reply's work;
  each worker service names its assistant's errors through its type, as a service imports no part of
  the kernel. Each service takes what its process provides, its assistant or the queue's sender,
  once, in its `make`, so each method's type says only its result and errors. A service's
  transaction nests in a caller's as a savepoint
  ([One way to open a transaction](#one-way-to-open-a-transaction)), but the events a service sends
  after its own commit, as `ChatMessager` does, go out before the caller's transaction commits
  ([roadmap.md › Later](roadmap.md#later)). The model's calls come before the reply's transaction,
  so a Run another worker settled meanwhile is found only at the `done` write: the reply and the
  summary, already paid for, are thrown away as the transaction takes their writes back. The cut is
  summarised from the chat as it stood before the transaction, which holds as the chat stays busy
  through the reply, so no message of its user arrives.
- **Guarded by:** the unit tests of `ChatReplier` and `ChatTitleGenerator` and of each event's
  end and its logs in its worker handler; the replier's and the title generator's Biome
  overrides, each adding to the services' the chat's assistant's `.llm` file alone; the
  messager's, which adds the queue file alone.
- **If reversed:** the Run's rule and moves go back into the event's handler, which then fails the
  Run outside the service that holds the rule, and the title's reads and write go back into
  theirs.
- **Revisit when:** an event of the chat is handled in the api, or one the worker sends, so a side
  would
  need the other process's requirement; or the logs show replies thrown away for a Run settled
  meanwhile.

### A Run's work on interrupt and on two deliveries

What a Run's work accepts when it is cut short or handled twice. `ChatReplier.reply` starts the
Run in one uninterruptible step, and its tail fails the Run that step wrote on any failure, an
interrupt included: a worker interrupted while the reply reads its Run starts it, then fails it, and
one interrupted while the assistant answers leaves the Run `failed`, not started.
`ChatMessager.retry` runs whole, uninterruptible, and `ChatMessager.ask` too, for any
caller, so a client that aborts still leaves the Run stored with its events sent, or failed by a
refused send. Two deliveries at the same instant both read the Run queued; the loser's guarded
`generating` write dies before its tail exists, so it fails nothing and the winner's reply stands. A
Run settled or deleted under the reply makes the tail's write die, and the Run stays as the other
writer left it. The reply's events name the user's message, not a Run, so a delivery starts
whichever Run of it is active then: a failed Run's event delivered again after the user's retry
starts the retry's Run, whose own event then finds it started and fails it with `RunStartedError`,
and the user retries once more. The tail fails only the Run its start wrote, so a reply that dies
after its Run was failed and retried fails no later Run; the api fails a refused send's Run by that
Run too, so a refusal that arrives after SQS took the event anyway and a worker settled the Run dies
on the write's guard and fails no later Run ([A Run's guarded moves](#a-runs-guarded-moves)).

- **Why:** the start runs whole and the handler sits on all that follows it, so no failure or
  interrupt of the reply leaves the Run started for the next delivery, and the reply reads as if
  nothing failed. A race of two deliveries is decided by the guard in the write, with no lock in
  the process ([Guards in the write, no lock](#guards-in-the-write-no-lock)).
- **Sources:** the owner's calls in the design audit (2026-11-21).
- **Rejected:** the handler after a plain first move in an interruptible flow: an interrupt
  between its write and the handler left the Run started until the next delivery, up to the
  queue's visibility timeout later; the reply now holds every interrupt until its answer, so none
  lands there. The handler on the whole function, failing the message's active Run read again by the
  message: a reply that died after its Run was failed and retried failed the retry's Run, and the
  loser of two deliveries at once failed the winner's Run, so the reply was lost. The event carrying
  the Run's id: a second delivery found its own Run settled and was skipped, but the reply to a
  message then takes a Run's id, and the method's name and its parameter disagree.
- **Cost:** a process that dies between the Run's commit and its send:
  [Events as queue messages](#events-as-queue-messages). An aborted request still runs on to its
  sends, bounded by the SQS client's timeouts. A failed Run's event
  delivered again after a retry fails the retry's Run, and the user retries again. A model's error
  on a Run whose chat was deleted meanwhile ends the handling as a defect, not as a warning. An
  interrupt waits for the start's read and write to end. A new chat whose ask dies after its commit
  (a refused send's Run that a worker settled meanwhile, as SQS took the event after all, or a
  database error on the failure's write) never sends `ChatInitialized`, which `ChatMessager.ask`
  sends last, and stays untitled, as every later ask reads a Run
  ([roadmap.md › Later](roadmap.md#later)).
- **Guarded by:** the unit tests of `ChatMessager`, one interrupted mid-send, an ask and a retry
  interrupted while their Run is stored, a new
  chat's ask interrupted while its Run is stored, which still sends both its events,
  and of `ChatReplier`, one while the assistant answers, one while the reply reads its Run, one
  losing the `generating` write to a rival, one of a failed Run's event delivered again after its
  retry, one that dies after its Run was failed elsewhere and retried, and `ChatMessager`'s of
  a refused send whose Run a worker settled, which fails no later Run; the reply's handler's test of
  an interrupt's end and its log.
- **If reversed:** the handler on the whole function again, failing the message's active Run as
  it stands: a reply that dies late fails a retry's Run, and two deliveries at once lose the reply.
- **Revisit when:** the logs show retries failed as started, or Runs left queued.

## Guards, tests and the workflow

### Guards are configuration

The guards that exist are configuration (`exports`, the isolated linker, `tsc -b`, Biome with its
GritQL plugin), never hand-written test code; a new kind of architecture constraint is a rule line
in `.claude/rules` held by review, not a new Biome or GritQL guard (the owner, 2026-12-15); an
existing guard still extends to a new folder of its kind
([cross-module-flow-is-one-use-case](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case))
and is kept working when files move, until the bun-lint ticket moves the guards into rules. What no
configuration expresses are the review rules `domain-lives-in-modules`, `dependencies-point-one-way`
and, for a handler, `transport-stays-in-the-handler`. Each import rule is held once, by the guard
that can see it: the linker and `tsc -b` see a workspace but no part inside a folder, since
`kernel/`, `packages/` and `application/` are one workspace and one `tsconfig.json` project each;
`.misc/lint/biome.base.json` has one override per layer, and one per role service whose reach
differs (the messager, the replier with the context builder, the title generator, the price
refresher), and the plugin reads the part and the ring from the file's path. Which guard refuses
what: [architecture.md › Dependency rules](architecture.md#dependency-rules) and [Boundary
guards](architecture.md#boundary-guards).

- **Why:** every guard is configuration of a tool the repo has; a fitness test is code to keep,
  and drifts. A list per part repeated what the linker already refused and grew past what a
  reader checks whole; a rule held once, by the one tool that can, stays read.
- **Sources:** the guide's "Add fitness functions in CI … turn violations into failing builds"
  ([styles/modular-monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/));
  in modular-monolith-with-ddd an architecture test checks the wrong assembly (research); Biome's
  GritQL plugins, which read `$filename`.
- **Rejected:** a module-graph test: test code for a rule review can hold. dependency-cruiser: it
  needs a TypeScript parser the repo lacks. A list per part, `@app-template/**` refused but for
  each part below it: an override per part and per test folder, since Biome replaces an earlier
  override's options instead of merging them, most of them repeating TS2307. A `tsconfig.json`
  project per part beside a list: its `references` would repeat the list, one rule in two places.
- **Cost:** what only review refuses, the blocks of `dependencies-point-one-way` and
  `transport-stays-in-the-handler`, passes `make check` when review misses it; `noImportCycles`
  refuses a part importing one above it only where a cycle of value imports forms, and `make
  test-unit` e2e support in a unit test only where the test builds it, since it starts no database.
  A refusal by TS2307 names no decision. `tsc -b` no longer refuses a cycle between the parts of one
  folder (TS6202). Grit gives the plugin only the absolute path, so it names the part by the last
  `application/`, `kernel/` or `packages/` folder on it: a folder of that name inside a part
  misreads its files, and a checkout under one (`~/packages/<repo>/`) misreads every file outside
  the three folders, refusing an app's own `#<app>/…`; the rules of the apps and `runtime` read the
  last ring folder on it the same way.
- **Guarded by:** `make check` runs them all; the Rules reviewer reads the rules that bind
  the diff (`make review-rules`); `.misc/lint/biome.base.json` and its GritQL plugins beside
  it, `biome-imports.grit` for the imports and `biome-effect.grit` for the Effect style a
  type-blind reader can see; the Effect language service's `overrides` in `tsconfig.base.json`,
  for the ambient globals `application/` bans.
- **If reversed:** a test beside the rule, kept in step with every new module; a list per part
  again, or a folder split into a workspace per part
  ([Imports through subpaths](#imports-through-subpaths)), its dependencies in place of the lists.
- **Revisit when:** the bun-lint ticket lands ([roadmap.md › 38](roadmap.md#38-bun-lint)).

### Imports through subpaths

A file imports its own part's files through the workspace's `#…` subpaths, never a relative path,
and another part only through that part's entry, even inside one workspace. A part of the
kernel, of `packages/` or of `application/` is imported by its folder: each of the three folders
is one workspace with one export per part, its `index.ts`, and its test support, a module its
entry (`index.ts`) and its model entry (`@app-template/application/<module>/domain`), and a package
with sub-entries one per sub-entry, a folder with its own `index.ts`
(`@app-template/packages/aws/queue`). The apps keep
their package names. The forms, with examples:
[architecture.md › Imports](architecture.md#imports-workspace-vs-app-template).

- **Why:** an import tells where its code lives, and one entry per part is all a caller must know;
  a subpath inside a workspace names the part and the layer it reaches, so a Biome override can
  refuse it by pattern, while a relative path hides the layer and can reach into another
  workspace's files.
- **Sources:** `name-carries-its-role`; npm names allow one `/` after the scope, so a
  folder's
  path is a subpath of its folder's workspace; `tsc -b`'s TS6059 and TS6307 on a path into an
  unreferenced project; the owner's shape for the packages (issue #80, 2026-11-27): the queue
  and the bucket clients as sub-entries of `packages/aws`.
- **Rejected:** relative paths inside a layer only: one more rule for a reader to apply, and no
  pattern tells a layer's own folder from the next. A workspace per part with `paths` aliases
  in `tsconfig.base.json`: an alias bypasses the linker entirely and needs a setting in every
  tool. A subpath per topic or per layer (`/data/<topic>`, `/chat/services`): a caller must know
  the part's inside. A module has four entries, each a folder's `index.ts`: its services'
  (`<module>`), its model entry (`/domain`), the part a domain may take, so it imports models
  without the module's services, its queues' (`/queues`) and its test support's (`/testing`)
  ([Module contracts](#module-contracts)); a package's sub-entry is another, a client of its
  own whose callers take it without the package's others (the worker's queue loads no S3
  client), while
  the clients over one provider share its package. A package per client (a queue's, a
  bucket's): the provider's clients and its inventory's types in three packages, each
  needing the others' names. A `tsconfig.json` project per module: its
  `references` would repeat the Biome overrides, one rule in two places.
- **Cost:** every workspace declares its `imports`; one manifest declares every part's
  dependencies, so the linker tells the folders apart but not one part from another; a part's
  one entry opens it whole, so a layer that may take only some of it (the tables of `/data`) is
  held by the names it imports, and only a module's model entry by a path; `application/` and
  `packages/` are one `tsconfig.json` project each, as the kernel is, so `tsc -b` no longer
  refuses an import between their parts ([Guards are configuration](#guards-are-configuration)
  says what does). `biome-imports.grit` names a part by the folder after the last `packages/`,
  so a package's sub-entries are one part to it: a file of `aws/queue` reaches `aws/s3`'s files
  by `#aws/s3/…`, which review alone refuses, and an override that admits `packages/*` names
  `packages/aws/*` beside it.
- **Guarded by:** `biome-imports.grit` and the overrides' `importNamePattern`, in the forms
  [architecture.md › Boundary guards](architecture.md#boundary-guards) lists.
- **If reversed:** a folder splits into a workspace per part, each with its manifest, and the
  specifiers lose the folder; without the `#…` subpaths, the per-layer overrides no longer see
  which layer a relative import reaches.
- **Revisit when:** Biome can restrict an import by the folder it resolves to.

### Independent apps

`apps/api`, `apps/workers` and `apps/web` never import each other or `runtime`; what two apps
share lives in a ring below them, and the web reads the API contract's OpenAPI snapshot by path, a
file, never code. The exception is the app's contracts, `apps/rest-api` (the HTTP contract,
[The API contract in rest-api](#the-api-contract-in-rest-api)) and `apps/queues` (`AppQueues`,
every module's queues): a process imports no other process, but it may import the contract it
serves or sends and handles on, the api both, the workers the queues; `runtime` the queues, and
`apps/e2e` both. A contract imports no app.

- **Why:** each app is one process with its own deployment; an import between them ships one
  process's code and dependencies inside another.
- **Sources:** `apps/CLAUDE.md`; `runtime/` runs each app as a process of its own, a runtime
  per app. The owner, on the app's list of queues in `application/` and the contract in the api:
  "I want things like this to leave in apps, and rest-api (http-api) too", "apps/queues
  apps/rest-api"; on this decision: "Allow exeption for these."
- **Rejected:** a shared helper in one app imported by another: it couples their releases. The
  app's queues in a folder `app` of `application/`, behind the entry
  `@app-template/application/queues`: a part
  of `application/` that is no module and takes every module's `/queues`, which the modules' guard
  had to exempt by name.
- **Cost:** a helper both processes need moves down into a module, the kernel or a package; the
  web takes the api's wire only as a file, so its client is generated from the snapshot and
  checked in. "An app" no longer means "a process": two of the workspaces in `apps/` deploy
  nothing, and a reader learns which from this decision and their names; a contract's change
  reaches each process that imports it in one commit, as it did from `application/`.
- **Guarded by:** the apps' rows of
  [architecture.md › Dependency rules](architecture.md#dependency-rules), held by the apps' clause
  of `biome-imports.grit`, which admits `@app-template/rest-api` and `@app-template/queues` in the
  api, `@app-template/queues` in the workers, and no other app in the web or a contract; the
  journey e2e that runs both processes lives in the `apps/e2e` test app.
- **If reversed:** a process pulls the other's dependencies and layer, and an app can no longer
  be deployed alone.
- **Revisit when:** two apps merge into one process.

### Scripts as one CLI

The task layer's logic, what a `Makefile` recipe would do in shell (pick the stage, choose a
command, refuse an unsafe run), lives in `scripts/`, the workspace `@app-template/scripts`: one
Effect CLI (`effect/cli`) with a file per subcommand, which a Make target calls. It imports
`kernel/config` and `packages/*`, and, by a lazy `import()` inside the one command that writes the
prices (`refresh-llm-price`), `usage`'s entry and `kernel/data`; it runs Alchemy's CLI as a child
process, and nothing imports it. Its commands and how each stage kind is refused:
`scripts/CLAUDE.md`.

- **Why:** shell in a recipe has no types, no tests and no prompts, and its `sed` and string
  flags hid bugs a typed flag refuses; one CLI under one runtime gives one `--help`, and a command
  is tested through `Command.runWith` over doubles of the spawner, the terminal and the file
  system. The prices' refresh is usage's to write (one writer per table), so its command calls the
  module's service, which the owner allowed ("it could import application"), loaded lazily as
  "Revisit when" names.
- **Sources:** the lab `alchemy-move`'s research on the scripts workspace, with its runs under the
  pinned Bun and Effect; Alchemy's own `scripts/` workspace.
- **Rejected:** the kernel, which holds the data and the configured clients, never commands; the
  repo's `.misc/`, which holds no workspace; an import of `runtime`, which loads every app's
  layer at each start; a `runMain` per file, as Alchemy's scripts do, a runtime per command;
  a Biome override for the folder, which would repeat what its manifest and TS2307 refuse; a
  module's code imported statically, which loads the data layer and its driver at every start.
- **Cost:** a command's start takes 0.12 to 0.22 s against a recipe's 0.01 s (the research's
  runs), so the checks on `make check`'s path and the `make-check` hook stay in Make and bash;
  every `effect/cli` API is unstable, held by the catalog's exact pin and the commands' tests; a
  workspace needs `node_modules`, so a target that installs them runs `bun install` first; a
  change of usage's entry breaks the scripts' typecheck, and the scripts install the data
  layer's driver.
- **Guarded by:** the `scripts` row of
  [architecture.md › Dependency rules](architecture.md#dependency-rules); `scripts/CLAUDE.md`.
- **If reversed:** the logic goes back into recipes and `.sh` files, untested, and the stage's
  kind is read by a recipe's pattern.
- **Revisit when:** a command's start slows a target people run often; then a lazy `import()`
  per command, as Alchemy's CLI loads its own.

### Tests in their folders

Every workspace keeps its unit tests in `__tests__/` and its e2e in `__e2e__/`, each kernel part
as a package does. `application`'s e2e are its repositories' e2e, in each module's
`__e2e__/data/`; the flows through the api live in the test app `apps/e2e`. Test support lives
with the part that uses it, save a service's own double, which is the `layerTest` static of its
class
([layers-are-statics-of-their-service](../../.claude/rules/effect/layers.md#layers-are-statics-of-their-service)).
The layout, the entries and what a test may import: [tooling.md › Tests](tooling.md#tests).

- **Why:** the folder tells a unit test from an e2e and from source; a test sits beside what it
  checks: the behaviour runs over mocks of the repositories, the real database is tested at each
  repository's and entity's e2e (a module's `__e2e__/data/`, `kernel/data/__e2e__/`) and at
  `packages/db`'s, the bucket and queue at `packages/aws`'s, the flow a user starts through the
  api. A part's tests and support sit with the part they test or build, as a package's do.
- **Sources:** `test-checks-a-requirement`; `vitest.config.ts` selects by folder; the
  owner's answer to the design audit's Q1 (2026-11-18): a unit test replaces everything external,
  and what Postgres accepts, refuses, races or rolls back is checked by e2e on the repository.
- **Rejected:** test folders at a workspace's top: support beside the source folders. Every
  package's support in `packages/testing`: a package's own harness away from it, behind a barrel
  every part imports. The use cases' e2e in `application`, a use case called on Postgres: a call,
  not the flow a user starts. The e2e in each app: the journey would make the api import the
  worker, and apps never import each other. The behaviour's suites on the per-test Postgres:
  `make test-unit` would need Docker. Memory repositories in place of the mocks: a second
  database, kept in step with Postgres by hand.
- **Cost:** a use case's race or rollback runs through the api with both processes up, slower than a
  call of the use case. A unit test sees no database: a mock returns what its case gives, so a case
  passes on a row Postgres would refuse, and each rule the database enforces needs its own case on
  the repository's e2e. The kernel declares an alias per part's support, and an export where another
  part reads it. The e2e run's `globalSetup` sits in `runtime/`'s e2e support, as it deploys
  the e2e stack every workspace's e2e uses. No tool refuses an import of e2e support a unit test
  never builds, nor test support in source: review does.
- **Guarded by:** `make test-unit`: its vitest project has no `globalSetup`, so a unit test that
  builds e2e support finds no database and fails; `dependencies-point-one-way` refuses
  e2e support in a unit test and test support in source; the vitest projects include by folder and
  suffix.
- **If reversed:** a rename of the folders.
- **Revisit when:** a workspace needs a third kind of test.

### Leaf doubles without a contract suite

The leaf doubles, `recordChatAssistant` for `ChatAssistant` and `recordMessages` for a module's
queues, have no contract suite: no set of cases runs on both a double and the leaf's
real layer.

- **Why:** a suite run on a double tests test support, which `test-checks-a-requirement`
  › What to test refuses; each leaf has one real layer.
- **Sources:** Andrew Trenk and Dillon Bly, "Test Doubles", chapter 13 of *Software Engineering
  at Google* (2020), asks for a fake's own tests run against the real implementation; this decision
  departs from it.
- **Rejected:** one suite per leaf, run on the double and on the real layer: a test of test
  support.
- **Cost:** a double can drift from its real layer unseen. One drift stands: `recordMessages`
  keeps the message as given, while `MessageQueue`'s `send` encodes it by its class,
  so a unit test passes a message the real queue cannot encode.
- **Guarded by:** review alone; nothing compares a double with its real layer.
- **If reversed:** each leaf gains a suite of cases run on both, and the rule line against testing
  test support gets an exception.
- **Revisit when:** a drift of a leaf double hides a defect (a unit test green on what the real
  layer refuses), or an assistant gets a second real layer.

### A double chosen by the first yes

A case of a unit test takes its double by an ordered list of questions, and the first yes
decides: [double-is-the-plainest-for-its-job](../../.claude/rules/tests/doubles.md#double-is-the-plainest-for-its-job).

- **Why:** one job has one double, so a reader and an agent learn one vocabulary per area and
  find the shared recording Fake in the area's testing folder. No double grows into a second
  database that interprets a `where`: such a double reads Drizzle's filter again, and drifts from
  what Postgres returns.
- **Sources:** the ticket test-organisation, whose research report the owner accepted; Martin
  Fowler, [Mocks Aren't
  Stubs](https://martinfowler.com/articles/mocksArentStubs.html), the classical and the mockist
  style; Andrew Trenk and Dillon Bly, [Test
  Doubles](https://abseil.io/resources/swe-book/html/ch13.html), chapter 13 of *Software
  Engineering at Google*: the real implementation first, interaction tests only where the call is
  the behaviour; it also asks for a fake before a stub, and this list departs from that, as a
  Mock (Fowler's stub) comes before a recording Fake: a case that only reads records no call, and
  a Mock's call the case did not give dies, so the case names each read it allows. Vladimir
  Khorikov, *Unit Testing Principles, Practices, and Patterns* (2020): mocks only for
  dependencies other systems see.
- **Rejected:** a double chosen per test: each file doubles a repository its own way, each a
  vocabulary to learn. A memory database per repository over a `Ref` (`layerMemory`): a second
  database, kept in step with Postgres by hand
  ([roadmap.md › From `test-organisation`](roadmap.md#from-test-organisation)). vitest's spies
  (`vi.fn`): a `Layer.mock` and a `Ref` already give the calls, under the test's services.
- **Cost:** a case whose reads change across its steps writes them out in its `Ref`, longer than
  a memory database would make it. A Mock returns what its case gives, so a rule the database
  enforces has its own e2e case. The order of the list is a judgement: a case that fits two
  questions takes the first.
- **Guarded by:** review against `double-is-the-plainest-for-its-job`; nothing in `make check`.
- **If reversed:** each area picks its doubles again, the shared recording Fakes lose their
  reason, and a database double returns to drift from Postgres.
- **Revisit when:** scripted reads grow longer than the memory database they replace in most cases
  of an area, or Effect ships a test database for its SQL clients.

### A rule tested once, at its lowest seam

Each rule has its test once, at the lowest seam that owns it:
[rule-tested-once-at-its-lowest-unit](../../.claude/rules/tests/cases.md#rule-tested-once-at-its-lowest-unit).

- **Why:** a change of a rule breaks one test, at the unit that holds it, so the failure names the
  unit to read. A handler's or a use case's test stays short, as it checks its order, its status
  and its wiring, not the rules beneath.
- **Sources:** the ticket test-organisation; Kent Beck, [Test
  Desiderata](https://kentbeck.github.io/TestDesiderata/): *specific* and *structure-insensitive*;
  Erik Kuefler, [Unit Testing](https://abseil.io/resources/swe-book/html/ch12.html), chapter 12 of
  *Software Engineering at Google*: test behaviours through public APIs; Khorikov's resistance to
  refactoring.
- **Rejected:** a test of the rule at each layer it passes through: one change of the rule breaks
  a test per layer, and the copies drift in what they check. Every rule through the api alone: a
  suite on Docker, and a failure that names no unit; the api keeps the journey and the races
  ([Tests in their folders](#tests-in-their-folders)).
- **Cost:** a handler's green test says nothing of the rule beneath it, so a handler that calls
  the wrong service while the rule holds is caught by the journey or by review alone. Finding the
  seam that owns a rule is a judgement each test makes.
- **Guarded by:** review against `test-checks-a-requirement`; the lab's Intent pass names each
  assertion a branch widens or deletes.
- **If reversed:** the duplicate cases come back at the use cases and the handlers, and a rule's
  change edits each.
- **Revisit when:** a defect reaches the api through a caller that misuses a rule tested only
  beneath it, and neither the journey nor review caught it.

### Instructions name patterns

An instruction file, a `CLAUDE.md`, a rule, a skill or an agent, names a pattern with placeholders
(`<module>/<name>.ts`), a package specifier or the doc that owns a fact, never a source file.

- **Why:** a refactor that keeps every constraint should need no doc edit; on the branch that cut
  the modules, every `CLAUDE.md` edit was a path rename, never a changed constraint. Source files
  are the instances that move, and Claude reads an instruction file in every session it matches,
  so a stale path there misleads the most.
- **Sources:** the rule `one-home-per-requirement` (the pattern, not the instance); the audit of
  the ticket lean-instructions, which made this decision.
- **Rejected:** a separate check with allowed prefixes and a depth limit: four heuristics for the
  few source paths the files then named. An allowlist of names: itself a copy that goes stale.
- **Cost:** a bare file name or a folder (`shared/`) passes until it goes stale; `make doc-lint`
  then fails on it only where it starts at a top-level folder of the repo.
- **Guarded by:** `make doc-lint`, which fails on a source path in an instruction file whether
  the file exists or not (what counts as one: the comments of
  `.misc/lint/markdownlint-cli2.mjs`), and on a rule whose `paths:` filter matches no file,
  since a rename can stop a rule loading unseen.
- **If reversed:** drop the `source-path` rule of the doc lint; a source path is then checked
  only for existing, so a moved file's line is caught but its rename still forces a doc edit.
- **Revisit when:** an instruction file must name a source file no pattern describes.

### Names judged by one rule

`name-and-body-say-one-thing` asks six questions of every public name a change adds,
renames
or gives a new body, and heads the naming rules: a line of another rule that asks for a name, a
body or a doc the questions refuse is a defect of that line.

- **Why:** a caller reads the name, the types and the doc, never the body.
  `verb-marks-the-kind-of-work` gives a kind of work its verb and `unit-keeps-one-purpose` a unit
  its one purpose; each can still ask for a name that misleads in a case it did not foresee, and the
  questions are what tells it.
- **Sources:** Beck, *Smalltalk Best Practice Patterns* (Intention Revealing Selector, Composed
  Method): questions 1 and 4; Martin, *Clean Code*, ch. 2: 1 and 2; Arnaoudova et al.,
  *Linguistic Anti-Patterns* (2013): 3; Yourdon and Constantine, *Structured Design*: the
  cohesion scale of 5; Ousterhout, *A Philosophy of Software Design*, ch. 14 and 15: 6 and the
  comment section.
- **Rejected:** the questions as a peer of the naming rules: two lines that disagree would be
  settled by whichever an agent read last. The sources in the rule: they change no line an agent
  writes, and every `.ts` session pays for them.
- **Cost:** a naming change that meets a refused rule line fixes or reports that line too.
- **Guarded by:** review; the `reviewer`'s Rules pass reports such a line. Nothing in
  `make check`.
- **If reversed:** each naming rule decides its names alone, and a conflict between two of them
  goes to the owner each time.
- **Revisit when:** a question refuses a name the owner keeps.

### Instructions within size limits

A `CLAUDE.md` and a rule file each have a line limit; the numbers live only in the limits line of
`.claude/CLAUDE.md`, which `make doc-lint` reads. A rule file over its limit splits into files of
its folder and scope, each rule whole in one of them (`instruction-file-within-its-limit`).

- **Why:** a `CLAUDE.md` or a rule is paid for in every session it matches, and files grow by
  appending: rules sat at or over the limit while the limits were advice that nothing checked.
  A hard limit keeps each file to one topic a reader takes in whole. A rule written as traits
  blocks (`rule-is-one-trait`) takes about twice the lines of its flat form, so a rule that
  outgrows its limit splits by topic and keeps every requirement.
- **Sources:** the rules `line-earns-its-place` (the test a line must pass),
  `instruction-file-within-its-limit` with the root `CLAUDE.md`'s limits line (the limits) and
  `rule-is-one-trait` (the shape of a requirement); the audit of the ticket lean-instructions,
  which made this decision.
- **Rejected:** the numbers in the doc lint's config, the rule pointing to them: a reader of the
  rule must open the config to learn a limit. Soft limits ("about" a number): nothing refuses them.
  Cutting a rule to its limit: a rule written as traits blocks passes its limit with every line
  still binding, so a cut drops a requirement.
- **Cost:** the check depends on one line's shape, so a reworded limits line makes it exit 2,
  naming the line it expects. The limit holds a file, not a session: splitting raises the rule
  lines a `.ts` session loads, and nothing limits that sum; a reader looks for a requirement in
  more files.
- **Guarded by:** `make doc-lint`, which fails on a file over its limit, naming file and length,
  and on a rule whose filter matches no file. Nothing checks that a split file keeps its
  parent's `paths:`.
- **If reversed:** drop the `over-limit` rule of the doc lint, and the limits go back to advice;
  or fold the split files back and cut each rule to its limit, which drops requirements.
- **Revisit when:** the rule lines one session loads grow until an agent's work shows
  requirements missed, or a split leaves a file whose blocks share no topic.

### Rounds by commit

A lab step lands as one commit, later commits one author each: `.claude/skills/lab/SKILL.md` rail
5 and Rounds; `.claude/rules/workflow/commit-scope.md`.

- **Why:** the user reviews by commit, and a step spread over commits of about 100 lines each
  could not be viewed at once (the user, 2026-12-14: "make each L as single commit … Commit
  should include single ready to view at once funtionality", and "support ability to diff commit
  with you and owner"). One author per commit lets `git diff` of two rounds show what the user, an
  agent or a review changed. A change made over an uncommitted round cannot be told apart from
  the round afterwards. A subject that opens with the round's id and source, and a fix's body that
  opens with the round it fixes, show in `git log --oneline` where a change belongs, who asked for
  it and what it corrects. Committing before reading costs nothing on `main`, which takes the
  ticket as one squash.
- **Sources:** `.claude/skills/lab/SKILL.md` (rails 1 and 5, Rounds); the ticket sdd-stages, for
  the round ids; the spend-limits lab, `docs/tickets/2026-12-13-1450_spend-limits/`, for one commit
  per step.
- **Rejected:** the kind of change in the brackets (`FIX`): it repeats the gitmoji and type and
  leaves the source unnamed. The fixed commit's hash in a fix's body: it goes stale after a
  cherry-pick. A commit per unit of about 100 lines: a step's functionality spread over several
  diffs, none of which shows it working. A review of the uncommitted step: the user's edits over
  it mix with the round. The user's edits folded into the next agent round, or the main
  session's edits into the implementer's commit: that diff is no longer one author's.
- **Cost:** a step's diff is large, up to ~400 lines of code, tests apart, so a step past that
  splits into steps; a subject longer by the id, which counts apart from its 50 characters. Every
  reader of the
  step's diff reads a committed range (`make review-rules BASE=<base>`, the review's range), and
  `git revert` is allowed by `.claude/settings.json`. A rejected step reverts as one commit while
  nothing after it rests on it; else it fixes forward.
- **Guarded by:** review against `.claude/skills/lab/SKILL.md`; nothing checks a subject's id.
- **If reversed:** one commit in the skill brings back one commit per reviewed step; a written
  history keeps its names.
- **Revisit when:** a ticket's history is read by its PR alone, or the rounds' count makes
  `git log --oneline` of a branch harder to read than its steps.

### One flow, sized at intake

Every change of substance runs through `/lab`: micro on a branch alone, macro with a `lab.md` in
its ticket folder. Both build the same way: the owner's intent, a settled Shape, a failing test,
pieces committed green as rounds, one review per range by fresh `reviewer`s (Intent, Hunt,
Rules; Design on a range that changes behaviour), a check the owner can repeat. A macro step is
built by an `implementer`, the main session orchestrating. The agent drafts a step's Shape, for the
owner to settle, where every row names a neighbour, the `path:line` of an existing unit of the same
kind; a row that is the first of its kind the owner writes, or both write it together.

- **Why:** the five-phase cycle stopped being used after the owner found that a full hand-off cost
  days of rework, and every feature since ran as a lab or as unit commits from settled decisions.
  The published methods that size work (BMAD, Tessl, Every) keep one build loop and change only
  the context around it. The agent drafts the Shape beside units that exist because where a unit
  lives and what it is named was settled in rounds after the code. The numbers:
  [sdd.md › Why each part](sdd.md#why-each-part).
- **Sources:** `.claude/skills/lab/SKILL.md`; `docs/knowledge/sdd.md › Why each part`.
- **Rejected:** two cycles routed by a table in a human doc, each with its own rules: the agent
  loaded both, and the table had no row for the one in use. Plans in stages: never run. A
  verification phase with its verifiers: its two recorded catches that every step review had passed
  (an HTTP response changed with no requirement asking, a guard a re-export bypassed) are the branch
  review's Intent and Hunt duties now. A Design pass on request alone: reviews ran without it while
  a lookup that dies on a miss stood in the queue code; it now runs on every range that changes
  behaviour.
- **Cost:** no EARS requirements, no `architecture.md` and no `verification.md`: a large feature
  is planned only as far as its Map and the Shape of the step at hand, and no fresh agent checks
  behaviour against a requirement list apart from the branch review. The review per range is one
  round, so a finding its fix introduces waits for the branch review; a micro's one review is its
  branch's, so the owner alone reads its fixes. A code range gets four reviewers, two more than
  the lab's review before.
- **Guarded by:** review against the skill; the replays of
  `docs/knowledge/sdd.md › Evaluating the toolkit`, run on the owner's word
  ([Toolkit changes gated by `make check`](#toolkit-changes-gated-by-make-check)).
- **If reversed:** the `/ticket-*` skills, the `verifier` and the templates come back from the
  commit before this decision; the tickets written under them keep their files.
- **Revisit when:** a macro lab's owner rework or stops exceed those of the SDD tickets before it,
  or a defect merges that a replay shows a verifier would have caught. The agent's draft is a trial
  on the next lab with behaviour a user sees, read without replays by four counts of its `git log`
  and `lab.md`: the share of `(OWNER)` rounds, the `(REVIEW)` rounds that move or rename a unit, the
  questions before the first round of code, the owner's stops per step under `run`. If its `(OWNER)`
  rounds on a unit's place and name do not fall, the owner writes each Shape again.

### Toolkit changes gated by `make check`

A change to a skill, an agent, a rule or a `CLAUDE.md` lands when `make check` passes; the agent
then asks the owner whether to run the replays of
[sdd.md › Evaluating the toolkit](sdd.md#evaluating-the-toolkit), naming their cost, and runs
them only on the owner's word (`.claude/rules/workflow/toolkit.md`). The no-op experiment
for one disputed line stays the agent's own.

- **Why:** the replays cost more than they told. Twelve replay sessions for one day's rule
  changes, R1 and R3 three times on each of two toolkits, took hours and tens of millions of
  tokens and answered "R1 unchanged, R3 two of three against three of three", which three runs
  cannot tell from variance.
- **Sources:** that run, in the design audit of 2026-11-19 and its follow-up; the owner's decision
  of 2026-11-22.
- **Rejected:** the replays before and after every toolkit change, landing only when none gets
  worse: the cost above for a verdict within noise.
- **Cost:** `make check` sees only a rule file's form (its length, links and paths), so a wording
  that makes agents work worse goes unseen until it shows in their work, or until the owner asks
  for a run.
- **Guarded by:** `make check`; the ask, by review against `.claude/rules/workflow/toolkit.md`.
- **If reversed:** the replays run before and after every toolkit change again, and a change lands
  only when no replay gets worse.
- **Revisit when:** a toolkit change that passed `make check` is found to have made agents' work
  worse, or a replay set gives a verdict outside variance at a cost the owner accepts per change.

