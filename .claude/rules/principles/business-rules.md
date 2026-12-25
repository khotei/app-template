---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Business rules: pure functions, typed status moves, unions by status

### business-rule-is-pure
- **Subject:** a business rule (a check that refuses, a choice between outcomes, a cost, a status
  move, a state), the rule groups that hold them, and any other unit that could hold one: a
  repository, a model, a handler, a use case. A state is what a record's values say of it, derived
  on read and never stored.
- **Requirement:** a business rule is a pure function of the values passed in (the time and ids
  included), typed over the fields it reads (a pick of them, or the union, or its variant, it acts
  on), never the model's class where one of those serves, and built from small pieces of one
  condition or one step each. A choice between outcomes hands back, with each outcome its caller
  stores, the next value to write. A rule sits in a group, however few its callers, named for its
  kind or by a business noun that says what it does (`OrderAdmission`), never by its use case's verb
  (`OrderPlace`; the noun `OrderReturn` stays) nor with `Aggregate` or `Service`, and the model
  never imports it: a piece other code calls is exported from the group, a piece only the group
  calls is an unexported function beside it. The unit that writes reads what the rule needs, calls
  it and writes; the repository and the model hold no rule, and no rule group reads or writes.
- **Applicability:** the domain's decisions. Storage's own constraints (a column type, a check, a
  unique index), formatting and wiring are no business rules. A stored lifecycle field is a
  status, never a state. Where a group's file sits is outside this rule.
  - Making a value decides a rule where it refuses, sets or moves a status, sets the kind that
    picks a union's variant, computes by a rule of the domain a value none of its inputs holds (a
    total, a price), picks by such a rule which item of a list the value points at (the line a
    split order starts from), or chooses between outcomes; a value made otherwise (copied, a plain
    pick of fields, wrapped in its field's type, or converted to another unit: `toCents(amount)`)
    is no rule and is made by its caller as any other step (`OrderFactory.note(text)` →
    `{ note: Option.some(text) }`), but for a new record that starts with a stored value none
    of its inputs holds (an order with no note yet), which its model's factory makes and states:
    such a value is no schema default, which every other construction would take unseen, as a field
    a read alone fills may be.
  - A condition a read or a write states in its filter, one that carries a rule included
    (`{ id, note: Option.none() }`, so only an order with no note takes one), is written by the
    use case or the service that makes the call, never by a rule group.
- **Purpose:** a pure piece is tested with plain values and no setup, and a new rule combines
  tested pieces; a rule changes in its group and in the unit that calls it, never in the
  repository, and any plain value with those fields can be passed to it. A rule held in a handler
  is skipped by every other caller, and one held in the repository or the model binds every write
  of the record, those it does not govern included.
- **Tier:** strict: a rule is a pure function in its module's group, never in the repository, the
  model or a handler; form: a pick or a variant, the pieces' size, what an outcome carries, the
  group's name and where an unexported piece sits.

### act-that-refuses-is-one-static
- **Subject:** an act of a module's domain that can refuse, and the rule groups it combines. A
  policy is the checks of an act or of a model; a factory makes a model's values. A combining
  group is a rule group that applies policies and calls factories: for one act on one record,
  given with the records read under it, or over several records or values it is given, calling
  other such groups too.
- **Requirement:** an act that can refuse is the one static of a combining group of its own, which
  runs the act's policies and answers the model a factory made, or the refusal (a use case that
  calls the check, then the build → one call, answering the new order or the refusal). Each check
  sits in a policy, and the value it lets be made in a factory, which refuses nothing. Where a
  policy can refuse an act, its value reaches a write only through that act.
- **Applicability:** a module's domain; elsewhere (a script, a shared part) the unit that reads runs
  the checks itself.
  - A quota (a count or a sum of other records against a limit) is no check of the act, though a
    record is made after it: the act takes neither the total nor the limit.
  - A check whose value is made from some of a union's variants alone is a predicate of the policy
    that names them and narrows to them, so the factory takes no other (`ensureReorderable(order)`
    → `isReorderable(order)`, true of a shipped order, then a factory over a shipped order); the
    act refuses any other record, an absent one included.
  - An act no policy refuses, whose making sets or moves a status, is the factory's static, called
    by the use case.
- **Purpose:** a caller has one call to make and cannot forget the check beside it, each check and
  each making is tested alone, and where the factory takes only the variant the policy names, a
  check left out fails to compile.
- **Tier:** strict: an act a policy can refuse is the one way its value reaches a write; form: the
  split into policy, factory and combining group, and the group's name.

### status-move-is-a-typed-function
- **Subject:** a change of a record's status, and the write that stores it. A status is a stored
  lifecycle field with a closed set of moves; a move is one allowed change from one status to the
  next, an arrow of the life cycle; a refusal is a typed failure a user can reach, from a check
  before a write.
- **Requirement:** each move is one pure function that takes the record as the variant it leaves,
  or as the union of the variants whose moves share one target
  (`moveToCancelled(open: PlacedOrder | PackedOrder): CancelledOrder`), and returns the variant it
  reaches, so a move from a status the set does not allow fails to compile. The write that stores
  it takes the move's result and sets nothing beside it but the times its model stamps. Before a
  move, the record is narrowed to the variants the move takes, and any other is answered with a
  typed failure named for what refuses (`OrderShippedError`).
- **Applicability:** a status field with a closed set of moves; other decisions are plain business
  rules. A record whose fields do not differ by status, and so is no union, keeps its status as a
  field, and its move is a pure function that checks the status it leaves against the closed set
  of moves, a move the set does not allow being a defect. Where the write's type accepts any
  variant, review holds that its value came from a move and that its filter names the same record.
- **Purpose:** a caller holds a union's record in the status it read, so a move from another status
  is a type error, not a defect found in a run; on any other record it is that defect, never a
  stored status; a user's refusal gets a typed answer instead of a crash.
- **Tier:** strict: a move typed from its variant, the record narrowed to it before the move, or on
  a record that is no union checked against the closed set, the write taking its result, a refusal
  a user can reach typed; form: the refusal's name.

### fields-by-status-are-a-union
- **Subject:** a model whose fields differ by its status, or by a fixed kind of its own (an order
  placed online or in a shop): a field one case fills and another leaves empty, or one whose type
  of value changes with the case.
- **Requirement:** the model is a union of one variant per case, discriminated by that status or
  kind, each variant declaring the fields its case holds as present and keeping every other field
  as one that never holds a value; never one record whose fields are each optional and whose
  status says which are filled.
- **Applicability:** a model stored or decoded into the domain; a schema of the wire, whose variant
  leaves out a key its case never fills, is outside this rule. A field every case holds alike is
  declared once and shared by every variant. How a choice over the variants is written is outside
  this rule.
- **Purpose:** a reader of a variant gets its fields present without a check, a status that should
  fill a field cannot be built without it, and a new status fails the type check at every choice
  over the variants.
- **Tier:** strict: one variant per case, a field its case never fills kept, holding no value;
  form: how the shared fields are declared.
