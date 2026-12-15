---
paths:
  - "**/__tests__/**"
  - "**/__e2e__/**"
  - "apps/e2e/**"
  - "packages/testing/**"
---

# Effect: a unit test's doubles

What to test and the e2e: [tests.md](tests.md). The words Mock, Fake, leaf, area and library seam:
[glossary.md › Tests](../../../docs/knowledge/glossary.md#tests).

## Doubles

### double-chosen-by-first-yes
- **Subject:** the double of each leaf a case touches.
- **Requirement:** per leaf, the first yes decides:
  1. A library's service: its library seam (`HttpClient.make`, `FetchHttpClient.Fetch`,
     `BunHttpServer.layerTest`), only in the test of the unit that calls the library: a service
     over its client (a module's `adapters/`), an app's routes or its api client.
  2. Canned reads only: a Mock, `Layer.mock(<Leaf>, { … })` in the test.
  3. The case asserts what a leaf was handed: the shared `record<Thing>()` Fake, its calls in a
     `Ref`, from the testing folder of the area, or of the package that declares the leaf (a
     queue's); where neither has one, the calls go in a `Ref` in the test file,
     which moves to a `record<Thing>()` in the area's testing folder once a second file needs it.
     A repository a case both reads and writes takes its `record<Entity>Writes(…)`, whose `mock`
     also gives the reads.
  4. A repository whose reads change across a case's steps: scripted reads in a `Ref`, never a
     repository double that interprets a `where`.
  5. What the database accepts, refuses, races or rolls back: e2e
     ([mock-a-leaf-only](#mock-a-leaf-only)).
- **Purpose:** one job has one double, so a reader and an agent learn one vocabulary per area,
  and no double grows into a second database that drifts from the real one
  ([why](../../../docs/knowledge/decisions.md#a-double-chosen-by-the-first-yes)).

### unit-test-over-mocked-repositories
- **Subject:** a unit test.
- **Requirement:** a handler's test runs it over `Layer.mock` of the service it reads; a service's
  or a use case's test runs the real services, each by its `layerNoDeps`, over a mock of each
  repository, `Layer.mock(<Name>Repository, { … })`, giving only
  the methods its flow may call (any other dies with `UnimplementedError`), and over the leaves a
  case may double, each defaulting to `Layer.mock(<Leaf>, {})`, the transaction to its test layer
  ([naming-symbols.md](../design/naming-symbols.md#test-layer-is-a-layer-test-static)); a case
  passes another double by [double-chosen-by-first-yes](#double-chosen-by-first-yes). It reaches
  no database or bucket and asserts the row or the `set` and `where` a write was handed, never a
  read back. A use case's unit test checks the order of its steps and the events it sends, not the
  rules.
- **Purpose:** the behaviour runs over mocks of the repositories, and a call the flow should not
  make dies in the test.

### mock-a-leaf-only
- **Subject:** what a test mocks, and where the database's behaviour is tested.
- **Requirement:** mock a leaf only, a repository or a leaf service (an assistant, an event's
  queue); a service's test mocks a service it reads that another module's entry exports
  (`Layer.mock(<OtherModule>Service, …)`), as a handler's test mocks the service it reads. What the
  database accepts, refuses, races or rolls back has its case on the repository's e2e or through
  the api, never a unit test ([database.md › Tests](../../../docs/knowledge/database.md#tests)).
- **Purpose:** a `layer`, which provides its own dependencies, ignores a double given from
  outside, and the transaction's test layer takes nothing back; a test doubles only its neighbour
  at the boundary, never another module's inside.

### global-stub-only-where-no-seam-reads
- **Subject:** a global stub, `vi.stubGlobal` or `vi.stubEnv`.
- **Requirement:** only for a global no Effect seam reads: a browser value (`location`), or one
  a tool reads outside Effect (the env of Vite's config); never for one a seam reads (`fetch`
  under `FetchHttpClient.Fetch`).
- **Purpose:** tests in a file run concurrently, so a global one case replaces can reach
  another's; a seam provided to the case's effect reaches that case alone.
