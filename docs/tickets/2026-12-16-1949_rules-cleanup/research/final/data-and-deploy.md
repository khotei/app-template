Loads on: the **Data** section on the files that declare tables, entities, repositories and models, on the services that read and write through them, and on the shared data packages; the **Deploy** section on the stack, the files that build each process's `Layer` and every file that acquires a resource or reads a stack's value. The `paths:` patterns of both are the project's, kept with its lines and rewritten when the set is pasted elsewhere. Placed as four files of at most 120 lines each: `data/tables.md` (`invariant-held-by-the-database`, `implied-value-is-stored`, `drizzle-descending-index-states-its-null-order`), `data/models.md` (`stored-record-declared-once`, `storage-crossed-in-one-place`, `effect-model-variants`), `data/repositories.md` (`repository-question-is-a-where`, `write-names-its-rows`, `write-opens-no-transaction`, `update-writes-only-what-it-changes`, `drizzle-where-is-its-filter`), `deploy.md` (the Deploy section).

# Data and deploy

## Data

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

### stored-record-declared-once
- **Subject:** a stored record's model, and every shape the record takes: the row a read decodes,
  the row an insert or an update encodes, the body the API serves.
- **Requirement:** one field list states every shape. Each field declares on itself:
  - whether a write generates it (an id at insert, a time at insert or at each update);
  - which writes may set it: a field the insert alone sets is left out of updates, whether or not
    anything updates it today;
  - whether the API may serve it;
  - whether only a read of another table fills it.

  No shape of the record is written by hand beside the field list.
- **Applicability:** models of stored records.
  - A read model, a shape a query builds from rows across records for an answer alone and never
    writes, is a plain schema built by its constructor; so is a record no table holds (a request).
  - A type derived from the field list (a pick of fields a method takes) is no shape written by
    hand.
  - The storage's own types, typed from the table (the entity, a where, the columns a write may
    set), are the storage's side, not shapes of the model.
- **Purpose:** each field's flow is stated once, so no write shape or served shape repeats a
  field's rule, and a new field reaches every shape by one line. A shape written by hand drifts
  from the list: an update sets a field only the insert may set, or the API serves a hidden one.
- **Tier:** strict.

### storage-crossed-in-one-place
- **Subject:** code that moves a value between the domain and storage: a record to its row and
  back, a service's where to the storage's filter.
- **Requirement:** each crossing goes through the one shared function for its direction, which
  takes the model or the where as it is. Nothing between the service's where and the storage's
  filter copies, picks or tests the where's fields, and no code above the crossing encodes a row,
  decodes one or writes a storage operator.
- **Applicability:** code that reads or writes storage through a model, through the shared
  function per direction that the project's instructions name.
  - A model stored in a second form (another table) crosses to it through a function of its own
    for that form; the model's own function stays the row of its one table.
  - A read model is built by its constructor over the storage's row.
  - A value already in the storage's own types, or one that never reaches storage, crosses nothing.
  - A where written as a literal of values a unit holds, by a caller for a service or by a service
    for its storage (a record key and the status it read), is a where of its own, handed to the
    crossing as it is.
- **Purpose:** one place decides each translation, so a change to a column's encoding or to the
  filter's form lands once, and no caller speaks the storage's language. A where handed on as it
  is keeps every condition its caller wrote.
- **Tier:** strict.

