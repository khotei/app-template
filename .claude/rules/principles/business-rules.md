---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Business rules: pure functions, checked status moves

### business-rule-is-pure
- **Subject:** a business rule (a check that refuses, a choice between outcomes, a cost, a move, a
  state), and any unit that could hold one: the record owner, a model, a handler, a use case. A
  state is what a record's values say of it, derived on read and never stored.
- **Requirement:** a business rule is a pure function of the values passed in (the time and ids
  included), typed over the fields it reads (a pick of them, or the model's whole field type for a
  move), never the model's class, and built from small pieces of one condition or one step each.
  It sits beside its model in a group named for its kind, which the model never imports, however
  few its callers: a piece other code calls is exported from the group, a piece only the group
  calls is an unexported function beside it. The service that writes reads what the rule needs,
  calls it and writes; the record owner and the model hold no rule.
- **Applicability:** the domain's decisions. Storage's own constraints (a column type, a check, a
  unique index), formatting and wiring are no business rules. A stored lifecycle field is a status,
  never a state.
- **Purpose:** a pure piece is tested with plain values and no setup, and a new rule combines
  tested pieces; a rule changes in its group and in the service that calls it, never in the
  record owner, and any plain value with those fields can be passed to it. A rule held in a
  handler is skipped by every other caller of the service, and one held in the record owner or
  the model binds every write of the record, those it does not govern included.
- **Tier:** strict: a rule is a pure function in its module's group, never in the record owner,
  the model or a handler; form: a pick or the whole field type, the pieces' size, the group's name
  and where an unexported piece sits

### status-move-is-a-checked-transition
- **Subject:** a change of a record's status, and the write that stores it. A status is a stored
  lifecycle field with a closed set of moves; a move is a pure transition from the status read to
  the next; a refusal is a typed failure a user can reach, from a check before a write.
- **Requirement:** a move takes the record as it was read and returns the next one, checked against
  one table of allowed moves; a move the table refuses is a defect; the write that stores a move
  takes the record as read with the move's result; a refusal a user can reach is a check of its own
  before the move, failing with a typed failure named for what refuses (`OrderShippedError`).
- **Applicability:** status fields with a closed set of moves; other decisions are plain business
  rules.
- **Purpose:** callers move a record they just read or moved, so a refused move means a bug; the
  write that gets the record as read can be conditioned on the status read, so a rival's move
  loses; a user's refusal gets a typed answer instead of a crash.
- **Tier:** strict: moves checked against one table, the write taking the record as read, a
  refusal a user can reach typed; form: the refusal's name
