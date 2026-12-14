---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: symbols

Files: [naming.md](naming.md). Events: [naming-messages.md](naming-messages.md). Groups of functions:
[naming-groups.md](naming-groups.md). Whether a name passes: [name-and-body.md](name-and-body.md).

## Symbols

### type-names
- **Subject:** a type's name.
- **Requirement:** `PascalCase` `<Name><Role>`: `<Model><Problem>Error`, a port's
  `<Port><Problem>Error` ([error-classes.md](../effect/error-classes.md#errors-flat-and-declared)),
  `<Model>Service` (`<Aspect><Model>Service` composed over it) or, for one operation of no model,
  that operation; the last grouping before a handler or use case is `<Verb><Model>Service`, its
  main method `<verb>`, the verb it names, any other named for its own act in the model's words,
  or a facade's `User<Model>Service`, a model's records as their owner sees them; a
  use case is `<Verb><Object>UseCase`, its main method `<verb>`
  ([use-cases.md](use-cases.md#use-case-is-a-service)).
- **Purpose:** the role in a name says what kind of unit a caller holds.

### method-argument-types-from-the-model
- **Subject:** the type of an object a domain service's method takes.
- **Requirement:** it is built from its model's fields: new or changed fields are a variant
  (`typeof Order.jsonCreate.Type`, `typeof Order.jsonUpdate.Type`), a where the service's one
  `<Model>Where` (a `Pick` of the model), which a method narrows in place
  (`SetRequired<OrderWhere, 'customerId'>`, a `Pick`). Only what neither gives is a type of its
  own, `<Model><Method>` with the argument's role when the method takes two (`OrderCreate`,
  `OrderUpdateWhere`). Each is declared in the file of the service whose method takes it, never
  in the model's file, which holds the model, its schemas, values and errors.
- **Purpose:** the model's field list stays the one author of every shape a method takes, and the
  model's file says what the concept is, not how a service is called.

### verb-marks-the-kind-of-work
- **Subject:** a function's name.
- **Requirement:** verb-first, and the verb marks the kind of work, by the list below.
- **Purpose:** a reader tells a pure function, a write and a read apart by the verb alone.

- `create<Thing>`: a factory that takes dependencies and assembles them, or a write that takes
  a new record's fields and stores it (a domain service's `create`, a use case's step over it);
- `layer<Variant>`: a static building one variant of a service's `Layer`; a `Layer` that runs
  work is named for it, and so is a program a variant's host runs (`<work><Variant>`), never
  `run`, the word of the runners that take it (`runMain`, Alchemy's `runProcess`);
- `build` / `ensure`: a pure function that derives a value or guards an invariant; a pure
  transition, a static of `<Model>Move`, is named for the move, as a verb (`start`, `complete`,
  `fail`), which wins over this list;
- `diff`: a pure comparison of the wanted records with the stored ones, `diff(wanted, stored)`,
  returning what to create and what to update;
- `generate`: an impure function that makes a fresh value; `is` / `has`: a predicate;
- `getOne` / `getMany`: a domain service's read over a `where`, returning the records or their
  `*NotFoundError`; `get<Payload>` a payload a record's store holds (its bytes), or its
  `*NotFoundError`; `delete<Payload>` that payload's removal, the record's left to its owner;
- `list`: a domain service's read with no `where`, of every record or of those a user browses;
- `select<One|Many>` / `insert` / `update` / `delete`: a repository's; `update` never creates;
- `rename`: a write of one field named for its intent, as a move is named for the move.

### constant-names
- **Subject:** any other constant.
- **Requirement:** `camelCase`, `as const` for literal objects and arrays; a `Layer` constant is
  `PascalCase`: `<Service><Variant>` for one service declared elsewhere, `<Owner><What>Layer` for
  one that merges several (`<App>RoutesLayer`). A layer read once is written where it is read,
  but a Lambda's `<App>AppLambda` ([layers.md](../effect/layers.md#layer-variant-is-a-static)).
- **Purpose:** a `Layer` reads as the service it provides, a value as a value.

### test-layer-is-a-layer-test-static
- **Subject:** a test-only layer.
- **Requirement:** a service's double is `static readonly layerTest` on its class, a function
  `layerTest(…)` when it takes options, a second one `layerTest<Variant>`. A layer no one class
  owns, a model's real services over doubles, is a constant `<Model>Test`
  (`layer<Model>Test(…)`). A stateful fake `<verb><Thing>()` returns `{ <handle>, layer }`; a
  repository's recorder `record<Entity>Writes(…)` returns `{ <handle>, mock }`, as
  `layer<Model>Test` takes a mock of each repository.
- **Purpose:** the double sits with the service it stands in for, under the name the Effect team
  gives a variant: "`layer` for the primary layer and descriptive suffixes for variants (e.g.
  `layerTest`, `layerConfig`)" (`repos/effect/migration/services.md`); `20_layer-tests.ts` in
  `repos/effect/ai-docs/src/09_testing/` shows one.