### repository-question-is-a-where
- **Subject:** a repository's methods, what each takes and what each returns. A where is a
  question as data: an object each of whose fields is a condition on one field of the record. A
  record key is a field whose value names the records a question is about (the record's id, its
  parent's id).
- **Requirement:** each method takes its question as a where and answers in the entity's one shape:
  - one method per kind of statement: select one, select many, insert, update, delete, count,
    totals (sums over the rows the where selects);
  - a read or a write takes a where typed from the entity, one of its record keys required as a
    value or a list of values, or, for a read over every user's records, the bound that narrows it
    (a lower time), so no where matches every row; reads by either of several record keys take one
    where type whose members each require one record key;
  - an insert takes the table's whole row type, never a partial one;
  - every read returns the entity's one shape: a related record is a field the same query fills,
    one level deep, and a related record picked from several rows states its order in the read;
  - the storage answers the question whole: no filter runs in code after the read.
- **Applicability:**
  - an order or a limit is an option of a read and never changes its return type;
  - a value derived for each record (a signed URL) is a field every read fills;
  - a payload few callers need (an object's bytes) gets one method of its own, which returns the
    entity extended with it;
  - a totals read returns its read model's row, and a count a number;
  - a table whose rows belong to no user (a catalogue: one row per currency or per product
    offered) takes a where as any table does: a read names the keys it needs;
  - how a select-one reports absence, and who calls it not found, is outside this rule, as are the
    rows a write reaches and the transaction around it.
- **Purpose:** a new question adds no method and no answer type, and a caller decodes one type
  whatever it asked. A column an insert leaves out fails the type check. No caller sees rows it
  must drop. A single-row relation over many rows returns whichever row the database meets first,
  so an unstated order is a wrong answer, not a slow one.
- **Tier:** strict: a record key (a value or a list) or the bound required, so no where matches
  every row; a single-row relation's order stated; the whole row on insert; form: one method per
  kind of statement, the one shape every read returns, no filter after the read.

### write-names-its-rows
- **Subject:** a repository write: which rows it reaches, what it returns, and what a missing row
  means.
- **Requirement:** it reaches only the rows its record key names; it returns nothing; and when it
  changes no row it names, it fails as a defect, which no caller catches to answer a refusal or a
  success.
- **Applicability:** relational writes. A condition a write adds beyond its record key (the status
  it read) narrows the same rows, and a miss under it is the same defect. A write to object storage
  is idempotent and never fails on a missing object. A write that measures what it stores (the
  bytes of an upload) returns the measure. A typed answer to a lost race is added behaviour,
  outside this rule. The type of the where a write takes, which requires its record key, is
  outside it too.
- **Purpose:** a write never reaches rows it did not name. The caller checked the rule first, so a
  missing row means a lost race or a gone record, not an answer a caller should branch on.
- **Tier:** strict: the rows it reaches, and a miss failing as a defect no caller catches; form: it
  returns nothing.

### write-opens-no-transaction
- **Subject:** a repository write, and the transaction around it.
- **Requirement:** a write is one statement and opens no transaction.
- **Applicability:** relational writes. Rows that must commit together are one write per table;
  which unit opens the transaction that commits them, and through what, is settled with the flow
  that orders them. Object storage joins no transaction.
- **Purpose:** one place decides what commits together: the flow that orders the writes. A write
  that opened its own transaction would commit apart from its neighbours, and a statement that
  wrote two tables would hide a write from that flow.
- **Tier:** strict.

### update-writes-only-what-it-changes
- **Subject:** the fields an update hands to storage.
- **Requirement:** only the fields it changes, with those its record's declaration generates at
  each update (an update time): `{ note }`, not `{ ...order, note }`.
- **Applicability:** an update that writes a record as it was read, every column, runs under a
  guard on the field each rival write moves (its status), so a rival's change makes the update
  miss.
- **Purpose:** a column a rival changed between the read and the write keeps its value.
- **Tier:** strict.

### effect-model-variants
- **Subject:** the declaration of a stored record's model and its fields in Effect's `Model`
  module (`effect/schema`).
- **Requirement:** a stored record is a `Model.Class`, a record no table holds a `Schema.Class`;
  each field is declared by the variant helper for its kind:
  - an id the insert generates: `Model.UuidV7Insert(OrderId)`;
  - the times: `Model.DateTimeInsertFromDate` (created), `Model.DateTimeUpdateFromDate` (updated);
  - a field the insert alone sets: `CustomerId.pipe(Model.FieldExcept(['update', 'jsonUpdate']))`,
    written inline;
  - a field the API may not serve, a secret included: `Model.Sensitive`;
  - a record of another table a read fills: `Model.FieldOnly(['select'])`.

  Ids and times come only from these variants, never from a service (`DateTime.now`, a generator
  of its own), and no rule compares a new record's two times.
- **Applicability:**
  - Effect 4's `Model` module, marked unstable: another version's names may differ.
  - A select-only field takes a constructor default (an `Option` defaulting to none) only where
    code builds the record without the related record (a new record before its first read). A
    field typed as the related record itself, not an `Option`, takes none, so a construction that
    leaves it out fails to compile.
- **Purpose:** the class is what a read decodes, `.insert` and `.update` what a write encodes,
  `.json` what the API serves. The variants generate the ids and the times, so no service makes
  one. Each time is its own read of the clock, so a new record's two times may differ.
  `Model.Sensitive` leaves its field out of every json variant. The class's constructor takes the
  select variant's fields, so it requires a select-only field unless a default gives one, and a
  default where every record has the related one would let a construction drop it unseen.
- **Tier:** strict.

```ts
export class Order extends Model.Class<Order>('Order')({
  id: Model.UuidV7Insert(OrderId),
  customerId: CustomerId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  status: OrderStatus.pipe(Schema.withConstructorDefault(Effect.succeed('placed' as const))),
  createdAt: Model.DateTimeInsertFromDate,
  updatedAt: Model.DateTimeUpdateFromDate,
  shipment: Schema.OptionFromNullOr(Shipment).pipe(
    Schema.withConstructorDefault(Effect.succeedNone), // an order is placed before it ships
    Model.FieldOnly(['select']),
  ),
}) {}
```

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
  object needs another idiom. The service's where reaches this filter through its own crossing.
- **Purpose:** Drizzle types and renders the filter, so no encoder of ours builds SQL. Drizzle
  renders an empty filter to no condition at all, which a statement runs over every row. A
  relational query aliases its table, so a condition on the table's constant names a table the
  query does not read under that name.
- **Tier:** strict.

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

## Deploy

### disposable-resource-in-the-scope-that-closes-it
- **Subject:** code that acquires a resource with a finalizer (a pool, a connection, a stream, a
  temporary database, bucket or queue), and the scope it acquires it in: what a runtime closes at
  the end of a span of work, running the finalizers registered in it.
- **Requirement:** a close sure to run releases it, never code by hand:
  - it is acquired in a scope whose close is sure to run and which lasts as long as it is used;
  - on a host whose init scope may never close (a serverless instance), the init resolves services
    and settings and acquires nothing with a finalizer; each invocation acquires such a resource in
    its own scope;
  - a resource an object store keeps open past a crashed process (an incomplete multipart upload)
    also has the object store's own expiry (a bucket rule that aborts incomplete uploads).
- **Applicability:** any runtime with scoped acquisition (a scope object, `using`,
  `try`/`finally`). In a test the case is the scope; which environment a case owns is outside this
  rule. A long-running server keeps its root scope for its whole life and may open one pool at
  start. The serverless case covers AWS Lambda and edge workers, and a process host that moves
  onto one of them.
- **Purpose:** a finalizer that never runs keeps a socket open while a function is frozen, and a
  cleanup by hand that a failure skips leaves state for the next case. A crashed process runs no
  finalizer, so only the object store can drop what it left open.
- **Tier:** strict.

### alchemy-stack-value-not-read-at-plan
- **Subject:** code an Alchemy plan evaluates (a function's init and each `Layer` built in it) that
  reads a value the stack owns, one the stack learns as it deploys: a resource's physical name,
  address, URL or credentials. The plan is the phase in which Alchemy runs a function's init on
  the deployer's machine to learn what it uses; a binding is a function's declared use of a
  resource, which grants the function that resource and gives it the resource's address where it
  runs.
- **Requirement:** it never reads such a value through Effect's `Config`: a deployed function takes
  it from the resource's binding, and a long-running process, which the plan never runs, takes it
  from what the stack hands it (an env file the stack writes, a command's environment).
- **Applicability:**
  - Alchemy stacks that deploy functions.
  - A value the code chose itself, which the stack only passes into the function's environment as
    it is (which handler a shared entry runs), is outside it: the code knows it before any deploy,
    so the deployer's shell holds no value the stack learns for the plan to bind in its place.
  - A secret or another setting only the operator knows (a log level), read by its unit's own
    construction, is outside it: the plan's read is how such a setting reaches the function.
  - Which unit supplies a setting at all is outside this rule.
- **Purpose:** during the plan, Alchemy answers each `Config` read from the deployer's environment
  and binds the value it found into the function's environment as a secret, so a stack-owned value
  read there ships the deployer's shell value, not the stack's.
- **Tier:** strict.

## Derived, not written

- A stored record is a `Model.Class` whose variants are its every shape: stored-record-declared-once + effect-model-variants.
- A set-once field is `FieldExcept(['update', 'jsonUpdate'])` inline, updated today or not: stored-record-declared-once + effect-model-variants.
- A nested record of another table is `FieldOnly(['select'])`, so no write or json shape carries it: stored-record-declared-once + effect-model-variants.
- After an Effect bump each `Model` name is checked at the new pinned source: library-facts-from-the-pinned-version (always) + effect-model-variants.
- Rows are coded only by the shared crossing, and ids and times come only from the variants: storage-crossed-in-one-place + effect-model-variants.
- No storage operator outside the crossing, and no SQL outside the shared renderer: storage-crossed-in-one-place + drizzle-where-is-its-filter.
- A filter lives in the where and a relation's consequence in the table, neither in code after the read: repository-question-is-a-where + invariant-held-by-the-database.
- A write's record key is required by its type and its reach limited to the rows it names: repository-question-is-a-where + write-names-its-rows.
- A guarded update that a rival's move made miss dies as a defect: update-writes-only-what-it-changes + write-names-its-rows.
- A delete is one statement, and its children go by the table's delete actions: write-opens-no-transaction + invariant-held-by-the-database.
- Rows of several tables that commit together are one write each, committed by one transaction of the module: write-opens-no-transaction + flow-commits-whole-or-writes-nothing.
- Each test case gets its own database, bucket or queue, released by the case's scope: disposable-resource-in-the-scope-that-closes-it + case-owns-its-environment.
- A serverless init builds the `Layer` every host shares and acquires the pool per invocation: disposable-resource-in-the-scope-that-closes-it + unit-closes-over-its-own-dependencies.
- A stack-owned value reaches a process from the env file the stack writes, and a secret through its client's own construction: alchemy-stack-value-not-read-at-plan + setting-read-by-who-knows-it.
- Each constraint the schema adds has its case on the database: invariant-held-by-the-database + backend-behaviour-proven-on-the-backend.

## Left out

- **repository-question-is-a-where:** "a new question is a new field of the where, never a new method or return type" (the return-type half stays): homed in `variation-is-a-value`, as the allocation moves it. The round-4 catalogue read with no where: removed, the rule binding a catalogue as any table.
- **invariant-held-by-the-database:** the count sentence ("checked before the write, an overshoot accepted"): the read's place is `flow-commits-whole-or-writes-nothing`'s, the overshoot `concurrent-rule-is-a-guard-in-the-write`'s; this rule keeps only that such a rule takes no constraint. "The model's own check still runs first" moves from the Requirement to the Purpose, as the check's place is `method-applies-its-own-rules`' and `flow-commits-whole-or-writes-nothing`'s. Removed with the code to change: the round-4 allowance of no delete action for a child under a parent nothing deletes yet, and the `check` exception "the values allowed must grow without a migration". The example "a flag that follows from another column" is replaced, as `implied-value-is-stored` keeps such a flag derived.
- **write-opens-no-transaction:** "the service that orders those writes commits them in one transaction, through the one way the codebase opens one": homed in `flow-commits-whole-or-writes-nothing` (RD A4, "of this module").
- **write-names-its-rows:** the typed answer to a lost race (homed in `behaviour-only-as-asked`) and the absence of a select-one (homed in `not-found-is-a-value-below-its-reader`) are named by kind, not stated.
- **effect-model-variants:** its "marked unstable, checked at an upgrade" clause: derived from `library-facts-from-the-pinned-version` + this rule.
- **storage-crossed-in-one-place:** "a caller writes the where as a literal of the fields it filters by": homed in `argument-shapes-derive-from-the-model` (RC F11); this rule keeps only the crossing.
- **disposable-resource-in-the-scope-that-closes-it:** "bindings" dropped from the init's list, as "binding" is defined only in the Alchemy idiom, which loads on fewer files.
- Every name of this application the old blocks carried (the row codec, the where encoder and the filter renderer, the keyed where type, the entity's statement group, the constraint names, the transaction runner, the emulator, the vendored paths): facts K3, K4, K5, A7, A8, C6, C11 of the allocation, not rules.
