---
paths:
  - "application/**/__tests__/**"
  - "apps/**/__tests__/**"
  - "kernel/**/__tests__/**"
  - "packages/**/__tests__/**"
  - "runtime/**/__tests__/**"
  - "scripts/**/__tests__/**"
  - "application/**/__e2e__/**"
  - "kernel/**/__e2e__/**"
  - "packages/**/__e2e__/**"
  - "apps/e2e/**"
  - "packages/testing/**"
---

# Tests of Effect code: an effect per case, a double as a layer, comparators

### effect-test-is-an-effect
- **Subject:** a test case of Effect code.
- **Requirement:** the case returns an effect to `@effect/vitest`:
  - `it.effect`, whose `TestClock` starts at 0; the live clock (`it.live`, or a shared
    `layer(…, { excludeTestServices: true })`) only for a case about time moving or a case over
    the whole assembled application; `it.effect.each` for a table of cases; `it.effect.prop` for
    a property;
  - the effect reads its services from the context (`const orders = yield* OrderRepository`) under
    the `Layer`s the case provides;
  - a value the code takes comes as a `Layer`'s argument or a provided `Context.Reference`; a value
    read through `Config` comes from `ConfigProvider.fromUnknown({ … })` provided to the case;
  - a failure or a defect the case checks is read as a value inside the case: by `Effect.flip`,
    by `Effect.exit`, or by a catch into a success.

  The case never runs the effect itself (`Effect.runSync`, `Effect.runPromise`) and never wraps
  its body in `Effect.scoped`.
- **Applicability:** Effect 4 code under Vitest 5 with `@effect/vitest`. A test of a synchronous
  function uses `it`, `it.each` and `it.prop`. A case over the whole assembled application is one
  that builds the application's processes or its whole `Layer`, whatever it asserts.
- **Purpose:**
  - the runner provides the test services and a fresh `Scope` for each case and closes that scope,
    so a resource acquired in the body is released with the case;
  - the test reaches its services and settings the way the program does;
  - a failure left in the error channel fails the case before its assertions run, so one the case
    checks is turned into a value first;
  - under `TestClock` a wait (a sleep, a timeout, a poll's interval) ends only when the case moves
    the clock, so the assembled application's own waits, which the case does not place, need the
    live clock;
  - a synchronous `it.prop` callback must return a boolean or nothing.
- **Tier:** form.

### effect-double-is-a-layer
- **Subject:** a double in a test of Effect services.
- **Requirement:** the double is a `Layer` of the service it replaces:
  `Layer.mock(OrderRepository, { … })` (`Layer.mock(OrderRepository, {})` when the case calls
  none of its methods), or a recorder that keeps its calls in a `Ref`. It is given to the unit
  under test, and to each unit of its module that runs for real, each built by its open
  construction (the `Layer` that leaves its dependencies open, `layerNoDeps` in Effect's naming).
- **Applicability:** Effect 4 services that declare a `Layer` with their dependencies open beside
  the one that provides them. A `Layer` that provides its own dependencies is not the one a unit
  test builds; a test over a real backend may build it where it leaves the doubled service open. A
  logger a case installs to capture the lines it asserts is no double: the runtime, not the unit,
  hands it the lines, and the case reads them as plain data.
- **Purpose:**
  - `Layer.mock` makes each method it is not given die with `UnimplementedError`, so a call the
    flow should not make fails the case;
  - a `Layer` that provides its own dependencies ignores a double given from outside;
  - every recorder takes one form, read with `yield*` like any other value the case reads.
- **Tier:** strict: a double reaches the units under test through their open construction; form:
  `Layer.mock` or a recorder in a `Ref`.

### effect-app-layer-fresh-in-a-test
- **Subject:** an application's whole `Layer`, built in a test that also builds some of the same
  `Layer`s (a database's client, an SDK's client).
- **Requirement:** the application's `Layer` is made `Layer.fresh`, and the clients it shares with
  the test are provided past it: `ShopApp.pipe(Layer.fresh, Layer.provideMerge(ShopClients))`.
- **Applicability:** Effect 4, where a nested `Effect.provide` reuses a `Layer` an enclosing
  `Effect.provide` already built. A test that builds no application `Layer` needs none.
- **Purpose:** without it, the application reuses the instances the test built; with it, the two
  share only the clients given past it.
- **Tier:** strict.

### effect-test-comparators
- **Subject:** the comparator an Effect test's assertion uses for a failure, a row read back from
  storage, a model or plain data.
- **Requirement:**
  - an error of a `Schema` class: the actual and the expected encoded through the error's schema,
    the encoded forms compared by `assert.deepStrictEqual` (`Schema.Array(OrderNotFoundError)` for
    a list);
  - a `Data.TaggedError`: `assert.instanceOf`, then the fields the assertion compares, as plain
    data: `assert.strictEqual` on one field, `assert.deepStrictEqual` on a `Struct.pick` of several
    (`assert.deepStrictEqual(Struct.pick(error, ['id', 'status']), { id, status })`), and
    `assert.strictEqual` on a field `Struct.pick` does not copy (an `Error`'s `message`);
  - a row or rows a storage read or an update returns, in a test over a real backend: the actual and
    the expected encoded through their shape (`Schema.Array(Order)`, `Schema.Option(Order)`),
    compared as an error of a `Schema` class is;
  - a model or plain data built in the test, returned by the unit (over a real backend, the rows of
    a storage read or an update are the item above) or recorded by a double, and a body read off the
    wire, an error's `_tag` in it included, compared to a literal: `assert.deepStrictEqual`, or
    `assert.deepInclude` for the fields a case is about.

  Never `Equal.equals` (`assertEquals`) on an error, `assert.deepStrictEqual` on an `Error`
  itself, or the `_tag` string of an error class the codebase declares outside a body read off
  the wire.
- **Applicability:** Effect 4 tests asserted with Vitest 5's chai `assert`. A library failure's
  own tag for its kind (the reason a driver gives for a refusal) is compared together with every
  part of the failure the code's own declarations decide, never alone. Which parts of a value an
  assertion compares (a failure's text a person reads, or only the kind of an outcome, among
  them), and a failure passed on unchanged, are not covered here.
- **Purpose:**
  - chai's deep equality compares an `Error` by its name, message and code alone, so it passes
    two errors whose fields differ;
  - the runtime may put keys of its own on an `Error` (Bun adds its source position), which an
    encoded form leaves out;
  - `Struct.pick` copies only a value's own enumerable keys, and an `Error`'s `message` is not one;
  - a row and its expected value encoded through one schema differ only where their stored values
    differ;
  - a body read off the wire compared to a literal fails when the schema renames a field its
    callers read, which an expected value encoded through that schema would follow;
  - one comparator per kind of value leaves an implementer and a reviewer no choice to differ on.
- **Tier:** strict: never `assert.deepStrictEqual` on an `Error` itself; form: which comparator
  each kind of value takes.
