---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Business rules: pure functions, an act that can refuse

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
  - A group reads or writes where it reaches a stored record. An effect that generates a new
    record's id and times, held by its model's factory beside the static that takes them, does
    neither and decides nothing (`OrderFactory.createOrder(cart)`, which reads the clock inside →
    `OrderFactory.createOrder(cart, generated)`, beside the effect that gives `generated`).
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
