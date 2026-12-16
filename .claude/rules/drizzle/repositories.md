---
paths:
  - "kernel/data/**"
  - "application/*/*/data/**"
  - "application/*/*/services/**"
---

# Repositories: how they are asked, what they return and what the tables store

The two forms of a `where`: [where.md](where.md).

### drizzle-questions-go-to-its-skill
- **Subject:** a question about Drizzle: its schema and query code, drizzle-kit, its migrations.
- **Requirement:** read the Drizzle team's own skill at the vendored version first,
  `repos/drizzle/drizzle-kit/skills/drizzle/SKILL.md` and the topic files beside it; the API
  itself is checked in `repos/drizzle/drizzle-orm/src` ([effect/core.md](../effect/core.md)).
- **Applicability:** where the skill and this repository differ, the repository holds: a
  command runs through its `make` target, and the migrations are as
  [database.md › Migrations](../../../docs/knowledge/database.md#migrations) says.
- **Purpose:** Drizzle's rc line changes, and the skill is its team's guidance for the version
  pinned here.

## A deep repository

```ts
// shallow: one method per question, answers the caller must decode
selectActiveByOwner(ownerId): Effect<Option<ActiveOrder>>
existsByOwner(ownerId): Effect<boolean>
update(set, id): Effect<boolean>
// deep: the question is data typed from the entity, a write that misses is a defect
selectOne(where: OrderEntityWhere): Effect<Option<OrderEntity>> // a first row by order: + { orderBy }, SelectOptionsOf<'<table>'>
selectMany(where: OrderEntityWhere): Effect<ReadonlyArray<OrderEntity>>
update(set: OrderEntitySet, where: OrderEntityWhere): Effect<void>
```

### one-method-per-verb
- **Subject:** a repository's methods.
- **Requirement:** one method per verb over a `where` typed from the entity; reads that filter
  alike share one `where`, and a new filter is a field. A write finds its row by the key, never
  matching every row.
- **Purpose:** the question is data, so a new question adds no method and no second answer type.

### bucket-derived-value-and-payload
- **Subject:** a value a bucket derives per record (a signed URL), and a payload few callers need
  (an object's bytes).
- **Requirement:** the first is a field its reads fill, never a verb of its own; the second is
  one verb returning the entity extended with it (`Downloaded<Name>Entity`).
- **Purpose:** every read returns the entity's one shape, and only the caller that asks pays for
  the payload.

### write-returns-void
- **Subject:** what a write returns, and a write that misses.
- **Requirement:** it returns `void` and dies where it misses a row it names.
- **Applicability:** a bucket's writes are idempotent and never die on a missing object; a
  write that measures what it stores returns the measure.
- **Purpose:** the caller checked the rule, so a miss is a lost race.

### write-is-one-statement
- **Subject:** a write and the transaction around it.
- **Requirement:** a write is one statement and opens no transaction: rows that commit together, one
  table's each, are a write per table that the service commits through `Transaction`'s `run`
  ([writes-and-sends.md](../design/writes-and-sends.md)), the one way to
  open a transaction.
- **Purpose:** one place decides what commits together, the service that orders the writes
  ([decision](../../../docs/knowledge/decisions.md#one-way-to-open-a-transaction)).

### one-shape-per-entity
- **Subject:** the type a repository's reads return.
- **Requirement:** one shape per entity: a related entity is a field the same relational query
  fills, one level deep as the neighbour's `<Name>Columns`, and never becomes a second type
  (`<Name>EntityWith<Thing>`); an option never changes the return type.
- **Applicability:** a model's insert and update variants, which a write encodes
  ([models.md](models.md)), are no second shape; a totals read returns its read model's row.
- **Purpose:** a caller decodes one type whatever it asked.

### filter-in-the-where
- **Subject:** where a filter and a relation live.
- **Requirement:** the filter in the `where`, a relation in the database (`ON DELETE CASCADE`),
  never in code after the read.
- **Purpose:** the database answers the question whole, so no caller sees rows it must drop.
