---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: a cycle, an unstable dependency, or an import of a part above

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

### depend-toward-stability
- **Subject:** an edge between two modules: a module importing another's entry, `/domain` or
  `/testing`.
- **Requirement:** a module depends on one of a subdomain type at least as stable as its own:
  `generic/` the most stable, then `supporting/`, then `core/`, the most volatile. An edge
  against it (a `generic/<module>` or `supporting/<module>` importing a `core/<module>`, a
  `generic/<module>` importing a `supporting/<module>`) is a critical review finding, an unstable
  dependency, kept only with a decision in `docs/knowledge/decisions.md` that names why. It
  passes `make check`; review alone refuses it.
- **Purpose:** a change in a volatile module stays out of the stable ones (Robert C. Martin's
  Stable Dependencies Principle): "core subdomains are typically highly volatile, supporting and
  generic parts are less so"
  ([dimensions of coupling](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/)).
  Decision: [Modules by subdomain type](../../../docs/knowledge/decisions.md#modules-by-subdomain-type).

### no-import-of-a-part-above
- **Subject:** an import against the order of the folders.
- **Requirement:** refuse a part importing one above it in its folder (a kernel part one above or
  beside it, but in the data's e2e below, a package one above it), or a module's `queues/` or
  `adapters/` the use cases; the kernel's order:
  [architecture.md](../../../docs/knowledge/architecture.md#dependency-rules).
- **Purpose:** the dependencies run one way, so a part is read and built without those above it.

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
