---
paths:
  - "kernel/data/**"
  - "application/*/data/**"
  - "application/*/services/**"
---

# Entities: what their files hold and what the tables store

The repository over an entity: [repositories.md](repositories.md).

### entity-file-statics
- **Subject:** what an entity's file holds beside the entity and its verbs' types.
- **Requirement:** what shapes the entity (the columns an update writes, the entity built from a
  read), as statics of `<Name>Statement` (`OrderStatement.setColumns`; `<Name>Object` over an
  object store), and the orders every table shares a static group beside the entities. What one
  repository's statement alone uses (a read's nesting) is module-level in its file, unexported.
  A table, a `pgEnum` and `<Name>Columns` stay exports.
- **Purpose:** an entity file is exported whole, and drizzle-kit reads exports alone.

## What is stored

### table-holds-what-two-writers-could-break
- **Subject:** a new table, column or relation.
- **Requirement:** each rule two writers could break has its constraint, named as
  [database.md › Schema](../../../docs/knowledge/database.md#schema-and-entity-files) says: one
  active record per parent → a partial unique index over the active statuses; an owner copied from
  the parent → a foreign key over the pair (`(order_id, user_id)` on `orders (id, user_id)`);
  a checked value → a `check` no stricter than the brand. The model's check still runs first,
  for a typed refusal.
- **Purpose:** a check before the write lets two concurrent writers through; the table's refusal
  is the one no path skips.

### implied-value-is-a-stored-column
- **Subject:** a value another table implies.
- **Requirement:** a column the transactions that change it move, not derived on each read.
- **Applicability:** one a model function derives from the one row its read already nests stays
  derived.
- **Purpose:** a read costs no second query for it, and the nested row holds the derived one
  already ([decision](../../../docs/knowledge/decisions.md#state-from-the-newest-run)).
