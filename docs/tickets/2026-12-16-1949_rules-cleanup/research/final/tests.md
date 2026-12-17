Loads on test code (unit tests, tests over a real backend, and their support); four rules load wider: `behaviour-lands-with-its-failing-test` and `test-support-stays-in-tests` on every own source file, `backend-behaviour-proven-on-the-backend` on storage and queue code too, `check-change-seen-failing` only on the files that configure a check.

Placement, not rule text: seven files of at most 120 lines, each with `paths:` patterns that are
the project's, kept with its lines and rewritten when the set is pasted elsewhere:
- `tests/cases.md` (`test-checks-a-requirement`, `rule-tested-once-at-its-lowest-unit`,
  `case-reads-whole`, `fixture-is-a-default-and-its-variants`), `tests/verdicts.md`
  (`test-verdict-is-determined`, `case-owns-its-environment`, `assertion-sees-what-it-claims`),
  `tests/doubles.md` (`unit-test-doubles-only-its-boundaries`, `double-is-the-plainest-for-its-job`,
  `test-support-lives-with-its-users`), `tests/effect.md` (the four Effect idioms): the project's
  test folders and its shared test support.
- `tests/source.md` (`behaviour-lands-with-its-failing-test`, `test-support-stays-in-tests`): every
  own source file.
- `tests/backend.md` (`backend-behaviour-proven-on-the-backend`): the test folders, plus the code
  that talks to a storage or delivery backend.
- `tests/checks.md` (`check-change-seen-failing`): the files that configure a check that refuses code.

## Principles

### test-checks-a-requirement
- **Subject:** a test case: what it checks.
- **Requirement:** each case checks a requirement of the user or the business, or a rule the code
  under test applies, with the cases at its edges, each by the case that can show it:
  - a limit, any bound the code under test applies (a maximum, a minimum, a deadline, a size it
    splits work by): the last value accepted and the first refused, or the last size handled in
    one piece and the first one split;
  - a rule stated as an invariant over any input (a decode that round-trips, a result that never
    passes its bound): a property over generated inputs; a rule that maps an input to a value is
    shown by examples at its edges;
  - an interrupt, where the code shields a span of work from one: an interrupt sent inside that
    span while the test holds a call there.

  No case checks what a library, a framework, a cloud service or its emulator, the type checker
  or the test support guarantees (a case of compile-time type assertions alone checks the type
  checker), nor restates the code (a wiring, a constant, a log line that names no outcome of the
  unit).
- **Applicability:** every automated test.
  - A journey, one case through the public API over the whole assembled application, checks that
    its parts are wired; it restates no wiring.
  - What a write hands its boundary (the row a repository receives) is the write's outcome, not a
    mapping restated.
  - A bound the code takes from a library or a service and acts on itself (it splits a list into
    requests of the service's maximum size) is the code's limit; one it only passes on, deciding
    nothing by it, is the library's.
  - What a backend decides for the code's own schema and statements (a constraint, a race, a
    rollback, a round trip of rows) is the code's behaviour, and its edges take their cases here
    as any rule's do (a check over a limit: the last value accepted and the first refused); over
    which backend and through which entry those cases run is not covered here, nor at which unit
    a case sits.
- **Purpose:** a test of what others guarantee, or of the code restated, fails when they or the
  code's shape change and stays green when a requirement breaks; a limit tested away from its edge
  passes while the limit is off by one, and a split tested on a small list passes while the last
  item of a full chunk is lost.
- **Tier:** strict: the cases a limit, an invariant and an interrupt take (a limit at both edges,
  an invariant by a property, an interrupt inside the shielded span); form: no case of what others
  guarantee, nor of the code restated.

### rule-tested-once-at-its-lowest-unit
- **Subject:** a test of a unit that calls other units (a service over business rules, a use case
  over services, a handler over either): which rules its cases check.
