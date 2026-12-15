---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: a cycle, or an import of a part above

What `make check` cannot see, so review refuses it; the rest of what it refuses:
[modules.md](modules.md). Decisions:
[Module contracts](../../../docs/knowledge/decisions.md#module-contracts),
[Guards are configuration](../../../docs/knowledge/decisions.md#guards-are-configuration),
[Tests in their folders](../../../docs/knowledge/decisions.md#tests-in-their-folders).

### no-cycle-between-modules
- **Subject:** two modules that import each other's entries, and a cycle inside a module.
- **Requirement:** between modules, keep the shared id or error in the module that owns it,
  exported by its model entry, or move the flow into a use case. A cycle inside a module is broken
  by widening a type; two models never nest each other: the one read with the other is its
  select-only field ([models.md](../drizzle/models.md#record-of-another-table)) and names it
  back by id.
- **Purpose:** `noImportCycles` refuses a cycle of value imports and misses one through
  `import type`, so review alone refuses that one.

### no-import-of-a-part-above
- **Subject:** an import against the order of the folders.
- **Requirement:** refuse a part importing one above it in its folder (a module the entry of a
  module above it, a kernel part one above or beside it, but in the data's e2e below, a package
  one above it), or a module's `queues/` or `adapters/` the use cases; the kernel's order:
  [architecture.md](../../../docs/knowledge/architecture.md#dependency-rules).
- **Purpose:** the dependencies run one way, so a part is read and built without those above it.

### core-imported-by-no-other-type
- **Subject:** an import of a core module (`application/core/`) from a supporting or generic one.
- **Requirement:** refuse it, in source and in tests, whatever row of the module dependencies
  admits it; a core module may import supporting and generic ones.
- **Purpose:** the core changes most and takes the steadier parts, so its change never reaches
  them; no lint holds it. Decision:
  [Modules by subdomain type](../../../docs/knowledge/decisions.md#modules-by-subdomain-type).

### test-support-stays-in-tests
- **Subject:** an import of test support.
- **Requirement:** refuse test support (`<folder>/testing`, `#testing/<part>/…`) in source, and
  e2e support (`<folder>/testing/e2e`) in a unit test.
- **Purpose:** source runs without its tests' doubles, and a unit test reaches no database or
  bucket.

### kernel-taken-narrowly
- **Subject:** what the data's tests and `runtime` take of the kernel.
- **Requirement:** refuse, in the data's tests, more than the kernel's configuration; in
  `runtime`, more than the configuration, the data's tables and migrations, the api's, the
  worker's and a module's entries, and the app's list of queues
  (`@app-template/application/queues`).
- **Purpose:** each takes only what it runs on, so neither is tied to the parts it leaves out.
