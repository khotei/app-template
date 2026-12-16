---
paths:
  - "**/*.ts"
---

# Effect: its API and its modules

Schemas: [schemas.md](schemas.md). Failures: [failures.md](failures.md),
[error-classes.md](error-classes.md).

### api-checked-against-the-vendored-source
- **Subject:** every API of `effect` and of an `@effect/*` package a plan or code names, each
  vendored in `repos/effect/packages/` (`@effect/sql-pg` → `repos/effect/packages/sql/pg/src`).
- **Requirement:** check it against the vendored `repos/effect` (start at
  `repos/effect/LLMS.md`), never memory. Grep a name you remember in
  `repos/effect/migration/v3-to-v4.md`; a changed concept has a guide in
  `repos/effect/migration/`, schemas, the HTTP API and config a long one in
  `repos/effect/packages/effect/` (`SCHEMA.md`, `HTTPAPI.md`, `CONFIG.md`). What a release may
  break: `repos/effect/MIGRATION.md › Unstable Module System`.
- **Purpose:** this is Effect 4, not the Effect 3 you remember.

### other-packages-checked-at-their-source
- **Subject:** an API of Drizzle or of any package outside `effect` and `@effect/*`.
- **Requirement:** check Drizzle against `repos/drizzle/drizzle-orm/src`, any other package in
  `<workspace>/node_modules/<pkg>`.
- **Purpose:** Drizzle's rc line changes, and the isolated linker leaves the root without a
  workspace's packages.

## Modules

### module-named-for-the-value-or-the-purpose
- **Subject:** code over a value, or for a purpose a module of Effect names.
- **Requirement:** code over a value uses the module named for its type (`Array as Arr`,
  `String as Str`, `Struct`, `DateTime`, …); a purpose uses the module named for it: a condition
  `Predicate`, a check that narrows or maps `Filter`, three arms or more `Match`, sorting and
  extremes `Order`, sameness `Equivalence`, merging two `Combiner`, folding many `Reducer`, a
  nested update `Optic`, success or failure as data `Result`, text for a log `Formatter`,
  composing `Function`. Look one up in `repos/effect/packages/effect/src/<Module>.ts` (its first
  comment, its exports with examples); `repos/effect/ai-docs/src/` shows them in use.
- **Purpose:** what Effect already holds, tested and named, is not written again.

### native-code-to-the-module-it-misses
- **Subject:** native code a module of Effect replaces.
- **Requirement:** an accumulator in a loop or `reduce` → `Arr`, `Reducer`; a spread that appends
  → `Arr.append`, one that rebuilds a nested object → `Struct`, `Optic`; filter then map →
  `Arr.filterMap`, `Filter`; `flatMap(Option.toArray)` → `Arr.getSomes`; `JSON.stringify` in a
  log → `Formatter`.
- **Applicability:** a lone default stays `??`, a `null` branch a ternary.
- **Purpose:** each of these shapes is a module's function under another name.

### utility-types-from-types
- **Subject:** a utility type, and a type built from others.
- **Requirement:** a utility type comes from effect's `Types`, then `type-fest`. A type built from
  others (`Pick`, `Omit`, `Partial`, an intersection) is wrapped in `Types.Simplify`.
- **Applicability:** an `interface … extends` and a generic helper's own mapped type need none.
- **Purpose:** a hover shows the built type's fields.

## Shapes

### shape-copies-its-precedents-mechanisms
- **Subject:** a new abstraction that other code plugs into, in a plan or in code: a group or
  registry of handlers, a builder, a family of errors, a client.
- **Requirement:** before drafting it, find the construct in `repos/effect` or `repos/alchemy`
  that solves the nearest problem and quote it as `path:line`; read its source for five
  mechanisms:
  - what it brands;
  - what it refuses at compile time;
  - which context it captures at build time, and which it takes per run;
  - what the error says when a piece is missing;
  - what it provides itself.

  The plan or the commit body lists each, and the shape copies it or says why it departs. When
  no precedent is found, the plan names what was searched.
- **Applicability:** none for a function over one value
  ([module-named-for-the-value-or-the-purpose](#module-named-for-the-value-or-the-purpose)), nor
  for a decision another rule already states ([layers.md](layers.md), [schemas.md](schemas.md),
  [error-classes.md](error-classes.md)).
- **Purpose:** a precedent copied by name only reopens the holes its mechanisms close, which the
  library has already paid for.