- **Requirement:** a rule is tested once, at the lowest unit whose code states it: a business rule
  at its function, a service before the use case that composes it, either before the handler that
  calls it. A test of an outer unit checks only what that unit adds to the units below it:
  - a service or a use case: the order of its steps, what it hands its boundaries, what it sends;
  - a handler, of a request or of a delivered message: what it hands its one call from the
    transport (a decoded input, the user the identity names, a message's ids) and, where it reads
    a record before that call, that read and what it passes on; a request's handler also the
    status, the headers and the shape on the wire; a message's handler also how its handling ends
    and what it logs.
- **Applicability:** units that compose one another. It sets where a rule's cases live, not
  whether a test runs over doubles or a real backend, nor which case shows an edge. A whole value
  the outer unit returns or hands on may include what a lower unit computed; the outer test
  compares it whole and adds no case for the lower rule's edges.
- **Purpose:** a change to a rule breaks exactly one test, at the unit that holds it; an outer test
  that repeats the rule breaks with it and hides which unit is wrong.
- **Tier:** form.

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

### test-verdict-is-determined
- **Subject:** what decides whether a test passes.
- **Requirement:** only what the code under test determines. What that code leaves open (the
  order of rows with equal sort keys, an instant read from a live clock, a generated id) is
  asserted by a relation or a form (the shipment sent no earlier than the order was placed, "a
  valid UUIDv7"), never by a fixed value. A test that fails at random has its cause found and
  fixed; it is never rerun until it passes (a retry helper, a runner's retry setting).
- **Applicability:** every test. Where the code fixes the value itself (an explicit tiebreak, a
  clock the test controls, an id passed in), the value is asserted exactly.
- **Purpose:** an assertion on what the code leaves open passes or fails by chance, and a retry
  hides the race that made the test fail.
- **Tier:** strict.

### backend-behaviour-proven-on-the-backend
- **Subject:** code whose outcome a backend decides, and its test. A backend is what decides
  storage or delivery outside the running code (a database, an object store, a queue); an emulator
  is the local stand-in a project runs for one. Such code: a repository, a storage or queue client,
  a transaction's atomicity, a guard against rival writers, a constraint the schema adds.
- **Requirement:** a test proves that outcome over a real instance of the backend, or over the
  emulator the project runs for it, entering at code that talks to the backend (the test's own
  statements included) or at the public API, never at a unit between them and never over a
  double:
  - each constraint the schema adds (a check, a unique or partial index, a foreign key and its
    delete action) has its case, writing its rows by a statement of the test's own or through the
    repository that writes them;
  - a repository's round trip of its rows is the code's own and has its case;
  - a race: rival requests sent at once, asserting an outcome that holds whichever wins, red once
    the guard is removed;
  - atomicity: the backend made to refuse one write, then nothing of the flow found kept.
- **Applicability:** code a backend answers. A unit over a library's client that talks to no
  storage or delivery backend (a language model's API, a payment provider's) is not covered here.
  - A foreign key's case shows what its parent's delete does, whether or not anything deletes that
    parent today: a delete action the schema declares (a cascade, a set to null) by a case that
    deletes the parent and finds the children's outcome; a foreign key with no delete action whose
    child rows a total sums (the refused delete is what keeps them counted) by a case whose delete
    of the parent is refused. Any other foreign key has its case in the insert it refuses.
  - The unit that runs transactions, whose contract is a rollback on any failure of the work
    handed to it, shows its atomicity by a failure the case raises inside that work: a backend's
    refusal is one such failure, and no flow's write exists there to refuse.
- **Purpose:** only the real backend refuses, races and rolls back, so a double that imitates it
  proves only the double; a constraint with no case can be dropped unseen, and a delete action
  nothing runs today is the one a later delete meets first.
- **Tier:** strict.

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
  here, nor which kind of double a boundary takes.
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
- **Applicability:** doubles in unit tests. Which boundaries are doubled, and a double's form in
  one library, are not covered here.
- **Purpose:** one job has one kind of double, so a reader learns one vocabulary; a call the flow
  should not make fails loudly; and no double grows into a second database that drifts from the
  real one.
- **Tier:** strict: no double interprets a query or stores data to read it back, and each holds
  only the flow's operations; form: which kind a boundary takes, by the list's order.

### case-owns-its-environment
- **Subject:** what a test case reads beyond the code under test: storage, configuration, the
  clock, a runtime global, a value several cases touch.
- **Requirement:** each case gets its own instance of each, provided to that case alone, and reads
  nothing ambient (an env file, a developer's settings, a global another case can change). A suite
  whose cases must share one stateful resource gives each case its own keys in it, or runs its
  cases one after another and says so.
- **Applicability:** a runner that runs a file's cases concurrently, as the project's instructions
  say; under one that runs them one after another, only the ban on the ambient holds.
  - A seam is a place where code takes a value or a service from outside, so a test supplies its
    own without editing the code (an injected service, a constructor argument, a library's test
    client). A value a seam reads is provided at the seam, never stubbed globally.
  - A value carried only by a runtime global no seam reads (a browser global, a build tool's
    environment) is stubbed inside the case and restored after it.
  - A clock is moved only in a case about a delay or an expiry, inside that case.
  - How a case's resource is released is not covered here.
- **Purpose:** cases run at once, so what one case sets reaches another, and a case that sees
  another case's rows passes or fails by timing.
- **Tier:** strict.

### case-reads-whole
- **Subject:** a test case, and the cases of one rule.
- **Requirement:** each case is a named test whose own text shows, in this order and with a blank
  line between each part it has, what it sets (in its body, or as the doubles and settings
  provided to it), the act it checks, and what it checks. The act is one call of the code under test. No setup
  or teardown hook does part of a case. The cases of one rule are rows of a table the runner names
  one by one, never a loop around the test and never a lookup by key: a requirement checked
  through several routes, keys, inputs or clients takes a row, or a case, for each.
- **Applicability:** every test.
  - A call that brings about the state the act needs (a row written first, an earlier run of the
    same command) is part of what the case sets, written before the act.
  - Where the case is about a race, an interrupt or a delay, the act is the call with the steps
    that place it: the rival calls gathered in one call that runs them at once; the call forked,
    the wait for the point where the test holds it, then its release or its interrupt; the clock
    moved, with the read the case checks at each point where it stops.
  - A read the check needs (a response's body, a recorder's calls, a poll until the outcome shows)
    is part of what the case checks, written in that part, not beside the act.
  - A call written inside an assertion of its result counts as made before that assertion; such a
    case shows what it sets, a blank line, then its checks.
  - A teardown hook that only restores a runtime global the file's cases stub is no part of a
    case, and it may stay.
- **Purpose:** a reader sees in one case what it sets, does and checks; each case fails under its
  own name, and a failure names the one call that broke.
- **Tier:** form.

### assertion-sees-what-it-claims
- **Subject:** an assertion: its expected value and what its comparator sees.
- **Requirement:**
  - the expected value names its parts, by its own field names or by the named values the same
    assertion lists on its actual side (`[shipped.status, billed.status]` against `['shipped',
    'paid']`); never a tuple whose positions nothing in the assertion names (a recorded call as
    `['charge', orderId]`, a log line as `['Warn', 'payment failed']`), which takes named fields
    instead (`{ level: 'Warn', message: 'payment failed' }`);
  - the comparator sees every field of what it compares;
  - a failure is compared whole, never by its message, its tag or its class alone;
  - a log entry is compared by its level together with its message.
- **Applicability:** every assertion, with these cases:
  - a list of like values (a command line's arguments, ids in their order, one flag for each input
    the case lists) is a list, not a tuple, and keeps its order;
  - the fields of a model or of plain data that the case is about, one or several (a status after
    a move), by a comparator that checks those fields alone (a subset match);
  - a failure the unit passes on unchanged from a double: by identity, which also proves it was
    not rebuilt;
  - a failure whose requirement is the text a person reads (a command line's message to its user,
    a defect's text naming what an operator needs): by its class, where it has one, and the words
    of that text the requirement names, the part the code itself writes (a partial text match); a
    case whose requirement is something else (where the work stops, what it leaves) compares the
    same failure whole;
  - a failure that holds what a library or a backend writes (a driver's refusal and its cause, the
    issues of a decode, a configuration error), which a test cannot build whole or would restate:
    by the library's own class or tag for that kind of failure and every part of it the code's own
    declarations decide (the name of the constraint that refused, the path of each field refused,
    the key of the setting read), so that no other failure of that kind passes;
  - the kind of an outcome alone (it succeeded, failed, died or was interrupted), where the case
    is about how the unit ends and not which failure ended it; a failure's class or tag is never
    such a kind, and a case that names which failure ended the work compares that failure as the
    cases above say;
  - a count or a presence the case claims (one upload left open) is compared as that number or
    flag, and claims nothing of the elements counted;
  - a part the code leaves open (a generated id) enters the expected value from the actual one.

  Which comparator a library's values take is not covered here.
- **Purpose:** a comparison that sees only part of a failure passes for any instance of its class;
  a message logged at the wrong level reaches the wrong reader; and a bare tuple hides what each
  value counts, so its failure says that a position differs, not which field.
- **Tier:** strict: the comparator sees every field, a failure is compared whole (with the cases
  above), a log entry by its level with its message; form: how the expected value names its parts.

### fixture-is-a-default-and-its-variants
- **Subject:** test data for a domain model.
- **Requirement:** each value of a model's test data is defined once: in its default fixture, a
  valid value built through the model's own constructor in its domain types (its branded ids, its
  time type), or in a constant the file's cases share. A case's variant states by value only the
  fields the case is about and takes the others from those definitions: `new Order({ ...order,
  status: 'shipped' })`, not a constructor call that restates by value a field the case is not
  about.
- **Applicability:** fixtures of domain models. A test of decoding passes the stored form (nulls,
  the storage's date type), as that is what decoding receives. A business rule typed over a pick
  of fields takes plain values with those fields in its test, no fixture. Where a variant is
  declared is not covered here.
- **Purpose:** each fact of the test data has one definition, and a case states only what it is
  about.
- **Tier:** form.

### test-support-lives-with-its-users
- **Subject:** test support (a helper, a double, a fixture or a fixture variant in test code):
  whether it is written, and where it is declared.
- **Requirement:**
  - A helper, a function test code declares to set up, act or read for its cases, is written only
    where the cases of two or more test files would each repeat its steps without it, and then
    once, in the shared test support the project's instructions name. The cases of one file write
    those steps in their own text, however many of them repeat it.
  - A test file declares for its own cases alone only its constants, its fixtures and fixture
    variants (a function that builds one included), its doubles, and, for each operation of the
    unit under test, one function that builds or runs the unit over a case's doubles; a function
    that does a step of a case (writes a parent row, polls, reads a recorder into another shape)
    is a helper. When a second file needs one of these, it moves, once, to the
    shared support nearest both files.
  - The shared support is searched before any helper, double or fixture is written.
- **Applicability:** test code. A library's own test helpers are not the project's test support.
  Which code may import test support is not covered here.
- **Purpose:** a helper is code to keep, and a case whose steps sit in a helper of its file is read
  in two places; each fact of the support has one definition, found in one place instead of a near
  copy.
- **Tier:** form.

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

### check-change-seen-failing
- **Subject:** a change to a check that refuses code: a configuration or script that fails the
  check run on code it bans (a lint rule, override or plugin, an import boundary in a package
  manifest, a type-project reference, a check script).
- **Requirement:** each ban the change can affect is seen failing on one probe, an import or line
  that this ban alone refuses, reverted before the change lands: the bans it adds, changes or
  removes, and every ban another configuration holds over the same files. A ban that says "only X"
  is an allow-list; where only a deny-list can hold it, each class it names (a local package, a
  built-in, an installed package) gets its own probe. The change's description names each probe
  and the error the check printed for it.
- **Applicability:** checks that refuse, which the project's instructions name; not formatters,
  not checks that only report.
- **Purpose:** a check never seen failing proves nothing, and where one override can replace
  another's options over the same files, a change to one can silently drop another's ban.
- **Tier:** strict.

## Idioms: Effect 4 with `@effect/vitest`

### effect-test-is-an-effect
- **Subject:** a test case of Effect code.
- **Requirement:** the case returns an effect to `@effect/vitest`:
  - `it.effect`, whose `TestClock` starts at 0; the live clock (`it.live`, or a shared
    `layer(…, { excludeTestServices: true })`) only for a case about time moving or a case over
    the whole assembled application; `it.effect.each` for a table of cases; `it.effect.prop` for
    a property;
  - the effect reads its services from the context (`const orders = yield* OrderStore`) under the
    `Layer`s the case provides;
  - a value the code takes comes as a `Layer`'s argument or a provided `Context.Reference`; a value
    read through `Config` comes from `ConfigProvider.fromUnknown({ … })` provided to the case;
  - a failure or a defect the case checks is read as a value inside the case: by `Effect.flip`,
    by `Effect.exit`, or by a catch into a success.

  The case never runs the effect itself (`Effect.runSync`, `Effect.runPromise`) and never wraps
  its body in `Effect.scoped`.
- **Applicability:** Effect 4 code under Vitest with `@effect/vitest`. A test of a synchronous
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
- **Subject:** a double in a unit test of Effect services.
- **Requirement:** the double is a `Layer` of the service it replaces: `Layer.mock(OrderStore, { … })`
  (`Layer.mock(OrderStore, {})` when the case calls none of its methods), or a recorder that keeps
  its calls in a `Ref`. It is given to the unit under test, and to each unit of its module that
  runs for real, each built by its open construction (the `Layer` that leaves its dependencies
  open, `layerNoDeps` in Effect's naming).
- **Applicability:** services that declare a `Layer` with their dependencies open beside the one
  that provides them. A `Layer` that provides its own dependencies is not the one a unit test
  builds. A logger a case installs to capture the lines it asserts is no double: the runtime, not
  the unit, hands it the lines, and the case reads them as plain data.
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
  - a row or rows a storage read returns, in a test over a real backend: the actual and the
    expected encoded through the read's shape (`Schema.Array(OrderEntity)`,
    `Schema.Option(OrderEntity)`), compared as an error of a `Schema` class is;
  - a model or plain data built in the test, returned by the unit or recorded by a double:
    `assert.deepStrictEqual`, or `assert.deepInclude` for the fields a case is about.

  Never `Equal.equals` (`assertEquals`) on an error, `assert.deepStrictEqual` on an `Error`
  itself, or the `_tag` string of an error class the codebase declares.
- **Applicability:** Effect tests asserted with Vitest's chai `assert`. A library failure's own tag
  for its kind (the reason a driver gives for a refusal) is read as `assertion-sees-what-it-claims`
  says, beside the parts the code's declarations decide. Which parts of a value an assertion
  compares (a failure's text a person reads, or only the kind of an outcome, among them), and a
  failure passed on unchanged, are not covered here.
- **Purpose:**
  - chai's deep equality compares an `Error` by its name, message and code alone, so it passes
    two errors whose fields differ;
  - the runtime may put keys of its own on an `Error` (Bun adds its source position), which an
    encoded form leaves out;
  - `Struct.pick` copies only a value's own enumerable keys, and an `Error`'s `message` is not one;
  - a row and its expected value encoded through one schema differ only where their stored values
    differ;
  - one comparator per kind of value leaves an implementer and a reviewer no choice to differ on.
- **Tier:** strict: never `assert.deepStrictEqual` on an `Error` itself; form: which comparator
  each kind of value takes.

## Derived, not written

- Where a fix's failing test sits: at the lowest unit whose code states the broken rule (`behaviour-lands`
  + `rule-tested-once`).
- A bug in a guard against rival writers: its failing test is a race case on the backend
  (`behaviour-lands` + `backend-behaviour`).
- A service test over repository doubles: the real services of the module, each by its open
  construction, over a `Layer.mock` of each repository (`unit-test-doubles` + `effect-double`).
- A recorder: kept in a `Ref`, moved to shared support at the second file (`effect-double` +
  `test-support-lives-with-its-users`).
- A handler that reads before its one call: its test doubles both services and asserts the read
  and what it passed on (`rule-tested-once` + `unit-test-doubles`).
- The cases of one rule in Effect: rows of `it.effect.each`, never a loop (`case-reads-whole` +
  `effect-test-is-an-effect`).
- Two keys a read takes, or two routes one requirement covers: two rows of one table, one act each
  (`case-reads-whole` + `effect-test-is-an-effect`).
- Configuration in a test: no env file; a `Layer`'s argument or `ConfigProvider.fromUnknown`
  (`case-owns-its-environment` + `effect-test-is-an-effect`).
- A moved `updatedAt`: `it.live` and a relation, the clock left alone (`test-verdict` +
  `case-owns-its-environment`, with `effect-test-is-an-effect` naming `it.live`).
- A new id: asserted by its form, then taken into the whole expected record (`test-verdict` +
  `assertion-sees-what-it-claims`).
- A failure compared whole: a schema error by its encoded form, a tagged error by its class and
  its fields as plain data (`assertion-sees-what-it-claims` + `effect-test-comparators`).
- A recorded log line: a value with named `level` and `message` fields, compared whole
  (`assertion-sees-what-it-claims` + `effect-double-is-a-layer`'s captured logger).
- A business rule's own pieces tested at its function, the service's test only what it adds
  (`rule-tested-once` + `fixture-is-a-default`, plain values for a pick).
- A fixture variant used by two files: moved once, spread from the one default
  (`fixture-is-a-default` + `test-support-lives-with-its-users`).
- A step several cases of one file repeat (a poll, an insert of a parent row): written in each
  case, and a shared helper once a second file repeats it (`test-support-lives-with-its-users` +
  `case-reads-whole`).
- A stubbed browser global restored in an `afterEach`: allowed by both
  (`case-owns-its-environment` + `case-reads-whole`).
- A unit test that would need a database: it doubles the repository and imports no backend support
  (`unit-test-doubles` + `test-support-stays-in-tests`).
- A case's database or bucket released by the case's own scope, never by hand
  (`case-owns-its-environment` + `disposable-resource-in-the-scope-that-closes-it`).

## Left out

- No rule is added or dropped: 18 rules, as the allocation gave this folder.
- `bug-fix-lands-with-its-failing-test` is named `behaviour-lands-with-its-failing-test`: it covers
  a new behaviour as well as a fix.
- The claim that Bun's position keys make `Equal.equals` on two equal errors fail at random: not
  reproduced (Bun 1.4.5, effect 4.2.1: 500,000 errors of `Data.TaggedError` and of a `Schema`
  error class, each compared by `Equal.equals` with one built in the test, 0 failures), so no
  Purpose rests on it; the ban on `Equal.equals` for errors stays on the other grounds.
- The test file's layout (`describe` per unit and method) and the names of test layers, recorders
  and shared helpers: facts of the project, which its instructions hold, not rules.
