---
paths:
  - "domain/**/*.ts"
  - "application/core/modules/**/*.ts"
  - "apps/**/*.ts"
  - "application/ui/**/*.ts"
  - "application/core/queues/**/*.ts"
  - "application/core/kernel/data/**/*.ts"
  - "scripts/**/*.ts"
---

# Arguments: shapes from the model

### argument-shapes-derive-from-the-model
- **Subject:** the type of an object that a module's service, use case, actor's unit or repository
  takes, and the literal its caller writes. A record key is a field that names the records a
  question is about.
- **Requirement:** the type is derived from the model's own field declarations.
  - New or changed fields: a pick of the model's fields, the whole record among them; a domain
    function's result as it is typed.
  - A filter holds model values alone (a branded id, an optional value, a list, a range), picked
    from the model whose records the method reads and keyed by that model's own id where it reads
    one record: `Pick<OrderLine, 'customerId' | 'orderId'>` to read the order →
    `Pick<Order, 'customerId' | 'id'>`. Its record key is required, so no filter matches every
    record; the user the records belong to is required on a type that only that user's calls
    take. A value that filters nothing (a text to store, a page) is an argument of its own.
  - Names: the repository's `<Model>Where` for one record, `<Models>Where` for many,
    `<Model><Method>Where` where a method needs another (`OrderCountWhere`); an actor's unit's or
    a service's `<Aspect><Model>Where`, `<Aspect><Models>Where` for a read of many
    (`CustomerOrdersWhere`), its `<Aspect>` the actor or aspect its class adds to the model's
    name; a use case's `<Verb><Object>Where` (`CancelOrderWhere`). What a repository's
    insert takes is `<Model>Insert`, the model less the relations a read alone fills; what an
    update states beyond the record it is handed `<Model>UpdateWhere`; an actor's unit's fields
    `<Aspect><Model>Fields`. Only what no derivation gives is a type of its own, named as that
    unit's filter is, with the method in place of `Where` (`OrderCreate`).
  - Each such type is declared in the file of the unit that takes it, never in the model's file.
  - A caller writes the filter as a literal of the fields it filters by, never as a whole record
    passed in, nor as the filter it was itself given, which may be one (`orders.getOne(where)` →
    `orders.getOne({ customerId: where.customerId, id: where.id })`). An update and a delete take
    the record itself, never a filter in its place: each reads the record's key off it.
- **Applicability:** the methods of those units.
  - A question over every user's records (a total across the whole system) has no record key: its
    filter requires the bound that narrows it (a lower time) in the key's place, so it still
    matches no more than that bound selects.
  - A filter of a unit that faces an actor is picked from the model, never from the repository's
    filter.
  - A shape a domain function makes or takes is a domain value: declared in its model's file where
    two or more groups make it, or a group and an adapter share it (`OrderTotals`, built by
    `OrderPrice` and `OrderDiscount`, in the order's model file), else in the file of the group
    it serves, from which any other reader imports it.
  - What a repository's where must hold beyond its derivation and its name (a record key or a
    bound), how an omitted narrowing is spelled, and how a filter crosses to storage, are outside
    this rule.
- **Purpose:** the model's field list is the one author of every shape a method takes, and every
  field a filter lists becomes a condition, so a whole record passed in would filter by each of
  its fields. A filter keyed by the record it reads says which record answers a not-found. The
  model's file says what the concept is, not how a unit is called.
- **Tier:** strict: a filter's record key, or over every user's records its bound, and the user on
  a type only that user's calls take are required; a caller passes a filter as a literal, never as
  a whole record; form: the derivation, the type names, the declaring file.
