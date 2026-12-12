---
paths:
  - "**/__tests__/**"
  - "**/__e2e__/**"
  - "apps/e2e/**"
  - "packages/testing/**"
---

# Effect: writing a test

What to test: [tests.md](tests.md). Fixtures: [test-fixtures.md](test-fixtures.md).

## Writing a test

### test-file-reads-top-down
- **Subject:** the order of a test file and of a test's body.
- **Requirement:** the file reads imports, this file's constants and fixture variants, one
  `<flow>` effect that runs the unit under test over a case's doubles, then a `describe` per
  method. A body is given, when (one call), then, a blank line between them; an assertion
  compares named values, never a bare tuple a comment explains. No `beforeEach` or `afterEach`.
- **Applicability:** an `afterEach` that undoes a global stub alone
  ([test-doubles.md](test-doubles.md#global-stub-only-where-no-seam-reads)).
- **Purpose:** a reader meets each name before its use, and sees in a case's body alone what it
  sets, does and checks.

```diff
- assert.deepStrictEqual(counts, [[1, 0], [1, 1]])  // what each number counts, only a comment says
+ assert.deepStrictEqual(counts, [{ orders: 1, lines: 0 }, { orders: 1, lines: 1 }])
```

### effect-vitest
- **Subject:** the test runner's API.
- **Requirement:** `@effect/vitest`: `it.effect`, `Effect.flip` to inspect a failure, its `assert`.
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
  `assertSchemaEquals(<Model><Problem>Error, error, new <Model><Problem>Error({ … }))`
  from `@app-template/packages/testing` (`Schema.Array(<Class>)` for a list); a
  `Data.TaggedError`, which has no schema, by `assert.instanceOf` and its fields (`Struct.pick`).
  Never `Equal.equals` (`assertEquals`) on errors, nor `assert.deepStrictEqual`.
- **Applicability:** a failure a double returned and the unit passes on unchanged is compared
  by reference: `assert.strictEqual(error, <fixture>)`.
- **Purpose:** `Equal.equals` on errors fails at random under Bun, and `assert.deepStrictEqual`
  judges an `Error` by its message alone.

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
