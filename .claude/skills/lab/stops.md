# The owner's stops

Each pair below is a fix the owner accepted after a stop in a lab: a before → after on an
`Order`, which stands for any model, and one line why. A pair a code rule comes to state is
deleted here: the rule is its author.

## The questions

1. What breaks if this is removed?
2. Is it already in Effect, Alchemy or the code, for every signature proposed, in a reply as in a
   Shape (the same verb's neighbour, `path:line`; the value's module in `repos/effect`)? If it is a
   new abstraction, which construct is its precedent (`path:line` in `repos/`), and which of that
   construct's mechanisms does this shape copy (what it brands, what tsc refuses, which context it
   takes per run, what a missing piece's error says, what it provides)?
3. Is the rule a pure function in the model, in a module? A value a rule reads (a price, a
   limit, a rate) and the formula over it are the rule's: a module's `domain/`, never the kernel,
   even when a unit the owner placed in the kernel computes with it
   (`rules-and-models-stay-in-modules`, `.claude/rules/design/modules.md`).
4. Is each method named for what it returns, with no pass-through and no probe, and is each new
   purpose a unit that wraps or composes, the units below unedited? What is a pass-through:
   [minimal.md](../../rules/design/minimal.md#deletion-test).
5. Does each test helper sit beside its one test?
6. Who reads this type, field, error or method: a branch in code, an operator? None: not written.
7. Does each unit know only its own, a service and a model nothing of who calls them (a queue, a
   redelivery, a request)?
8. Does the flow read top to bottom, its failures in one tail, no function taking its step?
9. Is it the shape its neighbours have: the same verb, argument order and file kind?

## The stops

**One noun, and the path says what a delete means.**
Why: a second noun for the same thing doubles its routes, ids and glossary entry, while the path
already tells the delete of the thing from the delete of its link.

```text
// before: a saved address renamed where an order uses it, so that its delete can mean "unlink"
DELETE /addresses/:addressId
PUT    /orders/:orderId/destinations/:addressId
DELETE /orders/:orderId/destinations/:addressId
```

```text
// after: one noun; the top-level route is the thing, the nested one its link
DELETE /addresses/:addressId                  the address itself
PUT    /orders/:orderId/addresses/:addressId  link
DELETE /orders/:orderId/addresses/:addressId  unlink; the address stays
```

**A use case writes only what its own actor owns.**
Why: a record of the next actor written ahead (a reserved id, a pending row) is a second place
that must agree with the handler that really produces it, and a failure there has no home.

```text
// before: placing an order reserves the shipment and writes it as pending
placeOrder → insert order, insert shipment(pending), send OrderPlaced(shipmentId)
```

```text
// after: the order is stored and the event sent; the warehouse's handler writes the shipment
placeOrder → insert order, send OrderPlaced(orderId)
OrderPlaced handler → insert shipment, or the shipment's failure with its cause
```

**Reuse by a record that names its source; the bytes are stored once.**
Why: a copy of the bytes doubles storage and drifts, and a link table is a second noun; a record
of the reuse with a `sourceId` keeps one way to read, list and delete.

```text
// before: an invoice reused on a second order as a copy, or through a table of links
invoices(id, orderId, objectKey)          a copy per order
invoice_links(invoiceId, orderId)         a second noun
```

```text
// after: the second order's own record names the first; one object in the bucket
invoices(id, orderId, objectKey, sourceId)
```

**A diff and a read take what Effect and the neighbour already have.**
Why: a shape invented in a reply (a `Record` built from rows, a new read verb) passes every check
and adds a name, where the value's module and the neighbouring service already hold the operation.

```text
// before: rows rebuilt as a Record to compare, a read verb of its own
OrderPrices.build(rows); diff(prices: Record, current: Record); findOne(where): Option<Order>
```

```text
// after: Effect's Array over one shape; the neighbour service's verbs
Arr.differenceWith(isSame)(wanted, stored), then Arr.partition into { create, update }
list(); getOne(where) failing <Model>NotFoundError
```
