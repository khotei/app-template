---
paths:
  - "kernel/data/**"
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

### implied-value-is-a-stored-column
- **Subject:** a value another table implies.
- **Requirement:** a column the transactions that change it move, not derived on each read.
- **Applicability:** one a model function derives from the one row its read already nests stays
  derived.
- **Purpose:** a read costs no second query for it, and the nested row holds the derived one
  already ([decision](../../../docs/knowledge/decisions.md#state-from-the-newest-run)).
