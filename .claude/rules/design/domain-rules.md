---
paths:
  - "application/**"
  - "apps/**"
---

# Layering: rules and status moves

The services that call them: [layering.md](layering.md). The groups that hold them:
[model-rules.md](../drizzle/model-rules.md).

### status-move-is-a-pure-transition
- **Subject:** a status move.
- **Requirement:** a pure transition, a static of `<Model>Move`: it checks one table of allowed
  moves and dies with `<Model>StatusInvalidError { id, from, to }`; a refusal the user can reach
  is a check of its own before it, failing its own error, named for the model whose state refuses
  (`<Model><State>Error`, as `OrderShippedError`). A status move is
  written as `<Model>Service.update(<record>, yield* <Model>Move.<move>(<record>, …))`, under the
  status the record was read in.
- **Purpose:** its callers move a record just read or moved, so a refused move is a defect; the
  guard on the status read is the service's, which a caller can neither forget nor name
  ([decision](../../../docs/knowledge/decisions.md#a-runs-guarded-moves)).

### rule-is-a-pure-function
- **Subject:** a business rule.
- **Requirement:** a pure function, a static of its model's group of its kind, over values passed
  in (time, ids), combined from small pieces of one condition or step each; a service composed
  over a `<Model>Service`, or a use case, only reads, calls it and writes
  (`yield* OrderPolicy.ensure<Rule>(order, at)`); a `<Model>Service` holds none
  ([layering.md](layering.md#domain-service-owns-its-records)).
  Pieces are tested alone, a combination only for what it adds.
- **Purpose:** a pure piece is tested with plain values and no layer, and a new rule combines
  tested pieces
  ([decision](../../../docs/knowledge/decisions.md#rules-as-pure-functions)).

### method-applies-its-own-rules
- **Subject:** a service's method and the rules of its model.
- **Requirement:** it applies them itself, never relying on another having run first; a plain
  write assumes nothing of its caller, which passes the state the row must still be in as
  `where`.
- **Purpose:** a method stays right whoever calls it, in whatever order.
