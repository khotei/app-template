# Domain map: what goes in which box, and why

Where a new piece of logic lives, by DDD's terms as the Software Architecture Guild's guide uses
them ([domains](https://software-architecture-guild.com/guide/architecture/domains/),
[boundaries](https://software-architecture-guild.com/guide/architecture/boundaries/)). Each word
is defined once in [glossary.md › Architecture language](glossary.md#architecture-language); the
rings, the import rules and the module dependencies are in [architecture.md](architecture.md); why
each boundary holds is in [decisions.md](decisions.md). This page joins them into one decision:
**which box, which kind of unit, linked to what.**

## Problem space: subdomains

A subdomain is part of what the business does; its subdomain type decides how much modelling it
gets, not how important it is. The guide's lenses pick it, competitive advantage first
([architecture.md › Add a module](architecture.md#add-a-module)): core is where the product
competes and is built; supporting is necessary but simpler and kept simple; generic is solved by
the industry and is bought or wrapped. The subdomain types of this app and their reasons:
[decisions.md › Subdomains](decisions.md#subdomains).

| Subdomain type | Modelling it gets |
|---|---|
| Core | the full set: an aggregate, value objects, policies, moves, events, an anti-corruption layer toward a vendor; every check of [an exported service](#exported-or-inner-service) in full |
| Supporting | value objects where a value has rules, a plain record, a read model; a transaction script in one service is enough |
| Generic | a thin service or a vendor behind an anti-corruption layer; no model of its own beyond what it hands over |

Revisit a subdomain type when the product starts to compete on it (a plan or tier sold on the limit
moves usage toward core): then ask whether the modules still line up with it.

## Solution space: modules

A module is a bounded context: its own models and words, reached only through its entry
([glossary.md › Module](glossary.md#architecture-language)). A subdomain and a module need not be
one to one: `usage` hosts both metering and the price catalogue; language-model access has no
module, only a client in `kernel/llm` and a translator in each module that calls it. The edges
between modules and their kinds (open host, customer–supplier, conformist, anti-corruption
layer): [architecture.md › The context map](architecture.md#the-context-map). A module's
folder is named by its subdomain type:
[architecture.md › Subdomain types](architecture.md#subdomain-types).

## Aggregates

An aggregate is the records that must never disagree, even for a moment, and so commit together
([glossary.md › Aggregate](glossary.md#architecture-language)). Start from that invariant, keep the
aggregate to what it covers, and refer to another aggregate by its id.

| Module | Aggregate, root first | Its invariants | The one way in for its writes |
|---|---|---|---|
| `chat` | `Chat`, with `Message` and `Run` | one active Run per chat; a user message never stored without its Run; a Run `done` only with its reply | `ChatAggregator` writes Message and Run; `ChatStore` the chat's own fields |
| `user` | `User`, with its credential | a user never stored without its credential | `UserStore.create` |
| `usage` | each `LlmUsage`, each `LlmPrice` | none across rows: a usage is appended alone | the meter, through `LlmUsageStore.create`; the price refresh |

**An aggregator** joins an aggregate's writes in one unit, and when it is due:
[one-owner-per-record](../../.claude/rules/principles/records.md#one-owner-per-record);
until then the root's `<Model>Store` is the way in, as `UserStore` is.

**A controller** holds one actor's reads and acts on an aggregate, its children's included, for
the handlers, as chat's `UserChatController`
([one-unit-per-actor-and-aggregate](../../.claude/rules/principles/flows.md#one-unit-per-actor-and-aggregate)).

**A rule across aggregates** (a user's active Runs over all their chats, a user's spend over a
period) is no invariant of either: it is a check over a read before the flow, and a brief
overshoot by a concurrent flow is accepted
([database.md › Guards](database.md#guards)).

## Building blocks and our units

| DDD's block | Our unit | Its box |
|---|---|---|
| Value object | a brand, a struct, literals, an unstored `Schema.Class` | `domain/<model>/<model>.model.ts`, an id in `<model>.util.ts` |
| Entity | a stored `Model.Class` | `domain/<model>/<model>.model.ts` |
| Aggregate | the models of the table above, written through its one way in | `domain/` and `services/` |
| Domain service, pure | a rule group: `<Model>Policy`, `<Model>Move`, `<Model>State`, a group named for a calculation | `domain/` |
| Domain service, one that reads to decide | an inner service composed over `<Model>Store`s (a `Calculator`, a `Builder`) | `services/`, not exported |
| Repository | `<Model>Store` (our `Repository` is a DAO of one table) | `services/`, over `data/` |
| Factory | a `build` static of a rule group, or the model's insert variant | `domain/` |
| Application service | a service of a role its entry exports (a `Controller`, a `Replier`), and the `Messager` under it | `services/facade/`, the `Messager` in `services/<model>/` |
| Aggregate service (ours) | `<Root>Aggregator`, the one way in for an aggregate's writes | `services/`, not exported |
| Domain event | `<Object><PastVerb>`, ids only, sent after the commit | `queues/<module>.events.ts` |
| Read model | a `Schema.Class` a service's `aggregate` builds | `domain/` |
| Anti-corruption layer | an adapter that calls out, or a service that decodes what a client hands over | `adapters/`, `services/` |
| Setting | a `Context.Service` with `layerFromConfig` | `services/`, in the folder of the unit whose intent it shares |

## Where a new piece goes

Ask in order; the first yes decides.

1. **A word with rules and no identity** (an amount, a limit, a title, an id)? A value schema in
   `domain/`, so an invalid value fails where it is made.
2. **A thing followed over time, with an id?** A `Model.Class`; first name its aggregate. Inside an
   existing aggregate it carries the root's id and is written only through the aggregate's one
   way in.
3. **A condition, a status change or a calculation over values in hand?** A static of a rule group
   in `domain/`.
4. **A decision that needs a read or an outside call?** An inner service in `services/`.
5. **The order of one module's steps for one command?** A service named for its role
   ([module-flow-in-its-own-service](../../.claude/rules/principles/records.md#module-flow-in-its-own-service),
   [name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role)).
6. **What an app, a script or another module calls?** A service its entry exports
   ([wrap-or-compose-by-who-needs-it](../../.claude/rules/principles/units.md#wrap-or-compose-by-who-needs-it)).
7. **A check another module answers before this module's flow?** A call in the service this
   module's entry exports
   ([wrap-or-compose-by-who-needs-it](../../.claude/rules/principles/units.md#wrap-or-compose-by-who-needs-it)).
8. **Writes of two modules in order?** A use case
   ([cross-module-flow-is-one-use-case](../../.claude/rules/principles/module-flows.md#cross-module-flow-is-one-use-case)).
   **A reaction to another module's fact?** An event
   ([sync-call-or-event](../../.claude/rules/principles/module-flows.md#sync-call-or-event)).
9. **A value the deployer sets per stage?** A setting.
10. **Someone else's model to translate?** An anti-corruption layer; its outputs and errors are
    this module's.
11. **A total or a list read for an answer alone?** A read model.
12. **A wire shape, a status, which errors end a handling?** The api's mapper or the handler.
13. **No domain word in it?** A `.util` file, or `packages/*` when it knows no app.

## When writes must commit together

A transaction stays inside one module
([decisions.md › Use cases above the modules](decisions.md#use-cases-above-the-modules)). Asked for
one across modules, ask in order:

1. **The two writes must never disagree, even for a moment?** They are one aggregate: they belong
   in one module and commit in its transaction. Two modules that need this have a boundary in the
   wrong place, which is a decision to move a model, never a shared transaction.
2. **The second may lag or fail?** A use case: one module commits, then the other; a refusal of the
   second undoes the first by the flow's own compensation (the guide's saga). The use case holds
   the compensation, and it undoes the first module's write by calling the service that module's
   entry exports.
3. **An event must follow a commit for sure?** An outbox, the event written in the commit's
   transaction and sent by its own process; today a process that dies between them loses the event,
   the accepted cost of [decisions.md › Events as queue messages](decisions.md#events-as-queue-messages).

## Exported or inner service

A service the module's entry exports is its application service, which the guide says "should not
own core business rules": it orders, it does not decide. Which conditions it may hold:
[name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role). A failed
check on its conditions moves the rule into `domain/`, never adds a class. In a supporting or
generic module the guide's transaction script holds: its entry may export its `<Model>Store`
([module-publishes-a-small-surface](../../.claude/rules/principles/imports.md#module-publishes-a-small-surface)).

## Where we depart from the guide

Each is a recorded decision; the guide's way is the one rejected there.

- **Rules sit in pure groups beside the model, not in its methods**, so a model is fields alone,
  which the guide calls anemic: [Rules as pure functions](decisions.md#rules-as-pure-functions).
- **A repository is one table's access**, and a `<Model>Store` gets and stores its records; an
  aggregate's single way in is its service, not one repository over its tables.
- **A module may read any table**, and writes only its own:
  [Records open, rules called](decisions.md#records-open-rules-called).
- **The model entry exports the models themselves**, not shapes made for callers:
  [Module contracts](decisions.md#module-contracts).
- **`kernel` is the platform, not DDD's shared kernel**: [One kernel](decisions.md#one-kernel).
- **One glossary for the app**, not one per module, as the modules share few words.

Two of the guide's diagrams contradict its text, so nothing here rests on them: the conformist is
drawn with a translating box as the anti-corruption layer is, and the "low coupling" picture keeps a
cycle between modules.
