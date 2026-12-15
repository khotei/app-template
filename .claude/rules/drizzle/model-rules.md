---
paths:
  - "application/*/*/domain/**"
  - "application/*/*/services/**"
---

# Models: their rules in groups beside them

The model itself: [models.md](models.md).
Decision: [Rules as pure functions](../../../docs/knowledge/decisions.md#rules-as-pure-functions).

### rules-in-groups-beside-the-model
- **Subject:** where a model's rules live.
- **Requirement:** a model holds no member: its rules are statics of a class per kind, one file each
  (`order-policy.ts`), in the model's folder, `domain/<model>/`, or at the domain's root when the
  model entry exports it
  ([modules.md](../design/modules.md#layer-root-holds-what-an-entry-exports)): `<Model>Policy` the
  checks (`ensure<Rule>`, failing or passing, writing nothing, `Effect.fnUntraced`, no span;
  `is<Rule>` where a flow only branches on it), `<Model>Move` the status moves (`<verb>`, returning
  the record's next state, `Effect.fn('<Model>Move.<verb>')`), `<Model>State` what the record's
  values say of it (`build`, `is<Value>`), `<Model><Value>` a value built from the model's for one
  use (`build`, `OrderLabel.build(order)`). A group also holds, as a `static readonly`, a fixed
  value only its rules read
  ([class-fixed-value-is-a-static](../design/naming-symbols.md#class-fixed-value-is-a-static)). A
  model imports no group.
- **Purpose:** the model stays its fields, variants and codecs, and a group names the kind of a
  rule at its call, so a reader tells a check from a move by the class alone.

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
