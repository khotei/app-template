---
paths:
  - "**/*.ts"
---

# Composition: wrap or compose

Less code in each unit, never fewer units: [minimal.md](minimal.md).

### unit-keeps-one-purpose
- **Subject:** every unit: a model's function, a domain service, a util or a use case.
- **Requirement:** it starts simple and keeps the one purpose it was made for, one reason to
  change ([name-and-body.md](name-and-body.md), 5, measures it); the code grows by new units over
  it, and each interface stays deep: much behaviour behind few methods, argument and return
  shapes, error modes.
- **Purpose:** a fix lands in one place and its tests stay its own, and a new purpose leaves the
  tested units and their callers as they were. Decision:
  [Composition: wrap or compose](../../../docs/knowledge/decisions.md#composition-wrap-or-compose).

## Where a change goes

Ask in order; the first yes decides:

1. **A fix, or the unit's own purpose extended** (one more field of its model, one more `where`
   field of its read, one more row of its table, a method its purpose lacks, such as a guarded write
   of its records) → edit the unit.
2. **Every holder must get it, behind the same interface** (a guard each write passes, an
   audit, a retry) → **wrap**: a unit of the same interface around the old one, which stays as
   it is. A service's wrap is a `layer<Variant>` that reads the same tag below and provides it
   again, the spread forwarding what it leaves as is; a service composed over the wrapped one
   takes it under its `layerNoDeps` ([effect/layers.md](../effect/layers.md)).
3. **A capability or rule only some callers need, over units of one model** → **compose**: a
   unit named for what it adds (`<Aspect><Model>Service`, `ensure<Combined>`), built from the old
   ones; a caller that needs only the old one keeps it.
4. **An order of calls over several models of one module, their transaction or their sends** →
   the module's `<Verb><Model>Service`, or `<Verb><Model>Facade` when another part calls it
   ([its role](layering.md#ports-and-domain-services)), but an order of writes to one aggregate's
   models in their transaction → its `Aggregate<Root>Service` when it has one
   ([layering.md](layering.md#aggregate-service-writes-its-models)), the command's order
   (another module's check, the sends, interruption) staying that service's or facade's; an
   order of two modules' writes, or what an entry adds to one service's call (the event a
   module's fact raises after it), → a use case; a check another module answers before one
   module's flow → that module's `<Name>Facade`, calling the other's
   ([decision](../../../docs/knowledge/decisions.md#use-cases-above-the-modules)).

```ts
// a wrap, a static beside `layer`: each holder from this layer gets the audit; `make` is unedited
static readonly layerAudited = Layer.effect(
  this,
  Effect.gen(function* () {
    const inner = yield* OrderService
    const audit = yield* AuditLog
    const remove = Effect.fn('OrderService.delete')(function* (id: OrderId) {
      yield* inner.delete(id)
      yield* audit.record(id)
    })
    return OrderService.of({ ...inner, delete: remove })
  }),
).pipe(Layer.provide(this.layer))
```
