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

# Tests: which level shows a behaviour, which unit a rule, what a removed case leaves proven

### behaviour-proven-at-its-lowest-level
- **Subject:** the level an automated test case runs at. A unit test reaches no real backend (a
  database, an object store, a queue); an integration test runs real units over one, entering below
  the assembled application; a system test enters the assembled application at its public API; an
  end-to-end test drives it through a client a person uses.
- **Requirement:** a behaviour has its cases at the lowest level that can show it, and a higher
  case claims only what no lower one can:
  - unit: what the code decides itself, its answer to a boundary's error or to an interrupt
    included;
  - integration: what the backend decides for one statement or for several together (a constraint,
    a race, a guarded write, a rollback): `two deliveries at once, through the api` →
    `two deliveries at once, at the use case over the real database`;
  - system: what only the assembled parts show: one journey that succeeds per user flow, then the
    faults that cross a process or the edge (a dependency that fails or refuses, a limit one
    process records and another enforces, the answer another user gets);
  - end to end: what only the client shows.

  Where cases at two levels make one claim, one goes: the double's where the backend decides the
  outcome, else the higher one. A double's case that also claims what the unit itself does keeps
  that part: over a repository scripted to refuse a rival's write, `the rival's write wins` goes,
  `the unit then stops and calls no payment client` stays.
- **Applicability:** every automated test. A test over a real backend takes, of the entries open to
  it, the lowest that shows its outcome; a case that stands higher stays until a lower one holds its
  claim. A higher case may pass through what a lower one proves to reach its own claim. Which unit
  inside a level holds a rule, and which double it takes, are not covered here.
- **Purpose:** each level costs more to run, to write and to diagnose than the one below, and a
  repeat pays that cost and proves nothing new; a double answers what the test told it, so a claim
  about the backend made over one stays green when the backend would refuse; a fault between two
  parts shows only where both run.
- **Tier:** form.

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

### removed-case-leaves-its-claim-proven
- **Subject:** a change that removes a test case, or replaces it by one at another level.
- **Requirement:** each behaviour the case claimed has another case that turns red when that
  behaviour breaks, and the change's message names it.
- **Applicability:** every automated test. A case whose behaviour the change itself drops, or that
  checked nothing of the code's own, goes with no other named. A file moved or renamed with its
  cases unchanged removes none.
- **Purpose:** a case taken for a repeat may hold the only proof of a behaviour, and the suite stays
  green once that behaviour is lost.
- **Tier:** strict.
