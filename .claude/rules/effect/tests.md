---
paths:
  - "**/__tests__/**"
  - "**/__e2e__/**"
  - "apps/e2e/**"
  - "packages/testing/**"
---

# Effect: tests

Where each kind of test and its support live, and what a test may import:
[tooling.md › Tests](../../../docs/knowledge/tooling.md#tests). Test support, resources and
time: [test-support.md](test-support.md); writing one: [test-writing.md](test-writing.md); its
fixtures: [test-fixtures.md](test-fixtures.md); a unit test's doubles:
[test-doubles.md](test-doubles.md). Why, and which kind of test each seam gets:
[testing.md](../../../docs/knowledge/testing.md).

## What to test

### test-our-code
- **Subject:** what a test checks.
- **Requirement:** a requirement or a rule of the business, and the edge cases of each: what the
  user or the owner asked for, a rule a model or a service applies, and the case at its boundary
  (a limit reached, a race, a rollback, a retry, an interrupt). Never the framework or a library
  (Effect, Drizzle, vitest, the HTTP builder), AWS or floci, what a type guarantees (no case of
  `@ts-expect-error` lines alone), test support itself, nor code restated (a wiring, a mapping
  field by field, a constant, a log's text).
- **Purpose:** a test of what others guarantee, or of code restated, fails only when they or the
  code's shape change, never when a requirement breaks.

### rule-once-at-its-lowest-seam
- **Subject:** where a rule is tested.
- **Requirement:** once, at the lowest seam that owns it: a pure domain function before a domain
  service, a domain service before a use case, a use case before a handler. A handler test checks
  only what its app adds: a status, a cookie, the shape on the wire; a queue message's, how its
  handling ends and what it logs.
- **Purpose:** a rule's change breaks one test, at the unit that holds the rule
  ([why](../../../docs/knowledge/decisions.md#a-rule-tested-once-at-its-lowest-seam)).

### bug-fix-lands-with-its-failing-test
- **Subject:** the fix of a bug.
- **Requirement:** it lands with a test that fails without it, at the lowest seam that owns the
  broken rule ([rule-once-at-its-lowest-seam](#rule-once-at-its-lowest-seam)); an e2e case only
  for atomicity, a race or the code over a database or a bucket.
- **Purpose:** the failing test proves the fix, and the bug's return breaks the unit that holds
  the rule.

### never-assert-the-undefined
- **Subject:** what the code leaves undefined, such as the order of rows with equal timestamps.
- **Requirement:** never assert it.
- **Purpose:** such a test passes or fails by chance.

### no-retry-of-a-failing-test
- **Subject:** a test that fails at random.
- **Requirement:** never retried (`flakyTest` of `@effect/vitest`, a `retry` in vitest's config):
  its cause, a race or an undefined order asserted, is found and fixed.
- **Purpose:** a retry lets the race pass unseen; `flakyTest` reruns a failure up to ten times
  ([refused](../../../docs/knowledge/roadmap.md#from-test-organisation)).

## Unit and e2e

A unit test runs over doubles of the leaves alone: [test-doubles.md](test-doubles.md).

### e2e-proves-a-backend-or-a-flow
- **Subject:** an e2e test.
- **Requirement:** it proves the code over a database, a bucket or a queue (a repository, the S3 or
  SQS layer) on the e2e run's floci, or a flow through the api, never a call of the use case; a
  service over a library's client is a unit test at its library seam
  ([test-doubles.md](test-doubles.md#double-chosen-by-first-yes)). Atomicity: the database
  refuses one write (a constraint the test adds) and no row is kept and no event sent. A race
  sends rival requests with `Effect.all(…, { concurrency: 'unbounded' })` and asserts an outcome
  that holds whichever wins; a probe that removes the guard turns it red.
- **Purpose:** the real database, bucket or queue is what refuses, races and rolls back, so only
  a run on it proves them.

### app-layer-ends-in-fresh
- **Subject:** an app's layer in a test.
- **Requirement:** it ends in `Layer.fresh` (`repos/effect/migration/layer-memoization.md`); its
  clients go in past it: `<App>Test.pipe(Layer.fresh, Layer.provideMerge(<Client>Test))`.
- **Purpose:** the app shares no layer with the test's, while app and test use the same clients.
