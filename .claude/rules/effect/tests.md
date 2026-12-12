---
paths:
  - "**/__tests__/**"
  - "**/__e2e__/**"
  - "apps/e2e/**"
---

# Effect: tests

Where each kind of test and its support live, and what a test may import:
[tooling.md › Tests](../../../docs/knowledge/tooling.md#tests). Test support, resources and
time: [test-support.md](test-support.md); writing one: [test-writing.md](test-writing.md).

## What to test

### test-our-code
- **Subject:** what a test checks.
- **Requirement:** our code: a rule, a query, a race, a rollback, a retry, an interrupt. Never
  the framework or a library (Effect, Drizzle, vitest, the HTTP builder), AWS or floci, what a
  type guarantees, or test support itself (a fake, a test layer).
- **Purpose:** a test of what others guarantee fails only when they change, never when we do.

### rule-once-at-its-lowest-seam
- **Subject:** where a rule is tested.
- **Requirement:** once, at the lowest seam that owns it: a pure domain function before a domain
  service, a domain service before a use case, a use case before a handler. A handler test checks
  only what its app adds: a status, a cookie, the shape on the wire; a queue message's, how its
  handling ends and what it logs.
- **Purpose:** a rule's change breaks one test, at the unit that holds the rule.

### never-assert-the-undefined
- **Subject:** what the code leaves undefined, such as the order of rows with equal timestamps.
- **Requirement:** never assert it.
- **Purpose:** such a test passes or fails by chance.

## Unit and e2e

### unit-test-over-mocked-repositories
- **Subject:** a unit test.
- **Requirement:** it runs the real services and their callers (a handler, a use case), each by its
  `layerNoDeps`, over a mock of each repository, `Layer.mock(<Name>Repository, { … })`, giving only
  the methods its flow may call (any other dies with `UnimplementedError`), and over the leaves a
  case may double, each defaulting to `Layer.mock(<Leaf>, {})`, the transaction to its test layer
  ([naming-symbols.md](../design/naming-symbols.md#test-layer-is-a-layer-test-static)),
  until a case passes a fake. It reaches no store and asserts the row or the `set` and `where` a
  write was handed, never a read back. A use case's unit test checks the order of its steps and the
  events it sends, not the rules.
- **Purpose:** the behaviour runs over mocks of the stores, and a call the flow should not make
  dies in the test.

### mock-a-leaf-only
- **Subject:** what a test mocks, and where the database's behaviour is tested.
- **Requirement:** mock a leaf only, a repository or a leaf service (an assistant, an event's
  queue). What the database accepts, refuses, races or rolls back has its case on the
  repository's e2e or through the api, never a unit test
  ([database.md › Tests](../../../docs/knowledge/database.md#tests)).
- **Purpose:** a `layer`, which provides its own dependencies, ignores a double given from
  outside, and the transaction's test layer takes nothing back.

### e2e-proves-an-adapter-or-a-flow
- **Subject:** an e2e test.
- **Requirement:** it proves an adapter on the e2e run's floci, or a flow through the api, never
  a call of the use case. Atomicity: the database refuses one write (a constraint the test adds)
  and no row is kept and no event sent. A race sends rival requests with
  `Effect.all(…, { concurrency: 'unbounded' })` and asserts an outcome that holds whichever wins;
  a probe that removes the guard turns it red.
- **Purpose:** the real store is what refuses, races and rolls back, so only a run on it proves
  them.

### app-layer-ends-in-fresh
- **Subject:** an app's layer in a test.
- **Requirement:** it ends in `Layer.fresh` (`repos/effect/migration/layer-memoization.md`); its
  clients go in past it: `<App>Test.pipe(Layer.fresh, Layer.provideMerge(<Client>Test))`.
- **Purpose:** the app shares no layer with the test's, while app and test use the same clients.
