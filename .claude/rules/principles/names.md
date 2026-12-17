---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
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
    (`OrderNotFoundError`, `OrderStore`, `PlaceOrderUseCase`, `OrderShippedHandler`).
  - A file is `kebab-case` `<name>.<suffix>` plus the language's extension (`order-store.service.ts`);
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
  - A flow over modules is `<Verb><Object>UseCase`, its one method that verb. A client of an
    outside system is `<System>Client`. A setting takes no role.
  - An adapter, a service over an outside system's client that its module calls, is named for the
    party that system plays in the domain (`PaymentGateway`); its methods are the acts or outputs
    it asks for.
  - A factory of one kind of resource that knows no instance (a template) is named for the kind it
    makes (`RedisCache`); its instances are named for their role.
  - A class a framework declares for one operation of a contract (one endpoint's query) is named
    for that operation (`GetOrder`).
  - A file that no suffix fits is `<part>-<what>`, named for the package, folder or process it
    belongs to, or the kebab form of the one name it exports. Entry files, a tool's config and
    generated files keep the names their tool expects.
  - A group (a class that holds only statics and is never instantiated), whatever its functions
    do, and a library's dependency-injection construction are outside this rule.

  | Role | Picked when (first yes) | Verbs |
  |---|---|---|
  | `Controller` | it serves one actor's reads and plain acts on an aggregate, for a handler | `getOne`, `list`, `get<Child>`, `get<Child>s`, the act it forwards |
  | `Aggregator` | it is the one writer of an aggregate of two or more models | `create<Child>`, a move's verb (`ship`, `cancel`), the verb of the command it writes (`reorder`) |
  | `Store` | it is the record owner of one model's records | `getOne`, `getMany`, `getFirst`, `list`, `count`, `sum`, `create`, `update`, `delete` |
  | `Repository` | it is the data access object of one table or one object store, under its record owner | a kind of statement's verb (`selectOne`, `selectMany`, `insert`, `update`, `delete`, `count`, `sum`); `download` for the bytes an object store holds; the verb with the child's noun for a statement over a child table its parent's storage holds (`insertLine`) |
- **Purpose:** the name says what kind of unit a caller holds, what it may do and what a file may
  import, and a method outside its role's verbs shows a unit doing another role's work (one
  responsibility per role, one reason to change).
- **Tier:** form.

### verb-marks-the-kind-of-work
- **Subject:** a function's or method's name.
- **Requirement:** the name starts with a verb; where its work is one of the kinds below, the verb
  is that kind's, and a verb below never names another kind of work (a `get` that writes, a
  `build` that reads).
  - **Pure:** `build` derives a domain value from others (a total, a label, a list with one item
    added); `ensure` checks a condition and fails when it does not hold, handing back nothing or
    the value it checked, narrowed by the check (an optional value made present);
    `diff(wanted, stored)` returns what to create and what to update; `is`/`has` is a predicate;
    `get<Field>` reads one field off a value it is given, a default for its absence included.
  - **Impure fresh value:** `generate`.
  - **Reads of the system's own stored records:**
    - `get…` reads one named thing (`getOne`, a child, a stored payload, a value derived in one
      place) and fails with a not-found failure where it can be absent; `getMany(where)` reads
      the records a where finds;
    - `getFirst` returns an optional, and its absence is an answer;
    - `list` takes no where: every record, those of the one user it is given, or a browsed page;
    - `count` and `sum` read totals (`sum<By>` for a grouping).
  - **Writes:** `create` stores a new record, `update` never creates, `delete` removes. A
    one-field write is named for its intent (`rename`).
  - **Data access:** the database's own verbs (`selectOne`, `insert`, `update`, `delete`).
  - **Domain act:** its own verb (`ship`, `cancel`) in place of this list.
- **Applicability:** functions and methods. A service's `ensure<Condition>` reads what the pure
  check needs, calls it and writes nothing. A role's own verbs hold for its methods in place of
  this list. Classes, types and files are named for their role, and a value that is no function
  and a library's dependency-injection construction (a layer, a provider) by their own rules, all
  outside this rule.
  - A name a library, a format or a protocol fixes for its kind of work stays, verb or not:
    `encode`, `decode`, `parse`; a client's method named for the protocol operation it sends
    (`head`, `put`); a combinator that runs the computation it is given with a value provided,
    `with<Thing>`, as a library's `withSpan`; a fallback `or<Outcome>`, as a library's `orDie`; a
    builder of one schema declaration named for what it declares (`createdAt()`), as a library
    names its own column builders (`timestamp()`). A plain verb for a technical step no kind
    above names stays (`split`, `join`, `describe` for a value's text, `read` for an outside
    source: a page, a file, a process's output).
  - A test's own helper is named for what it gives: an input, an environment, or a value it reads
    off the outcome (`asCustomer(doubles)`, `placedAt(time)`, `totalsOf(rows)`).
  - A conversion of a value into another type that stands for the same thing (a library's error
    into the codebase's own, a cast the type checker needs) is named `to<Result>`, as libraries
    name their conversions (`toArray`).
- **Purpose:** a reader tells a pure function, a read and a write apart by the verb alone.
- **Tier:** form.
