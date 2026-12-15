---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: a function's verb

Other symbols: [naming-symbols.md](naming-symbols.md). Whether a name passes:
[name-and-body.md](name-and-body.md).

### verb-marks-the-kind-of-work
- **Subject:** a function's name.
- **Requirement:** verb-first, and the verb marks the kind of work, by the list below.
- **Purpose:** a reader tells a pure function, a write and a read apart by the verb alone.

- `create<Thing>`: a factory that takes dependencies and assembles them, or a write that takes
  a new record's fields and stores it (a domain service's `create`, a use case's step over it);
- `layer<Variant>`: a static building one variant of a service's `Layer`; a `Layer` that runs
  work is named for it, and so is a program a variant's host runs (`<work><Variant>`), never
  `run`, the word of the runners that take it (`runMain`, Alchemy's `runProcess`);
- `build` / `ensure`: a pure function that derives a value or guards an invariant; a pure
  transition, a static of `<Model>Move`, is named for the move, as a verb (`start`, `complete`,
  `fail`), which wins over this list;
- `diff`: a pure comparison of the wanted records with the stored ones, `diff(wanted, stored)`,
  returning what to create and what to update;
- `generate`: an impure function that makes a fresh value; `is` / `has`: a predicate;
- `ensure<State>` on a service: it reads what its model's pure `ensure` needs, then calls that
  `ensure` (`stocks.ensureInStock(orderId)`), failing as it does and writing nothing: the verb
  names the pure check it ends in, and its holder, a service, not a model's group, says it reads;
- `getOne` / `getMany`: a domain service's read over a `where`, returning the records or their
  `*NotFoundError`; `get<Payload>` a payload a record's bucket holds (its bytes), or its
  `*NotFoundError`; `delete<Payload>` that payload's removal, the record's left to its owner;
  `get<Value>` a value a service derives from its records (`getCurrentWindow(customerId)`), the one
  place that decides it;
- `getFirst` / `selectFirst`: a domain service's or a repository's earliest record a `where`
  selects, an `Option`, its absence an answer, not a failure;
- `aggregate`: a read of the totals of the records a `where` selects, returning their read model;
  a grouping is `aggregate<By>` (`aggregateByDay`) of its own;
- `list`: a domain service's read with no `where`, of every record or of those a user browses;
- `select<One|Many>` / `insert` / `update` / `delete`: a repository's; `update` never creates;
- `rename`: a write of one field named for its intent, as a move is named for the move.
