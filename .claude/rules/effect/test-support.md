---
paths:
  - "**/__tests__/**"
  - "**/__e2e__/**"
  - "apps/e2e/**"
  - "packages/testing/**"
---

# Effect: test support, resources and time

What to test: [tests.md](tests.md).

## Test support

### test-code-at-the-bar-of-app-code
- **Subject:** test code and its helpers.
- **Requirement:** test code is held to the bar of app code: compose the real layers, double only
  what the seam leaves out. A helper earns its place only when several tests of the module, not
  of one file, get clearly longer without it; one two files share lives in the area's testing
  folder, which is read before a double or a fixture is written. A small problem (time,
  isolation, ordering) changes the test or drops the minor assertion.
- **Purpose:** a helper is code to keep, and a test that needs one often tests the wrong thing.

### services-read-from-the-context
- **Subject:** how a test reaches its services.
- **Requirement:** from the context (`yield* <Model>Service`) under a layer it provides
  (`Effect.provide(<Model>Test)`), never through a callback runner.
- **Purpose:** a test reads its services as the code under it does.

## Resources and time

### test-owns-its-resources
- **Subject:** a test's resources.
- **Requirement:** every test owns its resources (a database from `PgClientTest` or
  `DatabaseClientTest`, a bucket from `layerS3BucketTest`), provided in the test, never cleaned up
  by hand. Tests in a file run concurrently; a suite sharing one resource opts out with
  `describe(name, { concurrent: false }, …)`.
- **Purpose:** the layer releases what it built, and no test sees another's rows.

### test-clock-stands-at-zero
- **Subject:** time in a test.
- **Requirement:** `it.effect`'s `TestClock` stands at 0, the fixtures' `epoch`. A test whose
  point is that time moves runs `it.live` and asserts relations
  (`child.createdAt >= parent.createdAt > epoch`), not instants. Move a `TestClock` only in a test
  about a delay or an expiry, never inside a shared `layer(…)` block.
- **Purpose:** an instant asserted on a live clock, or a clock moved for every test of a block,
  fails by timing.

### new-id-asserted-by-its-form
- **Subject:** a model's new id in a test.
- **Requirement:** assert its form (`isUuidV7`) and build the expected record with it.
  `BunCrypto.layer` only under a service that yields a crypto service.
- **Purpose:** the id cannot be pinned, as it is read past any `SecureRandom` layer.
