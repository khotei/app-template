---
paths:
  - "application/**"
---

# Service roles: a service's name by what it does

Files: [naming.md](naming.md). Verbs: [naming-verbs.md](naming-verbs.md#role-has-its-verbs).
Decision: [Services named by role](../../../docs/knowledge/decisions.md#services-named-by-role).

### service-named-by-its-role
- **Subject:** a module's service class and its file.
- **Requirement:** `[<Actor>]<Model>[<Aspect>]<Role>`: the actor whose records it serves, if
  any, then the model, then the qualifier, then one role noun of the table below, never the bare
  `Service` nor `Facade`; the file is its kebab form,
  `[<actor>-]<model>[-<aspect>]-<role>.service.ts`. A role no row fits is a row added here, and its
  verbs in [naming-verbs.md](naming-verbs.md#role-has-its-verbs), in the unit's own commit; its
  noun by default the agent noun of its main method's verb (`notify` → `Notifier`).
- **Applicability:** the first "Picked when" answered yes decides. A package's or kernel part's
  service keeps its own suffix (`.client`), a script's `<topic>.service.ts`; a setting
  (`layerFromConfig`, an allowance) keeps its name, takes no role and sits in `services/`
  with the unit whose intent it shares
  ([modules.md](modules.md#layer-root-holds-what-an-entry-exports)). Guard names no role: the
  glossary's Guard is a check by configuration.
- **Purpose:** the role says what a caller holds and what it may do, so a reader and a reviewer
  judge a unit by its name (GRASP: each role one responsibility; SRP: one reason to change).

| Role | Picked when (first yes) | What it does | GRASP / DDD |
|---|---|---|---|
| `Controller` | it serves one actor's operations on an aggregate root and its children, for a handler | reads by the owner, or forwards each act to one service of its module | GRASP Controller |
| `Aggregator` | it opens the one transaction that writes two or more models of one aggregate | the one way in for the aggregate's writes | DDD Aggregate, GRASP Creator |
| `Store` | it owns one model's records over its repository | the plain reads and writes of that model, coded by `RowCodec` | Information Expert |
| `Dispatcher` | it accepts a command, records it and sends it on a queue | orders the command's checks, writes and send | Indirection |
| `Replier` | it runs the work a delivered message asks for, moving that work's record from started to ended | settles the work on any outcome | Pure Fabrication |
| `Generator` | it asks the language model for one output and stores it on a record | one derived output | Pure Fabrication |
| `Refresher` | it syncs its records from an outside source | reads outside, writes its own records | Protected Variations |
| `Limiter` | another module or several commands refuse work past a quota through it | a check before a flow, no write | Policy |
| `Meter` | it records the usage of a client's calls | wraps the calls, writes their usage | Decorator |
| `Authenticator` | it recognises a caller by a credential | returns who the caller is | Pure Fabrication |
| `Calculator` | it derives a number, a sum or a window from records and writes nothing | the value, decided in one place | Pure Fabrication |
| `Builder` | it assembles another unit's input from records and writes none of its module's records | a value such as a prompt's input | Pure Fabrication |

```diff
- export class OrderService extends Context.Service<OrderService, …>()(…)  // "Service" says no role
+ export class OrderStore …            // order-store.service.ts
+ export class OrderShipDispatcher …   // order-ship-dispatcher.service.ts
```

### one-controller-per-aggregate
- **Subject:** the services a handler calls for one actor's reads and acts on an aggregate.
- **Requirement:** one `<Actor><Root>Controller` per actor and aggregate root, its methods the
  actor's operations on the root and its children ([their verbs](naming-verbs.md#role-has-its-verbs)),
  a new operation a method of it, never a service per child model. A child's read filters by the
  owner when the child holds it; the root's `Store` is read first where a missing root must fail
  as not found. It runs another module's check before a flow, and forwards each act to one
  service of its module, whatever its role (a `Store`'s read, an `Aggregator`'s write, a
  `Dispatcher`'s command); its module's entry exports it.
- **Purpose:** a handler group depends on one unit per resource, and every read and act of the
  actor on the aggregate passes the owner in that unit, never in a handler.

```diff
- yield* UserOrderLineReader   // a service per child model: the handler takes one per model
+ yield* UserOrderController   // getOne, cancel, getLines, getLine
```

### creating-check-in-its-creator
- **Subject:** a check that guards creating a model (a count of its active records).
- **Requirement:** it sits in the one unit that creates the model, its `Aggregator`, else the
  caller of its `Store`'s `create`, and a read it makes runs inside the creating transaction;
  never a service of its own nor the command's `Dispatcher`. A concurrent create may still
  overshoot it ([writes-and-sends.md](writes-and-sends.md#no-lock-in-the-process)).
- **Purpose:** every command that creates the model passes the check, written once beside the
  write it guards, and the check reads what that transaction sees, not a read its caller made
  before.
