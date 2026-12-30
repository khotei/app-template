# Testing

Why the tests are cut as they are, for a developer about to write, review or delete one. It explains
the choices; the rules that bind them live in `.claude/rules/tests/` (the hub:
[test-checks-a-requirement](../../.claude/rules/tests/cases.md#test-checks-a-requirement)), each
with its Purpose, and the folders and commands in [tooling.md › Tests](tooling.md#tests).

The levels' names and the words leaf, Mock, Fake, area, seam, library seam and fixture are the
glossary's: [glossary.md › Tests](glossary.md#tests).

## Seams: what each kind of test proves

This section tells which kind of test a behaviour needs. The kinds are four levels, lowest first:

- a unit test runs in memory over doubles of the leaves and needs no Docker;
- an integration test runs real units over the e2e run's floci and Postgres, entering below the
  assembled app;
- a system test runs on the same floci and Postgres and enters the assembled app through the api;
- an end-to-end test drives the app through a client a person uses, such as the web; there is none
  yet.

What no level reaches, the running app over the real provider, is tried by hand:
[regression.md](../regression.md).

Each seam has the test of what it adds, and a rule is tested once, at the lowest seam that owns it
([rule-tested-once-at-its-lowest-unit](../../.claude/rules/tests/levels.md#rule-tested-once-at-its-lowest-unit)):

```text
seam, lowest first        its test checks                                   level
─────────────────────     ───────────────────────────────────────────────   ───────────
domain function           the rule itself, its edge values                  unit
combining group           what it answers and each refusal                  unit
use case                  the order of its steps, the events it sends       unit
handler                   what its app adds: a status, a cookie, the wire   unit
a service over a client   what it sends and reads, at its library seam      unit
repository, S3 or SQS     what Postgres, S3 or SQS does with a call         integration
a service's or a use      a race or a rollback of them together             integration
case's writes
the api, both apps        the journey, a fault that crosses a process       system
```

A use case's unit tests show what its code decides: the order of its steps, its answer to an error
or an interrupt. What Postgres decides for its writes together, a race or a rollback, no double can
show, so an integration test at the use case does.
Why a behaviour is proven at the lowest level that can show it, and which of two cases with one
claim goes:
[behaviour-proven-at-its-lowest-level](../../.claude/rules/tests/levels.md#behaviour-proven-at-its-lowest-level).

Where each suite lives and what it runs on: [tooling.md › Tests](tooling.md#tests). What a unit
test may double and what only a test over the backend proves:
[backend-behaviour-proven-on-the-backend](../../.claude/rules/tests/backend.md#backend-behaviour-proven-on-the-backend).

**Remember**

- A unit test needs only memory; `make test-unit` runs in seconds without Docker.
- What Postgres accepts, refuses, races or rolls back is proven on Postgres, never over a double.
- A service over a library's client is a unit test, at its library seam.

## Choosing a double

This section tells which stand-in a case takes for each leaf it touches, so two tests of one
area never double it two ways. An ordered list of questions decides, and the first yes wins; the
questions are the rule's,
[double-is-the-plainest-for-its-job](../../.claude/rules/tests/doubles.md#double-is-the-plainest-for-its-job).
What each answer gives:

```text
the rule's question   the double
───────────────────   ──────────────────────────────────────────────────────
(1)                   its library seam, in the test of the unit that calls it
(2)                   a Mock: Layer.mock(<Leaf>, { … })
(3)                   a record<Thing>() Fake, or a Spy in the file until shared
(4)                   scripted reads in a Ref, as below
none of them          an integration case, on the repository or at the use case
```

Scripted reads are a Mock whose read returns what a `Ref` holds, and the case sets the `Ref`
between its steps; the read never looks at its `where`:

```ts
const found = Ref.makeUnsafe(order) // what the next read finds
const orders = { getOne: () => Ref.get(found) }
// … the first step runs over `orders`, then:
yield* Ref.set(found, new Order({ ...order, status: 'shipped' }))
```

The list keeps a test classical in Martin Fowler's sense: it runs the real services and their
callers and doubles the leaves alone, so a refactor behind a service's interface leaves its
callers' tests green. It departs from the GOOS advice "only mock types you own", which wraps a
library in an adapter of one's own and tests that adapter against the real service: here the unit
over a library is tested once, in memory, at its library seam, and what the real service answers
is proven by no test. No double interprets a query; a Fake that read a `where` would be a second
database that drifts from Postgres. When a global stub fits:
[case-owns-its-environment](../../.claude/rules/tests/verdicts.md#case-owns-its-environment).

**Remember**

- Where a shared double is found before writing one: question 3 of
  [double-is-the-plainest-for-its-job](../../.claude/rules/tests/doubles.md#double-is-the-plainest-for-its-job).
- A Mock answers reads; a Fake records what a leaf was handed; neither queries.
- A call the flow should not make dies with `UnimplementedError`, which is the point of a Mock.
- A library is doubled only in the test of the unit that calls it, through the seam it gives.

## Where test support lives

This section tells where to find, and where to put, a fixture, a Fake or a test layer. Support sits
beside the part that uses it, so a module's doubles move with the module. The folders, their entries
and what a test may import: [tooling.md › Tests](tooling.md#tests); the suffixes:
[name-carries-its-role](../../.claude/rules/principles/names.md#name-carries-its-role); a file of
each kind: [architecture.md › Where things live](architecture.md#where-things-live); why the
folders:
[test-support-lives-with-its-users](../../.claude/rules/tests/doubles.md#test-support-lives-with-its-users).

A new module's first service test needs two pieces. A service's double that runs the work as it is,
or holds the plain value a test hands it, is the `layerTest` static of its class, not a file of
support. The module's services run under its composed test layer, `layer<Module>Test(mocks, leaves)`:
each service by its `layerNoDeps`, over a Mock per repository and a double per leaf, a leaf a case
leaves out dying on its first call; the chat module's is the one to copy.

## Data

This section tells how a case gets its values, so each case states only what it is about. An
area's fixture file builds one default per model, as an Object Mother does; a case derives its
variant from the default by a spread, which plays the part of Nat Pryce's test data builder with
no builder class:

```ts
const shipped = new Order({ ...order, status: 'shipped' }) // only the field this case is about
```

A variant two files give one meaning moves into the fixture file; the rule:
[fixture-is-a-default-and-its-variants](../../.claude/rules/tests/cases.md#fixture-is-a-default-and-its-variants).
A case's body reads given, when (one call), then, with a blank line between them, after Fowler's
Given-When-Then; the file reads top down, each name before its use, with no `beforeEach`:
[case-reads-whole](../../.claude/rules/tests/cases.md#case-reads-whole).

Where a rule must hold for every input, not for one example, a property test generates the
inputs and shrinks a failure to a small case:
[effect-test-is-an-effect](../../.claude/rules/tests/effect.md#effect-test-is-an-effect).
Time in a test, and when to move the `TestClock`:
[effect-test-is-an-effect](../../.claude/rules/tests/effect.md#effect-test-is-an-effect).

**Remember**

- One default per model, in the area's fixture file; a variant is a spread of it.
- How a case's assertion reads:
  [case-reads-whole](../../.claude/rules/tests/cases.md#case-reads-whole).
- A property test suits a rule over a range of inputs, such as a split that keeps every item.

## What not to test

This section tells which tests to leave unwritten or to delete, as each costs reading and upkeep.
The list is the rule's, and so is why test support, a Fake or a test layer, has no test of its
own: [test-checks-a-requirement](../../.claude/rules/tests/cases.md#test-checks-a-requirement).

## How bugs are caught

This section tells which test catches which kind of bug, and what a bug's fix brings with it.

```text
a rule's mistake         ─▶ its test at the lowest seam that owns it
an untried input         ─▶ a property test over generated inputs
an interrupt mid-flow    ─▶ a held call interrupted at a chosen point
one message delivered    ─▶ a race on Postgres: rival requests, an outcome that holds whoever wins
twice
a write half done        ─▶ a rollback on Postgres: it refuses one write, nothing is kept
a wiring mistake         ─▶ the journey through the api
a fault that crosses     ─▶ a system case: a reply the language model refuses, an event SQS
a process                   refuses, a limit the worker's bill reaches and the api enforces
```

- **A bug's fix lands with its failing test,** at the seam that owns the broken rule, so the test
  proves the fix and the bug's return breaks it; a developer's tool owes one only where the rule
  says so
  ([behaviour-lands-with-its-failing-test](../../.claude/rules/tests/source.md#behaviour-lands-with-its-failing-test)).
- **A race is proven on Postgres:**
  [backend-behaviour-proven-on-the-backend](../../.claude/rules/tests/backend.md#backend-behaviour-proven-on-the-backend);
  an interrupt's case: [tooling.md › Tests](tooling.md#tests).
- **No retry of a failing test.** A test that fails at random is a race to find, never retried by
  `flakyTest`:
  [test-verdict-is-determined](../../.claude/rules/tests/verdicts.md#test-verdict-is-determined).

**Remember**

- No fix of the application without a test that failed before it.
- A race or a rollback is proven where it happens: on Postgres.
- A check that never failed proves nothing; see it red once.
- A test that fails at random is a bug, not noise.

## Sources

Each choice above leans on these; where the app departs from one, this page says so.

- Kent Beck, [Test Desiderata](https://kentbeck.github.io/TestDesiderata/): the properties a test
  trades against each other, *specific* and *structure-insensitive* among them.
- Martin Fowler, [Mocks Aren't Stubs](https://martinfowler.com/articles/mocksArentStubs.html): the
  classical and the mockist style; [TestDouble](https://martinfowler.com/bliki/TestDouble.html):
  the kinds of double; [GivenWhenThen](https://martinfowler.com/bliki/GivenWhenThen.html): a
  case's three parts; [ObjectMother](https://martinfowler.com/bliki/ObjectMother.html): default
  test data from one place.
- Steve Freeman and Nat Pryce, [Growing Object-Oriented Software, Guided by
  Tests](http://www.growing-object-oriented-software.com/) (2009): only mock types you own; a
  test of the whole first.
- Nat Pryce, [Test Data Builders](http://www.natpryce.com/articles/000714.html): a default with
  only the case's fields changed.
- Vladimir Khorikov, [Unit Testing Principles, Practices, and
  Patterns](https://www.manning.com/books/unit-testing) (2020): resistance to refactoring; mocks
  only for dependencies other systems see.
- *Software Engineering at Google* (2020), chapters
  [12, Unit Testing](https://abseil.io/resources/swe-book/html/ch12.html),
  [13, Test Doubles](https://abseil.io/resources/swe-book/html/ch13.html) and
  [14, Larger Testing](https://abseil.io/resources/swe-book/html/ch14.html): tests through public
  interfaces, the real implementation before a double, what only a larger test finds.
- Effect, [`@effect/vitest`](https://github.com/Effect-TS/effect/tree/main/packages/vitest)
  (`repos/effect/packages/vitest/README.md` at the pinned version): `it.effect`, `it.live`,
  `it.prop`, `TestClock`.
