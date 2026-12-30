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

# Tests: what a case checks, how it reads, its fixtures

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
  - A stored model's decode is such an invariant where a part of it is the code's own: a union's
    variants, a column that holds a record, a codec the code writes. One whose every field is a
    library's codec (an id, a time, a number, a text) takes no property: the round trip of its
    rows over the backend shows it.
  - A developer's tool (a script, a tool's configuration) takes a case only where its break ends in
    no error and loses or exposes something: unsaved work, a deployed environment, a secret; no
    other limit or invariant of it takes one.
- **Purpose:** a test of what others guarantee, or of the code restated, fails when they or the
  code's shape change and stays green when a requirement breaks; a limit tested away from its edge
  passes while the limit is off by one, and a split tested on a small list passes while the last
  item of a full chunk is lost.
- **Tier:** strict: the cases a limit, an invariant and an interrupt take (a limit at both edges,
  an invariant by a property, an interrupt inside the shielded span); form: no case of what others
  guarantee, nor of the code restated.

### case-reads-whole
- **Subject:** a test case, and the cases of one rule.
- **Requirement:** each case is a named test whose own text shows, in this order and with a blank
  line between each part it has, what it sets (in its body, or as the doubles and settings
  provided to it), the act it checks, and what it checks. The act is one call of the code under
  test. No setup or teardown hook does part of a case. The cases of one rule are rows of a table
  the runner names one by one, never a loop around the test and never a lookup by key: a
  requirement checked through several routes, keys, inputs or clients takes a row, or a case, for
  each.
- **Applicability:** every test.
  - Reads of one stored state through several keys or readers (by id and by number, its owner and
    a stranger) may be one case setting it once, its reads its act, not one call or a row each.
  - A call that brings about the state the act needs (a row written first, an earlier run of the
    same command) is part of what the case sets, written before the act; so is a double provided
    to it that records state at a point inside the act (a hook around a transaction), whose
    record is read in the checks.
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
