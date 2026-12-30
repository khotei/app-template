---
paths:
  - "api/**/__tests__/**"
  - "domain/**/__tests__/**"
  - "apps/**/__tests__/**"
  - "application/ui/**/__tests__/**"
  - "application/core/**/__tests__/**"
  - "packages/**/__tests__/**"
  - "runtime/**/__tests__/**"
  - "scripts/**/__tests__/**"
  - "application/core/modules/**/__e2e__/**"
  - "application/core/kernel/**/__e2e__/**"
  - "application/core/packages/**/__e2e__/**"
  - "e2e/**"
  - "packages/testing/**"
---

# Tests: what a unit test doubles, which double, where support lives

### unit-test-doubles-only-its-boundaries
- **Subject:** a unit test, a test that reaches no real backend: what it runs for real and what it
  replaces.
- **Requirement:** it runs the unit, and the units of its own module but those that hold a client,
  for real, and doubles only its boundaries, what the unit reaches but does not own:
  - storage: a repository, the transaction runner;
  - an outside service, through the unit that holds its client, its own module's included (an
    adapter over a language model, a queue's sender, a library's client);
  - a service another module exports.

  A handler's test doubles the services the handler calls.
- **Applicability:** unit tests. Another module's inner units are never doubled; its exported
  service is. A command-line command's test runs the service the command calls for real, over the
  doubles of that service's boundaries, where that service holds no client of its own; one that
  holds a client is doubled as a handler's services are. A test over a real backend is not covered
  here, nor which kind of double a boundary takes. A value a test hands a state's pure function
  (`update`) as its input, a command's result or a child's event, doubles no unit.
- **Purpose:** the unit's real behaviour runs with its real neighbours, the outside cut at the one
  unit that holds its client, and a change inside another module breaks none of this module's
  tests. A doubled inner unit drifts from the real one, so the test stays green over a broken
  module.
- **Tier:** strict: no inner unit of a module, the test's own or another's, is doubled; form: where
  a handler's or a command's test cuts (the services it calls doubled, or run for real over their
  boundaries' doubles).

### double-is-the-plainest-for-its-job
- **Subject:** a double: a test's stand-in at a boundary.
- **Requirement:** each boundary takes the first kind in this list that fits the case:
  1. the unit under test calls a library's client itself: the library's own test client or server;
  2. the case needs only canned reads: a stub, which returns them;
  3. the case asserts what the boundary was handed: a recorder, which keeps each call's arguments;
  4. the reads change across the case's steps: a scripted sequence of answers.

  Each double holds only the operations the case's flow may call, so any other call fails the
  case. No double interprets a query or stores data to read it back: a case asserts what a write
  was handed, never a read-back.
- **Applicability:** every double, in a unit test or in a test over a real backend. Which
  boundaries are doubled, and a double's form in one library, are not covered here.
- **Purpose:** one job has one kind of double, so a reader learns one vocabulary; a call the flow
  should not make fails loudly; and no double grows into a second database that drifts from the
  real one.
- **Tier:** strict: no double interprets a query or stores data to read it back, and each holds
  only the flow's operations; form: which kind a boundary takes, by the list's order.

### effect-recorder-keeps-in-a-spy
- **Subject:** what a double in a test of Effect services holds: the calls it keeps for the case to
  assert, and the state it answers from.
- **Requirement:** the calls are kept in a spy (`Spy.effect`), read by its runs (`Spy.runs`), never
  by its calls (`Spy.calls`, `Spy.args`). The spy is the double's method, or takes what the method
  keeps, where that is not its one argument as handed (a write its guard has passed, each row of a
  list, several arguments as named fields, one order over two methods), where the double holds the
  method only when the case answers it, or where the rows of a table share one spy. A `Ref` holds
  only what the double answers from, a history of calls included:
  `Ref.update(reads, (all) => Arr.append(all, where))` beside `Effect.succeed(order)` → a spy;
  beside `[first, second][reads.length]` → the same `Ref`, which the case then reads.
- **Applicability:** Effect 4 from 4.2.2, which marks `Spy` unstable. Not a double whose operation
  returns no effect (a `fetch`, a server's handler): its call is its run.
- **Purpose:**
  - a spy keeps calls in their order with no code of the double's own, and one form for every
    recorder leaves its writer and its reader nothing to choose;
  - `Spy.calls` and `Spy.args` list an effect that was built and never run, so a lost write passes,
    and list once an effect that ran twice.
- **Tier:** strict: a spy is read by its runs; form: a spy or a `Ref`.

### test-support-lives-with-its-users
- **Subject:** test support (a helper, a double, a fixture or a fixture variant in test code):
  whether it is written, and where it is declared.
- **Requirement:**
  - A helper is written only where the cases of two or more test files would each repeat its steps
    without it, and then once, in the shared test support the project's instructions name. The
    cases of one file write a step of one call in their own text, however many of them repeat
    it; a setup or a read of several calls that several cases of the file repeat stays one
    function or effect value of that file.
  - A test file declares for its own cases alone only its constants, its fixtures and fixture
    variants (a function that builds one, or a case's expected value from the file's fixtures,
    included), its doubles, for each operation of the unit under test, one function that builds
    or runs the unit over a case's doubles (one that sends its input through the client the
    operation wraps included), and a setup or a read of several calls its cases share; a
    function or an effect value that does one call of a case (writes a parent row, polls, reads
    a recorder into another shape), or serves one case alone, is a helper. When a second file
    needs one of these, it moves, once, to the shared support nearest both files.
  - The shared support is searched before any helper, double or fixture is written.
- **Applicability:** test code. A library's own test helpers are not the project's test support.
  Which code may import test support is not covered here. A double declared in the file of the
  unit it stands in for, as a variant of that unit's construction, is no test support: where an
  idiom of the unit's library places a double there, a second file's need moves it there, not to
  the shared support.
- **Purpose:** a helper is code to keep, and a case whose steps sit in a helper of its file is read
  in two places; each fact of the support has one definition, found in one place instead of a near
  copy.
- **Tier:** form.
