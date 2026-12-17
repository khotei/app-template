Placement, not rule text: loads on every TypeScript file of the codebase's own source folders, tests and deployment code included, and on none of the vendored sources; the `paths:` patterns are the project's, kept with its lines and rewritten when the set is pasted elsewhere.

# TypeScript: where a named function or fixed value lives, and how a static reaches its class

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
- **Applicability:** every folder, scripts and deployment code included. It does not hold for:
  - test support, whose place follows the tests that use it;
  - an unexported function, whose place follows how many flows use it;
  - a construction that provides a service to its dependants, whose form follows that service;
  - a factory named for what it makes, each call declaring or returning one instance: a class a
    caller extends, a resource a deployment stack declares, a component a UI framework renders,
    one per element of a list;
  - a list, a lookup table or an object literal;
  - a value written once, inline, at its only use, which no declaration holds.

  A test that reads the value is not counted among its readers.
- **Purpose:** every operation of one meaning is found under one name, and the group's name at
  each call says what kind of operation it is without opening it; a value one class uses sits
  with the code that reads it and is found at that class, and a value several places read sits
  where none of them owns it.
- **Tier:** form

```diff
- export const buildOrderLabel = (order: OrderFields) => …   // found only by a search
+ export class OrderLabel { static readonly build = (order: OrderFields) => … }
```

### static-calls-static-by-class-name
- **Subject:** the body of a static function (a static method, or a static field holding an
  arrow, a `function`, a generator or a function a library wraps) where it names its own class,
  or calls or reads another static of it.
- **Requirement:** it names the class (`OrderPolicy.ensureOpen(order)`, `OrderPolicy.maxLines`),
  never `this`.
- **Applicability:** every form of static function. It does not hold for a static field's
  initializer, evaluated once as the class is defined with `this` bound to it
  (`static readonly blank = this.build('')`); for an instance member, whose `this` is the
  instance; nor for a static a base class declares to act on whichever subclass it is called on.
- **Purpose:** a static written as a method, a `function` or a generator loses `this` once it is
  held as a value (`{ ship: OrderMove.ship }` in a table) and fails at the call; only an arrow
  keeps it. Naming the class works in every form, so neither the writer nor the reviewer has to
  know which form a static has, and any static may be held as a value.
- **Tier:** strict: a static written as a method, a `function` or a generator never names `this`
  (held as a value, it fails at the call and the compiler accepts it); form: a static arrow that
  names `this`, which keeps `this` bound to the class.

## Derived, not written

- A business rule as a static of its kind's group: the rule that a business rule sits in its
  kind's group, plus `operations-grouped-by-meaning` (the group is a class of statics).
- A new group only where its folder holds none of that meaning: the rule of one concept, one form,
  found among the neighbours, plus `operations-grouped-by-meaning`.
- An exported piece of a business rule that leaves its flow: the rule of a step used once, plus
  `operations-grouped-by-meaning` (exported, so a static of its group).
- An entity file's exported shaping function (`build…`): `operations-grouped-by-meaning` alone; the
  group's name is a project fact.
- A table of behaviour by a closed key that holds statics as values: the total-table rule, plus
  `static-calls-static-by-class-name`, which is what lets such a static run from the table.

## Left out

- **"A new group is added only where its folder has none of that meaning":** derived (above), so
  it is not stated twice.
- **"A helper that one flow uses (unexported, beside it)":** the step-used-once rule's; here it is
  only named by kind ("an unexported function").
- **"A fixed value two units read: a group of its meaning may hold it as a static":** dropped. The
  owner's later word settles it: a fixed value one class of its file reads is that class's static,
  any other a top-level constant, and lists and lookup tables are not covered.
- **"Module constant", "module function":** reworded "top-level constant", "top-level function",
  as "module" keeps the one sense of a business capability's folder.
- **"A test may keep its own copy of an expected value":** dropped; what this rule needs is only
  that a test is no reader. Whether a test's copy is allowed belongs to the copy rule and the test
  rules.
- **An entity file's shaping values as statics of a group:** only the function half is required
  here; a shaping list is permitted as a group static, and its group's name is the project's fact.
- **`Layer.effect(this, this.make)` as the initializer example:** replaced by a library-free
  initializer, so the rule needs no library to read.
- **Considered for this folder, kept where their rules are:** the TypeScript half of
  `absence-spelled-by-its-kind` (an absent key under `exactOptionalPropertyTypes`, never
  `{ key: undefined }`, a cast or `!`; a value always present never optional) stays in the Effect
  rules; "a utility type from `Types`, then the project's utility-type library" stays in
  `effect-module-for-the-shape`; `as const satisfies Record<Key, …>` stays the total-table rule's
  form; "an exported schema has a type of the same name" is one concept, one form among the
  neighbours. If the Effect rules are ever dropped whole, the first is the one that would move
  here.
