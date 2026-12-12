---
paths:
  - "**/__tests__/**"
  - "**/__e2e__/**"
  - "apps/e2e/**"
  - "packages/testing/**"
---

# Effect: fixtures

What to test: [tests.md](tests.md); writing a test: [test-writing.md](test-writing.md).

## Fixtures

### fixture-builds-the-model
- **Subject:** a model fixture, and a test that decodes a model.
- **Requirement:** a fixture builds the model with `DateTime` values and ids as
  `<Model>Id.make('<uuid>')`; a test that decodes a model passes its row's values (`null`, a
  `Date`).
- **Purpose:** a model's encoded side is its row.

### fixture-variant-is-a-spread
- **Subject:** a variant of a fixture.
- **Requirement:** a test spreads the area's default and overrides only the fields its case is
  about (`new <Model>({ ...<default>, <field> })`); a variant two files give one meaning moves
  into the area's fixture file, once, and one a single file uses stays that file's constant.
- **Purpose:** a fact has one definition, and a case states only what it is about.

```diff
- const shipped = new Order({ id: OrderId.make('…'), lines, placedAt, status: 'shipped' }) // restates every field
+ const shipped = new Order({ ...order, status: 'shipped' })
```
