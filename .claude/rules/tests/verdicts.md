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

# Tests: a determined verdict, a case's own environment, what an assertion sees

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
    same failure whole, a field of text the code writes around values it places in it by those
    values alone (`` `Cancel order ${id}?` `` by `id`), and a text that holds no such value whole;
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
- **Purpose:** a comparison that sees only part of a failure passes for any instance of its class,
  while a text compared by the values it holds survives a rewording of the words around them; a
  message logged at the wrong level reaches the wrong reader; and a bare tuple hides what each
  value counts, so its failure says that a position differs, not which field.
- **Tier:** strict: the comparator sees every field, a failure is compared whole (with the cases
  above), a log entry by its level with its message; form: how the expected value names its parts.
