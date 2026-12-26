---
paths:
  - "kernel/data/**"
  - "application/*/*/infra/data/**"
  - "application/*/*/services/**"
  - "application/*/*/use-cases/**"
  - "application/*/*/controllers/**"
  - "packages/db/**"
  - "packages/schema/**"
---

# Data: a where's one filter

### drizzle-where-is-its-filter
- **Subject:** the where a repository hands Drizzle, in a relational query or a core-builder
  statement.
- **Requirement:** it is Drizzle's own relational filter object over the table. A relational query
  (`db.query.orders.findFirst({ where })`) takes it as it is; a core-builder statement (`update`,
  `delete`, a plain `select`) takes it through the one function the repositories share, which the
  project's instructions name: it renders the filter by Drizzle's `relationsFilterToSQL` and
  renders a filter with no condition as one that matches no row. No other code builds SQL from a
  where, and no relational query takes a condition built on the table's constant.
- **Applicability:** Drizzle ORM v1's relational filter objects. A storage without its own filter
  object needs another idiom. The caller's where reaches this filter through its own crossing.
- **Purpose:** Drizzle types and renders the filter, so no encoder of ours builds SQL. Drizzle
  renders an empty filter to no condition at all, which a statement runs over every row. A
  relational query aliases its table, so a condition on the table's constant names a table the
  query does not read under that name.
- **Tier:** strict.
