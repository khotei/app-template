---
paths:
  - "kernel/data/**"
  - "application/*/*/data/**"
  - "application/*/*/domain/**"
  - "application/*/*/services/**"
  - "packages/db/**"
  - "packages/schema/**"
---

# Data: what a table holds, a stored implied value, a descending index

### invariant-held-by-the-database
- **Subject:** a table, a column or a foreign key that stores rows a rule binds: a rule that a
  writer past the code's own checks (a script, a new path), or two writers at once, could break,
  and a child row whose life is bound to its parent's.
- **Requirement:** the table declares the constraint that holds the rule:
  - one active record per parent: a partial unique index over the active statuses;
  - a reference that must stay inside one parent (a column copied from the parent, a child naming
    a sibling of the same parent): a foreign key over the pair (`(order_id, customer_id)` →
    `orders (id, customer_id)`);
  - each check the code makes on a value before it stores it, in the model or in the type a write
    takes (a closed set, a range, a length, a pattern; in a document column, each field's type
    and checks): a `check` for each of them that SQL can state, which never refuses a value the
    code accepts, unless the column's type already refuses what it refuses;
  - a relation across the columns of one row that the code's business rules keep together, though
    the model checks no such relation (a failure stored exactly when the status is failed, a
    tracking number present exactly when the status is shipped): a `check` that states it;
  - a child that a total over a past period sums (a charge a monthly quota counts): a foreign key
    with no delete action, so the parent's delete is rejected; any other child: `ON DELETE
    CASCADE`, so it dies with its parent, work a concurrency limit counts while in flight
    included.
- **Applicability:**
  - Relational storage. Object storage, which no foreign key reaches, takes none.
  - A rule over the values a record held when it was read (its status), which a write re-asserts
    in its own condition, takes no constraint; neither does a rule no constraint can express, such
    as a count across a customer's records, which is checked where the flow reads.
  - A closed set's `check` binds though the set grows: each new member is a migration, and a
    column whose rows outlive a member (a line of a discontinued product) keeps that member in
    its `check`.
  - A document column (JSON) takes its `check`s on each field by the field's path, the field's
    own type (a string, an integer) among them: the row's decode refuses a wrong document only on
    read, after it is stored.
  - Every foreign key from a child to the record it belongs to (an order's customer, a line's
    order) takes its delete action from the list above, whether or not anything the system runs
    deletes that parent today. A foreign key to a record the row only names and does not belong
    to (a line's product) is outside that list.
- **Purpose:** a check before the write lets a second writer through, and a script or a new path
  skips it; the table's rejection is the one no path skips. The model's checks and the business
  rules still run first, so a caller meets a refusal it can read and the table stays the
  backstop. A cascade over the rows a total over a past period sums would drop them and reset the
  total; work in flight ends with its parent, so a concurrency limit rightly stops counting it.
  A delete action chosen only once a delete exists is chosen by whoever writes that delete, after
  the rows it reaches were stored.
- **Tier:** strict.

### implied-value-is-stored
- **Subject:** a value of one record that its other rows imply (an order's total of its lines), and
  the reads that need it.
- **Requirement:** it is a column, which every transaction that changes those rows also updates;
  it is not computed again on each read.
- **Applicability:**
  - a value derived from the record's own values, or from the one row its read already nests (its
    state), stays derived on read;
  - a value computed for each record without reading other rows (a signed URL) is no such value;
  - a total a query answers over many records for a window it is given (a customer's spend
    this month) is a read model, not a value of one record;
  - a link to other rows (the ids of a record's children) is no implied value: the child's foreign
    key holds it, and no column or array copies it.
- **Purpose:** a read costs no second query for the value, and a nested row already holds what can
  be derived from it. The column is kept by the same writes that change its rows. A list of ids
  beside a foreign key drifts from it, and no constraint can hold a foreign key on an array's
  elements.
- **Tier:** strict: a stored implied value updated by every transaction that changes its rows, and
  no column or array copying a foreign key; form: whether a value is stored or derived on read.

### drizzle-descending-index-states-its-null-order
- **Subject:** an index declared in Drizzle for a query that sorts a column in descending order on
  Postgres.
- **Requirement:** the column is `.desc().nullsFirst()`, never `.desc()` alone.
- **Applicability:** Drizzle ORM v1 indexes over Postgres. An index for an ascending order needs
  nothing, as both defaults agree there. An index for a query that states `NULLS LAST` takes
  `.desc()` alone.
- **Purpose:** Drizzle's `desc()` keeps its nulls-last default and drizzle-kit renders
  `DESC NULLS LAST`, while Postgres sorts `ORDER BY … DESC` nulls first, an order that index
  does not hold.
- **Tier:** form.
