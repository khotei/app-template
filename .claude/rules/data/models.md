---
paths:
  - "application/core/kernel/data/**"
  - "application/core/modules/*/*/infra/data/**"
  - "domain/*/*/*/*.ts"
  - "application/core/modules/*/*/services/**"
  - "application/core/modules/*/*/use-cases/**"
  - "application/core/modules/*/*/controllers/**"
  - "application/core/packages/db/**"
  - "packages/schema/**"
  - "api/**"
---

# Data: one declaration of a record, one crossing, Effect's model variants

### stored-record-declared-once
- **Subject:** a stored record's model, and every shape the record takes: the row a read decodes,
  the row an insert or an update encodes, the body the API serves.
- **Requirement:** one field list states every shape. Each field declares on itself:
  - whether it is generated (an id or a time for a new record, a time at each update);
  - which writes may set it: a field the insert alone sets is left out of updates, whether or not
    anything updates it today;
  - whether the API may serve it;
  - whether only a read of another table fills it.

  No shape of the record is written by hand beside the field list.
- **Applicability:** models of stored records.
  - A read model, a shape a query builds from rows across records for an answer alone and never
    writes, is a plain schema built by its constructor; so is a record no table holds (a request).
  - A type derived from the field list (a pick of fields a method takes, a type parameter that
    narrows a field to one variant of its own type) is no shape written by hand.
  - The storage's own types, typed from the table (its row, the storage's filter), are the
    storage's side, not shapes of the model.
- **Purpose:** each field's flow is stated once, so no write shape or served shape repeats a
  field's rule, and a new field reaches every shape by one line. A shape written by hand drifts
  from the list: an update sets a field only the insert may set, or the API serves a hidden one.
- **Tier:** strict.

### storage-crossed-in-one-place
- **Subject:** code that moves a value between the domain and storage: a record to its row and
  back, a caller's where to the storage's filter.
- **Requirement:** each crossing goes through the one shared function for its direction, which
  takes the model or the where as it is. Nothing between the caller's where and the storage's
  filter copies, picks or tests the where's fields, and no code above the crossing encodes a row,
  decodes one or writes a storage operator.
- **Applicability:** code that reads or writes storage through a model, through the shared
  function per direction that the project's instructions name.
  - A model stored in a second form (another table) crosses to it through a function of its own
    for that form; the model's own function stays the row of its one table.
  - A read model is built by its constructor over the storage's row.
  - A value already in the storage's own types (an order or a limit given as the storage's typed
    read option), or one that never reaches storage, crosses nothing.
  - A where written as a literal of values a unit holds, by a caller for a service or by a service
    for its storage (a record key and the status it read, the fields of the where it was given, a
    write's record key beside its caller's condition), is a where of its own, handed on as it is.
- **Purpose:** one place decides each translation, so a change to a column's encoding or to the
  filter's form lands once, and no caller speaks the storage's language. A where handed on as it
  is keeps every condition its caller wrote.
- **Tier:** strict.

### effect-model-variants
- **Subject:** the declaration of a stored record's model and its fields in Effect's `Model`
  module (`effect/schema`).
- **Requirement:** a stored record is a `Model.Class`, or, where its fields differ by its status or
  kind, a `Model.Union` of one `Model.Class` per case; a record no table holds is a `Schema.Class`,
  a value one JSON column holds a `Schema.Struct`; each field is declared by its kind's helper:
  - an id generated for a new record: `Model.UuidV7Insert(OrderId)`;
  - the times: `Model.DateTimeInsertFromDate` (created), `Model.DateTimeUpdateFromDate` (updated);
  - a field the insert alone sets: `CustomerId.pipe(InsertOnly)`, by the one shared modifier the
    project's instructions name, `InsertOnly = Model.FieldExcept(['update', 'jsonUpdate'])`, never
    by the call at the field;
  - a field the API may not serve, a secret included: `Model.Sensitive`;
  - a record of another table a read fills: `Model.FieldOnly(['select'])`.

  Each class of a union spreads first one plain object of the columns its cases share, a column
  only some cases fill declared there as the never-filled field the project's instructions name;
  it then declares its discriminant and, again under the same key, each such column its case
  fills; never a class's `extend` nor a function that returns a class. The union is `Model.Union`
  of the classes, tagged by the function the project's instructions name, which keeps the variant
  schemas (`.json`) that `Schema.toTaggedUnion` alone drops from the union's type; a subset of the
  variants is a union of its classes built the same way.

  A new record's id and its created and updated times come only from these variants' defaults, run
  by the one function the project's instructions name; no rule compares the two.
- **Applicability:**
  - Effect 4's `Model` module, marked unstable: another version's names may differ.
  - A select-only field takes a constructor default (an `Option` defaulting to none) only where
    code builds the record without the related record (a new record before its first read). A
    field typed as the related record itself, not an `Option`, takes none, so a construction that
    leaves it out fails to compile.
- **Purpose:** the class is what a read decodes, `.insert` and `.update` what a write encodes,
  `.json` what the API serves. The variants generate a new record's id and its two times, so no
  service makes them. Each time is its own read of the clock, so a new record's two times may
  differ. `Model.Sensitive` leaves its field out of every json variant. The class's constructor
  takes the select variant's fields, so it requires a select-only field unless a default gives one,
  and a default where every record has the related one would let a construction drop it unseen.
- **Tier:** strict; form: a JSON column's `Schema.Struct`, a union's shared columns as one spread
  object, no `extend`, no function.

```ts
const orderFields = {
  createdAt: Model.DateTimeInsertFromDate,
  customerId: CustomerId.pipe(InsertOnly), // the project's one shared modifier
  id: Model.UuidV7Insert(OrderId),
  review: Schema.OptionFromNullOr(Review).pipe(
    Schema.withConstructorDefault(Effect.succeedNone), // an order is stored before its review
    Model.FieldOnly(['select']),
  ),
  trackingNumber: NeverFilled, // the project's never-filled field
}
// PlacedOrder is the same, with its own status alone
export class ShippedOrder extends Model.Class<ShippedOrder>('ShippedOrder')({
  ...orderFields,
  status: Schema.tag('shipped'),
  trackingNumber: TrackingNumber,
}) {}
export const Order = Model.Union([PlacedOrder, ShippedOrder]).pipe(
  tagUnion('status'), // the project's tagging function
)
```
