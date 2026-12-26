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

# Data: a question as a where, the writes of a repository, its filter

### repository-question-is-a-where
- **Subject:** a repository's methods, what each takes and what each returns. A where is a
  question as data: an object each of whose fields is a condition on one field of the record. A
  record key is a field whose value names the records a question is about (the record's id, its
  parent's id, or the user the records belong to).
- **Requirement:** each method takes its question as a where and answers in the model's one shape,
  decoded:
  - one method per kind of statement: select, insert, update, delete, count, totals (sums over the
    rows the where selects), and `getOne`, the select with a limit of one whose absence fails;
  - a read takes a where typed from the model, one of its record keys required as a value or a list
    of values, or, for a read over every user's records, the bound that narrows it (a lower time),
    so no where matches every row; reads by either of several record keys take one where type whose
    members each require one record key;
  - an insert takes the whole record of any variant, made by its caller, its id and times included,
    less the relations a read alone fills, and requires each such field;
  - an insert and an update take one record or a list by overloads, whether or not a caller hands a
    list yet, and answer in kind, an empty list writing nothing;
  - every read returns the model, decoded: a related record of its aggregate is a field the same
    query fills, one level deep, and a related record picked from several rows states its order in
    the read;
  - the storage answers the question whole: no filter runs in code after the read.
- **Applicability:**
  - an order or a limit is an option of a read and never changes its return type;
  - a value derived for each record (a signed URL) is a field every read fills;
  - a payload few callers need (an object's bytes) gets one method of its own, which returns the
    model extended with it;
  - a totals read returns its read model's row, and a count a number;
  - a table whose rows belong to no user (a catalogue: one row per currency or per product
    offered) takes a where as any table does, a read naming the keys it needs, except for the one
    reader that compares the catalogue whole against its source (a sync from a supplier's price
    list): that read takes no where, and its comparison is no filter after the read;
  - how a select-one reports absence, and who calls it not found, is outside this rule, as are the
    rows a write reaches and the transaction around it.
- **Purpose:** a new question adds no method and no answer type, and a caller gets one decoded
  type whatever it asked. A column an insert leaves out fails the type check. No caller sees rows
  it must drop, and a filter after a read with a limit returns fewer rows than asked. A single-row
  relation over many rows returns whichever row the database meets first, so an unstated order is a
  wrong answer, not a slow one.
- **Tier:** strict: a record key (a value or a list) or the bound required, so no where matches
  every row; a single-row relation's order stated; every insert field required on insert; an empty
  list writing nothing; no filter after a read with a limit; form: one method per kind of statement,
  the list overload, the one shape every read returns, no filter after any other read.

### write-names-its-rows
- **Subject:** a repository write: which rows it reaches, what it returns, and what a missing row
  means.
- **Requirement:** it reaches only the row its record's own key names; an insert returns what it
  was handed, an update the record as stored, its update time renewed (`OrderRepository.update` →
  `ShippedOrder`), a relation it holds as it was handed; a delete returns nothing; when it changes
  no row it names, it fails as a defect, which no caller catches to answer a refusal or a success.
- **Applicability:** relational writes. A condition a write adds beyond its record key (the status
  it read), always its caller's choice, narrows the same rows, and a miss under it is the same
  defect. An update of a list is one such write a record, under one condition for all, and its
  first miss ends it. No typed error of the write stands in for the defect, be the record gone or
  the race lost (`OrderRepository.update` fails `OrderNotFoundError` → it dies): a flow that must
  refuse its user reads the record before the write and takes its refusal from that read. A write
  to object storage is idempotent and never fails on a missing object. A write that measures what
  it stores (the bytes of an upload) returns the measure. A write of a row no model declares, whose
  value must stay out of a trace (a credential stored beside its customer), takes that row alone and
  returns nothing. The type of a write's added condition is outside this rule.
- **Purpose:** a write never reaches rows it did not name. The caller checked the rule first, so a
  missing row means a lost race or a gone record, not an answer a caller should branch on.
- **Tier:** strict: the rows it reaches, a miss failing as a defect no caller catches, and a value
  that must stay out of a trace not returned; form: what it returns otherwise.

### write-opens-no-transaction
- **Subject:** a repository write, and the transaction around it.
- **Requirement:** a write is one statement, an update of a list one a record, and opens no
  transaction.
- **Applicability:** relational writes. Rows that must commit together are one write per table;
  which unit opens the transaction that commits them, and through what, is settled with the flow
  that orders them. Object storage joins no transaction.
- **Purpose:** one place decides what commits together: the flow that orders the writes. A write
  that opened its own transaction would commit apart from its neighbours, and a statement that
  wrote two tables would hide a write from that flow.
- **Tier:** strict.

### update-takes-the-record-just-read
- **Subject:** the record a caller hands to an update, which writes its every column.
- **Requirement:** it is made from a read right before the write (`new PlacedOrder({ ...order, note
  })`), after any call to the outside and inside the transaction where one is open; where a rival's
  change must win or must stop the write, the update states that column as read as its condition.
- **Applicability:** a record a move of its status made is written under the status it left, which
  stands for that read where only such moves change the record (`the order read again after the
  payment, then shipped` → `orders.update(shipped, { status: [paid.status] })`).
- **Purpose:** the write puts back every column as the copy holds it, so the older the copy, the
  more changes of others it undoes; one made between that read and the write is still lost, but
  for a column the condition names.
- **Tier:** strict.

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
