---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: symbols

Files: [naming.md](naming.md). Events: [naming-messages.md](naming-messages.md). Groups of
functions: [naming-groups.md](naming-groups.md). A function's verb: [naming-verbs.md](naming-verbs.md).
Whether a name passes: [name-and-body.md](name-and-body.md).

## Symbols

### type-names
- **Subject:** a type's name.
- **Requirement:** `PascalCase` `<Name><Role>`: `<Model><Problem>Error`, a port's
  `<Port><Problem>Error` ([error-classes.md](../effect/error-classes.md#errors-flat-and-declared)),
  a module's service by
  [service-roles.md › service-named-by-its-role](service-roles.md#service-named-by-its-role); a use
  case is `<Verb><Object>UseCase`, its main method `<verb>`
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
- **Applicability:** an `<Actor><Root>Controller` declares one `<Actor><Model>Where` per model it
  serves, a `Pick` of the model, never of a store's where: it is the module's published type, so
  a store's filter changes without reaching the entry's readers.
- **Purpose:** the model's field list stays the one author of every shape a method takes, and the
  model's file says what the concept is, not how a service is called.

### constant-names
- **Subject:** any other constant.
- **Requirement:** `camelCase`, `as const` for literal objects and arrays; a `Layer` constant is
  `PascalCase`: `<Service><Variant>` for one service declared elsewhere, `<Owner><What>Layer` for
  one that merges several (`<App>RoutesLayer`). A layer read once is written where it is read,
  but a Lambda's `<App>AppLambda` ([layers.md](../effect/layers.md#layer-variant-is-a-static)).
- **Purpose:** a `Layer` reads as the service it provides, a value as a value.

### class-fixed-value-is-a-static
- **Subject:** a fixed value one class of its file reads.
- **Requirement:** when that class alone reads it, it is the class's `static readonly` in
  `camelCase`, read as `<Class>.<name>`; one a module function, two classes or another file
  reads stays a module `const`.
- **Applicability:** a test is no reader: it may keep its own copy of the expected value, as it
  states the expected output. A list or a lookup table stays a `const`, and so does a value a
  `Context.Service`'s `make` reads: tsc refuses the class read in its own base expression.
- **Purpose:** the value sits with the rules that read it, and its reader is found at the class.

```diff
- const maxLines = 50 // read only by OrderPolicy
+ class OrderPolicy { static readonly maxLines = 50 }   // read as OrderPolicy.maxLines
```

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
