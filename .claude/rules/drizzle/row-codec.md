---
paths:
  - "application/*/*/domain/**"
  - "application/*/*/services/**"
---

# Models: a service codes its rows through `RowCodec`

The model and its variants: [models.md](models.md).

### rows-through-row-codec
- **Subject:** how a service codes its rows.
- **Requirement:** through `RowCodec` of `@app-template/packages/schema` alone, its statics
  taking the model: `decodeOne`/`decodeMany` a read's rows, `makeInsert`/`makeUpdate` a write,
  the variant's `makeEffect` and its encode in one call; never `SchemaCodec`'s `encode` or
  `decode` at the call, nor a codec static on the model. It hands `row` to the repository and
  returns `new <Model>(…)` over `set`; never `new <Model>(…)` with an id or a time made by hand
  (`DateTime.now`, a generator of its own). `makeUpdate`'s `set` and `row` hold the input's
  fields and the keys the variant renews (`updatedAt`), moved to now whatever the input holds.
- **Applicability:** a totals read returns its read model, a `Schema.Class` no table holds, built
  by its constructor over the repository's row (`new <Model>Totals(row)`), as
  [repositories.md › one-shape-per-entity](repositories.md#one-shape-per-entity) allows.
- **Purpose:** the variant makes the id and the times, so a create reads as build, encode, insert
  and no service makes one itself
  ([decision](../../../docs/knowledge/decisions.md#models-with-variants)).

```ts
const { set, row } = yield* RowCodec.makeInsert(Order)({ customerId })
const found = yield* orders
  .selectOne(Where.encode(where))
  .pipe(Effect.flatMap((row) => RowCodec.decodeOne(Order)(row)))
```

### update-passes-changed-fields
- **Subject:** what an update passes.
- **Requirement:** the fields it changes.
- **Applicability:** a record as read writes every column, and then goes under a `where` on the
  field each rival write moves (a status).
- **Purpose:** a column a rival changed between the read and the write keeps its value.

```diff
- yield* RowCodec.makeUpdate(Order)({ ...order, note })         // every column: a rival's lost
+ yield* RowCodec.makeUpdate(Order)({ id: order.id, note })     // `note` and the time alone
```
