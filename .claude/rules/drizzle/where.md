---
paths:
  - "kernel/data/**"
  - "application/*/*/data/**"
  - "application/*/*/services/**"
---

# A where's two forms

The repository that takes it: [repositories.md](repositories.md). The types and the alias of a
relational query: [database.md › Repositories](../../../docs/knowledge/database.md#repositories).
Decision: [A where's two forms](../../../docs/knowledge/decisions.md#a-wheres-two-forms).

### repository-where-is-drizzles-filter
- **Subject:** a repository's `where`.
- **Requirement:** Drizzle's filter object over its table, its key required (`Keyed`). A
  relational query (`db.query.<table>`) takes it as it is; a core-builder statement (`update`,
  `delete`, a plain `select`) takes `DbFilter.encode(<table>, where)`, the one function over it.
- **Purpose:** Drizzle types and renders the filter, so no encoder of ours builds SQL.

### service-where-is-model-values
- **Subject:** a service's `where`.
- **Requirement:** model values alone, one plain type: a branded id, an `Option`, a list, a
  range; a field a caller asks any of the three ways is `WhereValue<T>`. Its key, and the owner
  on a type only a user's calls take, are required fields; a narrowing the caller may leave out
  is an absent key, `key?: T` ([effect/schemas.md](../effect/schemas.md#absent-values)).
- **Purpose:** a caller writes a where from the values it holds, knowing nothing of the database's
  filter.

### where-encoded-once
- **Subject:** how a method hands its repository a `where`.
- **Requirement:** as `Where.encode(where)`, the service form's encoder as `DbFilter.encode` is
  the repository form's: an `Option` of none is `{ isNull: true }`, a list `{ in: […] }`, a range
  `{ from, to }` its bounds (`{ gte, lte }`, either left out), a `DateTime` its `Date`, alone or
  as a range's bound, any other value itself. Every field becomes a condition, so a caller writes
  a where as a literal of its type's fields, never a record whole. No method writes a Drizzle
  operator, copies a field, picks a where's fields or tests which it holds. A read by either of
  two keys, as its repository's `Keyed` names them, takes a where per key.
- **Purpose:** one function turns the model's values into the filter, and the compiler checks a
  where written as a literal.

```diff
- orders.getOne({ id, note: { isNull: true } })             // the caller speaks Drizzle
+ orders.getOne({ id, note: Option.none() })
- orders.getMany({ customerId, status: Option.fromUndefinedOr(query.status) })  // a null column
+ orders.getMany({ customerId, ...(query.status === undefined ? {} : { status: query.status }) })
- repository.selectOne({ id, note: Option.getOrElse(note, () => ({ isNull: true })) })  // a method writes an operator
+ repository.selectOne(Where.encode(where))
- orders.getOne(order)                                      // every field of the record a condition
+ orders.getOne({ id: order.id, customerId: order.customerId })
```
