---
paths:
  - "**/*.ts"
---

# Naming: groups of functions

Symbols: [naming-symbols.md](naming-symbols.md). A model's rules:
[model-rules.md](../drizzle/model-rules.md).

### exported-function-is-a-static-of-its-group
- **Subject:** an exported function that is not a service, in any folder, `apps/`, `runtime/` and
  `scripts/` included.
- **Requirement:** a static of a class named for its meaning (`<Group>.<verb>`:
  `OrderFilter.encode`, `OrderLabel.build`), a group of one member included. Search the folder for
  a group of that meaning before adding one. A layer is a static on the class it provides
  (`layer<Variant>`); a library client's layer is a static on our class built over it
  (`<Client>.layerClientFrom<Source>`); an app's layers are statics of `<App>App`.
- **Applicability:** a helper one flow uses stays unexported beside it; test support stays
  functions; a factory returning the class a caller extends (`class <Name> extends
  <Template>(id, …)`) stays a function; a layer for a port declared elsewhere, a middleware's
  layer and a Lambda's `<App>AppLambda` stay constants
  ([layers.md](../effect/layers.md#layer-variant-is-a-static)); a model's rules sit in its
  kind's group, never on the model.
- **Purpose:** a reader finds every operation of one meaning under one name, in any folder, and
  `scripts/` and `runtime/` read as `application/` does.

```diff
- export const buildOrderLabel = (order: OrderFields) => …   // found only by search
+ export class OrderLabel { static readonly build = (order: OrderFields) => … }
- export const OrderClientFromUrl = PgClient.layerConfig(…)   // a library's class takes no static
+ class OrderDatabase { static readonly layerClientFromUrl = (url: Config.Config<…>) => … }
```

### static-called-by-class-name
- **Subject:** a static that calls another.
- **Requirement:** by its class's name, never `this`.
- **Purpose:** `this` in a static is the class only when called on it, so one held as a value (a
  table's row, `{ move: <Group>.<rule> }`) runs only when it names the class.
