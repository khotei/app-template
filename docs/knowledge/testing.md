# Testing

Why the tests are cut as they are, for a developer about to write, review or delete one. It explains
the choices; the rules that bind them live in `.claude/rules/effect/` (the hub:
[test-checks-a-requirement](../../.claude/rules/tests/cases.md#test-checks-a-requirement)), the
folders and commands in [tooling.md › Tests](tooling.md#tests), and the reasons a reversal would
break in [decisions.md](decisions.md). Where this page and a rule differ, the rule wins.

The words leaf, Mock, Fake, area, seam, library seam and fixture are the glossary's:
[glossary.md › Tests](glossary.md#tests).

## Seams: what each kind of test proves

This section tells which kind of test a behaviour needs. A unit test runs in memory over doubles
of the leaves and needs no Docker; an e2e test runs on the e2e run's floci and Postgres. Each
seam has the test of what it adds, and a rule is tested once, at the lowest seam that owns it
([rule-tested-once-at-its-lowest-unit](../../.claude/rules/tests/cases.md#rule-tested-once-at-its-lowest-unit)):

```text
seam, lowest first        its test checks                                   kind
─────────────────────     ───────────────────────────────────────────────   ────
domain function           the rule itself, its edge values                  unit
domain service            what it hands its repositories, an owner check    unit
use case                  the order of its steps, the events it sends       unit
handler                   what its app adds: a status, a cookie, the wire   unit
a service over a client   what it sends and reads, at its library seam      unit
repository, S3 or SQS     what Postgres, S3 or SQS does with a call         e2e
the api, both apps        the journey, a race, a rollback                   e2e
```

Where each suite lives and what it runs on: [tooling.md › Tests](tooling.md#tests). What a unit
test may double and what only e2e proves:
[backend-behaviour-proven-on-the-backend](../../.claude/rules/tests/backend.md#backend-behaviour-proven-on-the-backend).

**Remember**

- A unit test needs only memory; `make test-unit` runs in seconds without Docker.
- What Postgres accepts, refuses, races or rolls back is proven on Postgres, by e2e.
- A service over a library's client is a unit test, at its library seam.

## Choosing a double

This section tells which stand-in a case takes for each leaf it touches, so two tests of one
area never double it two ways. An ordered list of questions decides, and the first yes wins; the
questions are the rule's,
[double-is-the-plainest-for-its-job](../../.claude/rules/tests/doubles.md#double-is-the-plainest-for-its-job),
and why it is a list: [decisions.md › A double chosen by the first
yes](decisions.md#a-double-chosen-by-the-first-yes). What each answer gives:

```text
the rule's question   the double
───────────────────   ──────────────────────────────────────────────────────
(1)                   its library seam, in the test of the unit that calls it
(2)                   a Mock: Layer.mock(<Leaf>, { … })
(3)                   a record<Thing>() Fake, or a Ref in the file until shared
(4)                   scripted reads in a Ref, as below
(5)                   an e2e case on the repository or through the api
```

Scripted reads are a Mock whose read returns what a `Ref` holds, and the case sets the `Ref`
between its steps; the read never looks at its `where` (`encodeRow` of `packages/testing` encodes
a model as its row):

```ts
const found = Ref.makeUnsafe(order) // what the next read finds
const orders = { selectOne: () => Ref.get(found).pipe(Effect.flatMap((o) => encodeRow(Order)(o)())) }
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
folders: [decisions.md › Tests in their folders](decisions.md#tests-in-their-folders).

A new module's first service test needs two pieces. A service's plain double is the `layerTest`
static of its class, not a file of support. The module's services run under its composed test
layer, `layer<Module>Test(mocks, leaves)`: each service by its `layerNoDeps`, over a Mock per
repository and a double per leaf, a leaf a case leaves out dying on its first call; the chat
module's is the one to copy.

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
The list is the rule's: [test-checks-a-requirement](../../.claude/rules/tests/cases.md#test-checks-a-requirement).
Why test support, a Fake or a test layer, has no test of its own: [decisions.md › Leaf doubles
without a contract suite](decisions.md#leaf-doubles-without-a-contract-suite).

## How bugs are caught

This section tells which test catches which kind of bug, and what a bug's fix brings with it.

```text
a rule's mistake         ─▶ its test at the lowest seam that owns it
an untried input         ─▶ a property test over generated inputs
an interrupt mid-flow    ─▶ a held call interrupted at a chosen point
two requests at once     ─▶ an e2e race: rival requests, an outcome that holds whoever wins
a write half done        ─▶ an e2e rollback: the database refuses one write, nothing is kept
a wiring mistake         ─▶ the journey through the api
```

- **A bug's fix lands with its failing test,** at the seam that owns the broken rule, so the test
  proves the fix and the bug's return breaks it
  ([behaviour-lands-with-its-failing-test](../../.claude/rules/tests/source.md#behaviour-lands-with-its-failing-test)).
- **A race is proven on Postgres:**
  [backend-behaviour-proven-on-the-backend](../../.claude/rules/tests/backend.md#backend-behaviour-proven-on-the-backend);
  an interrupt's case: [tooling.md › Tests](tooling.md#tests).
- **No retry of a failing test.** A test that fails at random is a race to find, never retried by
  `flakyTest`:
  [test-verdict-is-determined](../../.claude/rules/tests/verdicts.md#test-verdict-is-determined).

**Remember**

- No fix without a test that failed before it.
- A race or a rollback is proven where it happens: on Postgres.
- A check that never failed proves nothing; see it red once.
- A test that fails at random is a bug, not noise.

## Sources

Each choice above leans on these; where the app departs from one, this page or its decision says
so.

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
