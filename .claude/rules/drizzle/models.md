---
paths:
  - "application/*/domain/**"
  - "application/*/services/**"
---

# Models: one field list, a variant per use

A model's rules: [model-rules.md](model-rules.md); how a service codes its rows:
[row-codec.md](row-codec.md).
Decision: [Models with variants](../../../docs/knowledge/decisions.md#models-with-variants).

### model-class-with-variants
- **Subject:** a domain model.
- **Requirement:** of a stored record, a `Model.Class` of `effect/schema`; of one no store holds,
  a `Schema.Class`.
- **Purpose:** one field list states each use once: the class is what a read decodes,
  `<Model>.insert` and `<Model>.update` what a write encodes, `<Model>.json` what the api serves.

```ts
export class Order extends Model.Class<Order>('Order')({
  id: Model.UuidV7Insert(OrderId),
  customerId: CustomerId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  status: OrderStatus.pipe(Schema.withConstructorDefault(Effect.succeed('placed' as const))),
  note: Schema.OptionFromNullOr(Schema.String),
  createdAt: Model.DateTimeInsertFromDate,
  updatedAt: Model.DateTimeUpdateFromDate,
  shipment: Schema.OptionFromNullOr(Shipment).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.FieldOnly(['select']),
  ),
}) {}
```

### unstable-model-api-checked-at-upgrade
- **Subject:** `Model` and `VariantSchema`, which are `@stability unstable`.
- **Requirement:** at an Effect upgrade, check each name used against the vendored module
  ([effect/core.md](../effect/core.md)).
- **Purpose:** a release may change an unstable module.

### id-and-times-by-variant
- **Subject:** a model's id and its times.
- **Requirement:** the variants' defaults: `Model.UuidV7Insert(<Model>Id)`,
  `Model.DateTimeInsertFromDate` (created), `Model.DateTimeUpdateFromDate` (updated). No rule
  compares the two times.
- **Purpose:** each time is its own read of the clock, so a new record's two may differ.

### field-written-once
- **Subject:** a field written once by the insert (an owner, a parent, a kind), and one no client
  may see.
- **Requirement:** the first is `<Schema>.pipe(Model.FieldExcept(['update', 'jsonUpdate']))`,
  inline, with no local alias, whether or not the model is updated today; the second is
  `Model.Sensitive`.
- **Purpose:** the field's declaration says whether an update may set it and whether it reaches
  the wire, so no write or wire shape repeats it.

### record-of-another-table
- **Subject:** a record another table holds, read with the model.
- **Requirement:** a field of the select variant alone (`Model.FieldOnly(['select'])`, defaulted
  so a new record builds without it); the API contract adds its wire shape
  (`application/CLAUDE.md`).
- **Purpose:** no write encodes it and no json variant carries it.
