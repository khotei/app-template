---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# TypeScript: a type parameter that carries a variant

### generic-carries-the-variant
- **Subject:** a function whose answer's type depends on which variant of a union its argument is (a
  read whose where names a status, an insert of one variant), and a model class one of whose fields
  is such a union of its own aggregate (an order's note read with its shipment, of any status).
- **Requirement:** it carries that variant by a type parameter bound by the union
  (`insert<O extends OrderInsert>(order: O): O`), never by an overload per variant, a second class
  made only to narrow that field, or a wide answer the caller narrows. The class defaults the
  parameter to the union (`OrderNote<S extends Shipment = Shipment>`), narrows the field by it
  (`declare readonly shipment: S`) and takes its own type, the parameter named, in a constructor
  that hands every argument on untouched
  (`constructor(fields: OrderNote<S>, options?: Schema.MakeOptions) { super(fields, options) }`).
  Its factory, which makes the model's values, is generic over what it is handed
  (`(shipment: S) => OrderNote<S>`), and the function that picks the variant names it
  (`OrderNote<PackedShipment>`).
- **Applicability:** TypeScript 7; the class one built by Effect 4's `Schema.Class` or
  `Model.Class`, whose own constructor takes the default's fields. A function whose answer's type is
  one whatever variant it is given, or none of whose callers names a variant, takes the union
  itself; so does a class none of whose users names one. A field whose variant the record's own
  status or kind decides is declared as that variant in its case's class.
- **Purpose:** the caller gets the variant it passed with no cast and no check of its own, and a new
  variant needs no new overload or class. Without that constructor a wrong variant compiles.
- **Tier:** strict: that constructor; form: the rest.
