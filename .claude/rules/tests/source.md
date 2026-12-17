---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Tests from the source: a failing test with each change, test support kept apart

### behaviour-lands-with-its-failing-test
- **Subject:** a change of source that alters behaviour: the fix of a bug, or a new behaviour.
- **Requirement:** it lands in the same change as a test that fails without it and passes with it.
- **Applicability:** every change of behaviour, planned in the source or in a test. A change of
  wording, docs, configuration or structure that alters no behaviour owes no new test, and the
  tests it keeps stay green. A change to a check that refuses code is proven by a probe, not by a
  test. Where the test sits and which case it is are not covered here.
- **Purpose:** the failing test proves the change does what it claims, and if the bug comes back or
  the behaviour is lost, a test breaks.
- **Tier:** strict.

### test-support-stays-in-tests
- **Subject:** an import of test support, in production code or in a unit test.
- **Requirement:** production code imports no test support, and a unit test imports no support
  that needs a backend (a database, a bucket, a queue).
- **Applicability:** every import of test support. Test support may import production code, and a
  test over a real backend may import either kind. A double declared in the file of the unit it
  stands in for, as a variant of that unit's construction, is no test support: production
  carries it unused and imports nothing for it.
- **Purpose:** production loads no test support (its fixtures, its harnesses, what they import),
  and a unit test reaches nothing outside its own run.
- **Tier:** strict.
