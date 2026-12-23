---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# TypeScript: where a named function or fixed value lives, how a static reaches its class, overloads, a key order a library reads

### operations-grouped-by-meaning
- **Subject:** an exported function that is no service's method, and a single fixed value written
  in the code (a number, a string, a duration, a pattern), not one read at run time (a setting's
  declaration).
- **Requirement:** the function is a static of the group named for its meaning (`OrderLabel.build`),
  a group of one member included; a group is a class that holds only statics and is never
  instantiated. A fixed value that one class of its file alone reads is a `static readonly` of
  that class, read as `OrderPolicy.maxLines`; one that two classes, a top-level function, another
  file or its class's own `extends` expression read (the class is not yet defined there) is a
  top-level constant of the file that declares it.
- **Applicability:** TypeScript 7, in every folder, scripts and deployment code included. It
  does not hold for:
  - test support, whose place follows the tests that use it;
  - an unexported function, whose place follows how many flows use it;
  - a construction that provides a service to its dependants, whose form follows that service;
  - a factory named for what it makes, each call declaring or returning one instance: a class a
    caller extends, a resource a deployment stack declares, a component a UI framework renders,
    one per element of a list;
  - a schema that a group of schemas exports (`MoneySchemas.Cents`), a static of that group, a
    group of one member included;
  - a list, a lookup table or an object literal;
  - a value written once, inline, at its only use, which no declaration holds.

  A test that reads the value is not counted among its readers.
- **Purpose:** every operation of one meaning is found under one name, and the group's name at
  each call says what kind of operation it is without opening it; a value one class uses sits
  with the code that reads it and is found at that class, and a value several places read sits
  where none of them owns it.
- **Tier:** form

```diff
- export const buildOrderLabel = (order: Pick<Order, 'id'>) => …   // found only by a search
+ export class OrderLabel { static readonly build = (order: Pick<Order, 'id'>) => … }
```

### static-calls-static-by-class-name
- **Subject:** the body of a static function (a static method, or a static field holding an
  arrow, a `function`, a generator or a function a library wraps) where it names its own class,
  or calls or reads another static of it.
- **Requirement:** it names the class (`OrderPolicy.ensureOpen(order)`, `OrderPolicy.maxLines`),
  never `this`.
- **Applicability:** TypeScript 7, every form of static function. It does not hold for a static
  field's initializer, evaluated once as the class is defined with `this` bound to it
  (`static readonly blank = this.build('')`); for an instance member, whose `this` is the
  instance; nor for a static a base class declares to act on whichever subclass it is called on.
- **Purpose:** a static written as a method, a `function` or a generator loses `this` once it is
  held as a value (`const { ship } = OrderFactory`) and fails at the call; only an arrow keeps
  it. Naming the class works in every form, so neither the writer nor the reviewer has to know
  which form a static has, and any static may be held as a value.
- **Tier:** strict: a static written as a method, a `function` or a generator never names `this`
  (held as a value, it fails at the call and the compiler accepts it); form: a static arrow that
  names `this`, which keeps `this` bound to the class.

### overloads-are-call-signatures
- **Subject:** the type of a function with more than one signature (its overloads).
- **Requirement:** it is the call signatures of one object type, or a function's overload
  declarations; never an intersection of function types, written inline or by their aliases:
  `((id: OrderId) => Order) & ((id: string) => unknown)` →
  `{ (id: OrderId): Order; (id: string): unknown }`.
- **Applicability:** TypeScript 7, where a lint fix sorts the members of a type (Bun 1.5's
  `bun lint --fix` with `@typescript-eslint/sort-type-constituents`); an intersection whose
  members hold no call signature, or one alone, is outside it.
- **Purpose:** the order of overloads decides which signature `ReturnType` reads; the fix
  reorders an intersection's members, aliases by their names, and the lint passes after it,
  while it leaves an object type's call signatures in place.
- **Tier:** strict.

### generic-carries-the-variant
- **Subject:** a function whose answer's type depends on which variant of a union its argument is
  (a read whose where names a status, an insert of one variant's fields).
- **Requirement:** it carries that variant by a type parameter bound by the union
  (`insert<F extends OrderFields>(fields: F): F & Pick<Order, 'id'>`), never by an
  overload per variant or by a wide answer the caller narrows.
- **Applicability:** TypeScript 7. A function whose answer's type is one whatever variant it is
  given, or none of whose callers names a variant, takes the union itself.
- **Purpose:** the caller gets the variant it passed with no cast and no check of its own, and a
  new variant needs no new overload.
- **Tier:** form.

### read-key-order-is-stated
- **Subject:** an object literal whose keys a library reads in their order (a sort's priority in
  Drizzle 1's relational `orderBy`, the order Effect 4's `Effect.all` runs effects in over an
  object, the order of a relational `where`'s predicates), where a result the code relies on
  needs the keys in an order the lint reports, not in the lint's own.
- **Requirement:** it takes the form of the API that states the order, a tuple or an array,
  where the API has one: `orderBy: { placedAt: 'desc', id: 'desc' }` →
  `orderBy: (orders, { desc }) => [desc(orders.placedAt), desc(orders.id)]`,
  `Effect.all({ reserve, charge })` → `Effect.all([reserve, charge])`; where it has none, the
  object keeps its order, each key the lint reports under
  `// eslint-disable-next-line sort-keys -- <what reads the order>`.
- **Applicability:** TypeScript under Bun 1.5's `bun lint` with `sort-keys` on, which accepts
  keys in ascending UTF-16 code-unit order alone (for ASCII keys, code-point order), has no fix,
  and reports each key out of order on its own line, so a disable above an object's first line
  misses a key on a later one. Outside it: an object already in the lint's order; one whose read
  order changes no result the code relies on (which of several failures a read names first,
  effects that do not depend on each other); one whose keys are read by name alone (a schema's
  fields, a lookup table); a file where the lint's configuration turns `sort-keys` off.
- **Purpose:** sorted to quiet the lint, an object whose order is read changes what the code
  does (rows ordered by `id` first), and no check sees it; a tuple states the order where no
  lint reorders it, and a disable that names its rule and its reader keeps every other rule on
  the line, which a bare one silences.
- **Tier:** strict.
