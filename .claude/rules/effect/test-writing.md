---
paths:
  - "**/__tests__/**"
  - "**/__e2e__/**"
  - "apps/e2e/**"
---

# Effect: writing a test

What to test: [tests.md](tests.md).

## Writing a test

### effect-vitest
- **Subject:** the test runner's API.
- **Requirement:** use `@effect/vitest`: `it.effect`, `Effect.flip` to inspect a failure, its
  `assert`.
- **Purpose:** an effect runs under the test services, and a failure is read as a value.

### test-returns-its-effect
- **Subject:** how a test runs its effect.
- **Requirement:** the effect is what `it.effect` or `it.live` returns: never `Effect.runSync` in
  a unit test, and never an `Effect.scoped` wrapped around the body.
- **Purpose:** `it.effect` and `it.live` provide and close a `Scope` themselves
  (`repos/effect/.agents/skills/test-development/runtime.md`).

### failure-compared-whole
- **Subject:** an assertion on a failure.
- **Requirement:** compare it whole with
  `assertSchemaEquals(<Module>Error, error, new <Module>Error({ reason: new <Reason>({ … }) }))`
  from `@app-template/packages/testing` (`Schema.Array(<Class>)` for a list); a
  `Data.TaggedError`, which has no schema, by `assert.instanceOf` and its fields (`Struct.pick`).
  Never `Equal.equals` (`assertEquals`) on errors, nor `assert.deepStrictEqual`.
- **Purpose:** `Equal.equals` on errors fails at random under Bun, and `assert.deepStrictEqual`
  judges an `Error` by its message alone.

### fixture-builds-the-model
- **Subject:** a model fixture, and a test that decodes a model.
- **Requirement:** a fixture builds the model with `DateTime` values and ids as
  `<Model>Id.make('<uuid>')`; a test that decodes a model passes its row's values (`null`, a
  `Date`).
- **Purpose:** a model's encoded side is its row.

### cases-run-with-it-each
- **Subject:** the cases of one rule.
- **Requirement:** `it.each` over objects (a name template over `$field`), `it.effect.each` when a
  case is an effect, never a `for` loop around `it` or a lookup by key.
- **Purpose:** each case is a test with its own name in the report.

### property-test-is-it-effect-prop
- **Subject:** a property test, a rule checked over generated inputs.
- **Requirement:** `it.effect.prop` when its check is an effect, `it.prop` when it is
  synchronous, its inputs given as Schemas or Arbitraries.
- **Purpose:** `it.prop` rejects a callback that returns an Effect, and a falsified property
  shrinks to a smaller failing input, an effect's failure included
  (`repos/effect/packages/vitest/README.md`).

### log-test-asserts-the-level
- **Subject:** a test of logging.
- **Requirement:** it asserts the level with the message.
- **Purpose:** a message logged at the wrong level reaches the wrong reader.

### config-from-config-provider
- **Subject:** a test's configuration.
- **Requirement:** a value the code takes is passed as the layer's argument, or a
  `Context.Reference` provided; a `Config` the test reads itself comes from
  `ConfigProvider.fromUnknown({ … })`
  ([tooling.md › Environment](../../../docs/knowledge/tooling.md#environment)).
- **Purpose:** a test never needs `.env`.
