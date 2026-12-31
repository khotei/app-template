---
paths:
  - "domain/**/*.model.ts"
  - "application/core/modules/*/*/infra/queues/**"
  - "application/core/queues/**"
  - "api/**"
  - "application/core/kernel/data/**"
  - "application/core/packages/aws/queue/**"
  - "runtime/**"
---

# Deployed names: a message names its fact, a rename is a migration, routes

### message-names-the-fact
- **Subject:** the name of an event, its tag and its queue, and the names of its listeners. An
  event is a message announcing a fact a commit made true, which one part of a system sends for
  others to react to.
- **Requirement:** the event is named `<Object><PastVerb>` (`OrderShipped`) for the fact its
  sender's commit made true.
  - It is never named for a listener or the work a listener does (`OrderPlaced`, not
    `ShipOrder`).
  - Its tag and its queue take that name.
  - Each listener is named for its work (`notifyCustomer`).
- **Applicability:** events. Where the project's instructions admit commands sent as messages, a
  command sent to one known recipient is named for its work. The class name of a handler is
  outside this rule.
- **Purpose:** a second listener is added without a new name or a change to the sender, and no
  message is ambiguous between a fact and an order. A tag or a queue named for a listener stays
  wrong once deployed, as only a migration renames it.
- **Tier:** strict: an event, its tag and its queue are named for the fact, never for a listener
  (once deployed, the name changes only by a migration); form: a listener's name, the spelling.

### deployed-name-renamed-by-migration
- **Subject:** a change to a name or field that another deployed party reads: a message's tag or
  field, a queue's name, an API route, a stored value, a deployed resource's id, a schema
  migration a deployed database has applied.
- **Requirement:** the change is a migration, not a refactor.
  - It names each deployed environment that holds the old name, and what would be lost there
    (work queued under it, a caller of it, the data of a replaced resource).
  - It lands only with the owner's explicit approval, which the change's message records (who
    approved, for which environments).
  - An applied schema migration is never edited: a change is a new migration.
- **Applicability:** once an environment that must keep what it holds (a shared or a production
  stage) has deployed the name. Before that, and in an environment rebuilt from nothing at will (a
  developer's, a test run's), it is a plain rename.
- **Purpose:** a refactor never drops queued work or breaks a caller. Only the change itself can
  show this loss: the type checker accepts any rename, and a declarative deploy treats a renamed
  queue or resource as a new one and removes the old one with what it holds.
- **Tier:** strict.

### nested-route-is-the-link
- **Subject:** HTTP routes for a thing, and for its link to another thing.
- **Requirement:** the top-level route acts on the thing itself (`DELETE /addresses/:id`). The
  route nested under the other thing acts on the link: `PUT` and
  `DELETE /orders/:orderId/addresses/:id` link and unlink, and the address stays.
- **Applicability:** HTTP resource APIs, for a thing that exists apart from the other and may be
  linked to several (an address used by orders). A child that lives only under its parent (an
  order's line) is reached by its nested route, which acts on the child. A remote-procedure
  contract names the act instead.
- **Purpose:** the path alone says whether a delete removes the thing or the link, so the thing
  needs no second noun where it is used.
- **Tier:** strict.
