---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Names: the role a name carries, the verb of its work

### name-carries-its-role
- **Subject:** the name of a type, class or file that plays a role (a service, an error, a
  handler, a use case, a client, a mapper, a deployed resource), and of each method of a service.
  A role is the last noun of a unit's name, taken from a closed list: for a module's services, the
  table below and then the roles the project's instructions add after it; for files, the suffix
  list the project's instructions name.
- **Requirement:**
  - A type or class is `PascalCase` `<Name><Role>`, its last noun the role it plays
    (`OrderNotFoundError`, `OrderRepository`, `PlaceOrderUseCase`, `OrderShippedHandler`).
  - A file is `kebab-case` `<name>.<suffix>` plus the language's extension (`order.repository.ts`);
    its suffix comes from the project's closed list, and `<name>` is singular like its folder.
  - A service inside a module is `[<Actor>]<Model>[<Aspect>]<Role>`. Its role is the noun of the
    first row, of the table below and then of the project's own roles, whose "Picked when" is yes,
    never a bare `Service`, `Manager` or `Facade`, and its methods use that row's verbs.
  - A new role joins the project's list before it is used; its noun is by default the agent noun
    of its main verb (`notify` → `Notifier`). A new suffix joins its list before it is used, and
    only for a kind two or more files share; a file of a kind no other file shares takes no suffix
    of its own.
- **Applicability:**
  - A model, a value or a message is named for what it is (`Order`, `OrderId`, `OrderShipped`)
    and takes no role noun.
  - A resource a deployment stack declares is named for its role in the system (`Uploads`,
    `Archive`); its file's suffix says it is a resource.
  - A handler is named for the message it handles or for the work its messages share
    (`OrderShippedHandler`, `NotifyCustomerHandler`).
  - A use case is `<Verb><Object>UseCase`, its one method that verb. A client of an
    outside system is `<System>Client`. A setting takes no role.
  - An adapter, a service over an outside system's client that its module calls, is named for the
    party that system plays in the domain (`PaymentGateway`); its methods are the acts or outputs
    it asks for.
  - A template, a function that makes one kind of resource and knows no instance, is named for the
    kind it makes (`RedisCache`); its instances are named for their role.
  - A class a framework declares for one operation of a contract (one endpoint's query) is named
    for that operation (`GetOrder`).
  - A file in a folder the project's instructions name for one kind of unit takes the suffix
    they give that folder, which may be none (`order-notifier.ts` in a folder of services).
  - A file that no suffix fits is `<part>-<what>`, named for the package, folder or process it
    belongs to, or the kebab form of the one name it exports. Entry files, a tool's config and
    generated files keep the names their tool expects.
  - A group (a class that holds only statics and is never instantiated), whatever its functions
    do, and a library's dependency-injection construction are outside this rule.

  | Role | Picked when (first yes) | Verbs |
  |---|---|---|
  | `Controller` | it serves one actor's reads and plain acts on an aggregate, for a handler | `get<Model>`, `list<Model>s`, a plain act's verb with its model (`rename<Model>`), the command it forwards (`cancelOrder`) |
  | `Repository` | it reads and writes one kind of record, of one table or one object store, or, for a user interface, what one api keeps of it | a kind of statement's verb (`select`, `insert`, `update`, `delete`, `count`, `sum`); `getOne` for a read of one record whose absence fails; `download` for the bytes an object store holds; the verb with the child's noun for a statement over a child table its parent's storage holds (`insertLine`); over an api, none of these but its endpoint's own name, a read's too (`cancelOrder`, `listLines`) |
- **Purpose:** the name says what kind of unit a caller holds, what it may do and what a file may
  import, and a method outside its role's verbs shows a unit doing another role's work (one
  responsibility per role, one reason to change).
- **Tier:** form.

### verb-marks-the-kind-of-work
- **Subject:** a function's or method's name.
- **Requirement:** the name starts with a verb; where its work is one of the kinds below, the verb
  is that kind's, and a verb below never names another kind of work (a `get` that writes, a
  `build` that reads).
  - **Pure, but for a new record's id and times:** `build` makes a domain value from others and
    stores nothing (a total, a label, a new record from its fields). In a group of the domain's
    rules that makes a model (a factory, or a group that runs the checks of an act and calls one for
    the new record it answers) it is `build<What>`, `<What>` the model or the variant made, or, for
    a further function of the group that makes the same variant, its occasion (`buildDraftInvoice`,
    then `buildCorrectedInvoice`, both a draft); elsewhere what follows `build` is free
    (`buildLabel`). `ensure` checks a condition, fails when it does not hold and hands back nothing,
    its caller going on with the value it had (an order the check hands back → the order the caller
    holds); `diff(wanted, stored)` returns what the wanted values add and what they change;
    `is`/`has` is a predicate, which may narrow the value to the variants it names; `get<Field>`
    reads one field off a value it is given, a default for its absence included.
  - **Impure fresh value:** `generate`, where the fresh values alone are the answer.
  - **Reads of the system's own stored records:**
    - `get…` reads one named thing (`getOne`, a child, a stored payload, a value derived in one
      place) and fails with a not-found failure where it can be absent;
    - `getFirst` returns an optional, and its absence is an answer;
    - `list` reads every record under the one user or parent it is given, or a browsed page
      (`listLines({ orderId })`);
    - `count` and `sum` read totals (`sum<By>` for a grouping).
  - **Writes:** `create` stores a new record (`OrderFactory.createOrder(fields)`, which stores
    nothing → `OrderFactory.buildOrder(fields)`); `update` never creates, `delete` removes. A
    one-field write is named for its intent (`rename`).
  - **Data access:** the database's own verbs (`select`, `insert`, `update`, `delete`); `select`
    reads by any filter (`select({ customerId, status: ['paid'] })`).
  - **Domain act:** its own verb (`ship`, `cancel`) in place of this list, but for the `build<What>`
    of a new record above; a factory's function that makes a record's next variant is
    `moveTo<Status>`.
- **Applicability:** functions and methods, a service's operation that is an effect itself among
  them. A service's `ensure<Condition>` reads what the pure check needs, calls it and writes
  nothing. A role's own verbs hold for its methods in place of this list. Classes, types and files
  are named for their role, and a value that is no function and a library's dependency-injection
  construction (a layer, a provider) by their own rules, all outside this rule.
  - A name a library, a format or a protocol fixes for its kind of work stays, verb or not:
    `encode`, `decode`, `parse`; a client's method named for the protocol operation it sends
    (`head`, `put`); a combinator that runs the computation it is given with a value provided,
    `with<Thing>`, as a library's `withSpan`; a fallback `or<Outcome>`, as a library's `orDie`; a
    builder of one schema declaration named for what it declares (`createdAt()`), as a library
    names its own column builders (`timestamp()`); a component or a view function of an interface,
    called to draw one instance of itself, named for what it draws (`PriceTag(h)`). A plain verb
    for a technical step no kind above names stays (`split`, `join`, `describe` for a value's text,
    `read` for an outside source: a page, a file, a process's output).
  - A test's own helper is named for what it gives: an input, an environment, or a value it reads
    off the outcome (`asCustomer(doubles)`, `placedAt(time)`, `totalsOf(rows)`).
  - A conversion of a value into another type that stands for the same thing (a library's error
    into the codebase's own, a cast the type checker needs) is named `to<Result>`, as libraries
    name their conversions (`toArray`).
- **Purpose:** a reader tells a value made, a read and a write apart by the verb alone.
- **Tier:** form.
