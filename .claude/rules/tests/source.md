---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Tests from the source: a failing test with each change, a red test read first

### behaviour-lands-with-its-failing-test
- **Subject:** a change of source that alters behaviour: the fix of a bug, or a new behaviour.
- **Requirement:** it lands in the same change as a test that fails without it and passes with it.
- **Applicability:** every change of behaviour, planned in the source or in a test. A change of
  wording, docs, configuration or structure that alters no behaviour owes no new test, and the
  tests it keeps stay green. A change to a check that refuses code is proven by a probe, not by a
  test. A change of a developer's tool (a script, a tool's configuration) whose break ends in an
  error, or loses and exposes none of unsaved work, a deployed environment and a secret, owes no
  test. Where the test sits and which case it is are not covered here.
- **Purpose:** the failing test proves the change does what it claims, and if the bug comes back or
  the behaviour is lost, a test breaks.
- **Tier:** strict.

### red-test-questions-the-code-first
- **Subject:** a test that a change turns red (it passed before, and fails after the change or would
  if left as it was), and what is edited to turn it green.
- **Requirement:** the cause is found before the code or the test is edited, and the test is held
  right until it is shown wrong.
  - Where the code broke the requirement the case checks, the code is fixed and the test stays: a
    change drops an order's discount, and `the expected total edited from 90 to 100` →
    `the discount restored, the expected 90 kept`.
  - The test (an assertion, an expected value, its setup or a double, a skip, its removal) is edited
    only where what the change was asked to do, or a rule it follows, alters that requirement, or
    where the test is shown wrong: it misstates its requirement, or checks none.
  - The change's message names each case so edited and which of these two reasons held, a wrong
    test with what showed it wrong.
- **Applicability:** a test the code once satisfied. Outside it are a test written to fail first,
  one marked as expected to fail and made plain by its code included; a case removed with the dead
  code it tested, or moved to the unit that now holds its rule; and an edit that leaves what each
  case checks as it was (a rename, a moved path, an argument a signature now takes):
  `order.total` → `order.amount` over the same expected 90, never over a new one.
- **Purpose:** a test edited until it passes stays green over the bug it had just caught.
- **Tier:** strict; form: what the change's message names.
