---
paths:
  - "application/*/domain/**"
  - "application/*/services/**"
---

# Models: their rules in groups beside them

The model itself: [models.md](models.md).
Decision: [Rules as pure functions](../../../docs/knowledge/decisions.md#rules-as-pure-functions).

### rules-in-groups-beside-the-model
- **Subject:** where a model's rules live.
- **Requirement:** a model holds no member: its rules are statics of a class per kind beside it,
  one file each (`order-policy.ts`): `<Model>Policy` the checks (`ensure<Rule>`, failing or
  passing, writing nothing, `Effect.fnUntraced`, no span; `is<Rule>` where a flow only branches
  on it), `<Model>Move` the status moves (`<verb>`, returning the record's next state,
  `Effect.fn('<Model>Move.<verb>')`), `<Model>State` what the record's values say of it (`build`,
  `is<Value>`), `<Model><Value>` a value built from the model's for one use (`build`,
  `OrderLabel.build(order)`). A model imports no group.
- **Purpose:** the model stays its fields, variants and codecs, and a group names the kind of a
  rule at its call, so a reader tells a check from a move by the class alone.

### static-called-by-class-name
- **Subject:** a static that calls another.
- **Requirement:** by its class's name, never `this`.
- **Purpose:** `this` in a static is the class only when called on it, so one held as a value (a
  table's row, `{ move: <Group>.<rule> }`) runs only when it names the class.

### rule-typed-over-its-fields
- **Subject:** the type a rule takes.
- **Requirement:** the fields it reads, never the class: a check or a value takes a `Pick` of its
  fields, a check that returns it generic, a move `<Model>Fields`.
- **Purpose:** a plain struct (a variant, another module's shape, a spread) passes.

```ts
export type OrderFields = Schema.Struct.Type<typeof Order.fields>     // in order.model.ts
export class OrderMove {                                              // order-move.ts
  static readonly ship = Effect.fn('OrderMove.ship')((order: OrderFields) => …) // a new Order
}
```
